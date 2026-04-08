# Load Test — Journey BFF

Testes de carga usando [k6](https://k6.io/) para o serviço `journey-bff`.

---

## Estrutura

```
load-test/k6/
├── lib/
│   └── journey.js   # helpers compartilhados — API primitives + fluxos completos
├── smoke.js         # validação rápida (1 VU, 2 iterações)
├── load.js          # carga progressiva até 50 VUs
├── stress.js        # encontrar ponto de ruptura (arrival-rate)
└── soak.js          # carga constante por 15 min (detecta degradação temporal)
```

---

## Pré-requisitos

```bash
# macOS
brew install k6

# Linux
sudo gpg -k
sudo gpg --no-default-keyring --keyring /usr/share/keyrings/k6-archive-keyring.gpg \
  --keyserver hkp://keyserver.ubuntu.com:80 --recv-keys C5AD17C747E3415A3642D57D77C6C491D6AC1D69
echo "deb [signed-by=/usr/share/keyrings/k6-archive-keyring.gpg] https://dl.k6.io/deb stable main" \
  | sudo tee /etc/apt/sources.list.d/k6.list
sudo apt-get update && sudo apt-get install k6
```

Os containers devem estar rodando (`make up`) antes de executar qualquer teste.

---

## Execução

```bash
# Via Makefile (recomendado)
make test-smoke     # valida que tudo funciona
make test-load      # carga progressiva ~4 min
make test-stress    # stress até o colapso ~3.5 min
make test-soak      # soak 15 min

# Diretamente com k6 (salva JSON para análise posterior)
mkdir -p load-test/results
k6 run load-test/k6/smoke.js
k6 run --out json=load-test/results/load.json  load-test/k6/load.js
k6 run --out json=load-test/results/stress.json load-test/k6/stress.js
k6 run --out json=load-test/results/soak.json  load-test/k6/soak.js

# Apontar para outro host
k6 run -e BASE_URL=http://staging:8080 load-test/k6/load.js
```

---

## Métricas customizadas

| Métrica                  | Descrição                                       |
| ------------------------ | ----------------------------------------------- |
| `bff_start_journey_ms`   | Duração do `POST /journey/start`                |
| `bff_next_step_ms`       | Duração do `POST /journey/next`                 |
| `bff_full_journey_ms`    | Duração end-to-end de uma jornada completa      |
| `bff_journeys_completed` | Total de jornadas concluídas com sucesso        |
| `bff_journey_error_rate` | Taxa de jornadas que falharam em qualquer passo |

As métricas nativas do k6 (`http_req_duration`, `http_req_failed`) são tagueadas por `endpoint` e `from_step`, permitindo filtros precisos.

---

## Análise de Gargalos — Modelagem Atual

### 🔴 Crítico

#### 1. N+1 Queries em todo `ProcessStep`

**Código:** [`engine.go`](../journey-bff/internal/journey/engine.go) — `e.db.Preload("Journey").Where("session_id = ?", ...)`

A cada avanço de step, o GORM executa **2 queries** separadas:

```sql
-- 1) busca a sessão
SELECT * FROM user_journey_sessions WHERE session_id = ? LIMIT 1;
-- 2) busca a jornada associada (Preload)
SELECT * FROM journeys WHERE id = ?;
```

Com 50 VUs cada um executando ~4 steps simultâneos = **400 queries/s só de leitura**.
A configuração da jornada é **imutável** durante a sessão — não existe motivo para re-buscá-la no DB a cada transição.

**Solução:** cache in-process (`sync.Map` keyed por `journey.ID`) ou Redis.

---

#### 2. `db.Save()` atualiza todo o JSONB de contexto

**Código:** [`engine.go`](../journey-bff/internal/journey/engine.go) — `e.db.Save(&session)`

O GORM gera um `UPDATE` com **todos os campos** da sessão, incluindo o `context` JSONB que cresce a cada step:

| Step           | Tamanho aproximado do context |
| -------------- | ----------------------------- |
| Após PRE_OFFER | ~200 bytes                    |
| Após OFFER     | ~300 bytes                    |
| Após DUE_DATE  | ~500 bytes                    |
| Após END       | ~800 bytes                    |

Com 50 VUs = 50 `UPDATE` simultâneos escrevendo blobs crescentes no PostgreSQL.

**Solução:** `db.Model(&session).Updates(map[string]interface{}{"current_step": ..., "context": ..., "updated_at": ...})`

---

#### 3. Escrita de histórico síncrona no caminho crítico

**Código:** [`engine.go`](../journey-bff/internal/journey/engine.go) — `e.db.Create(&history)` após o `db.Save`

Cada `ProcessStep` executa **4 operações de DB em sequência**:

1. `SELECT` sessão
2. `SELECT` jornada (Preload)
3. `UPDATE` sessão
4. `INSERT` no histórico

O histórico é dado analítico — não precisa ser síncrono. Atrasar ou descartar não afeta a resposta ao usuário.

**Solução:** goroutine (`go e.db.Create(&history)`) ou fila em memória com flush periódico.

---

### 🟡 Importante

#### 4. Logging síncrono e verboso

**Código:** todos os métodos do engine têm 8-12 `log.Printf` por request.

`log.Printf` em Go usa um mutex interno. Sob concorrência, as goroutines serializam no lock do logger. Além disso, o GORM está configurado com `logger.Info`, que loga **cada SQL executado**.

**Mensurar:** compare latência com `GIN_MODE=release` e GORM em `logger.Warn`.

---

#### 5. Contexto da sessão cresce indefinidamente

**Código:** [`engine.go`](../journey-bff/internal/journey/engine.go)

```go
for k, v := range payload {
    session.Context[k] = v   // merge acumulativo
}
```

O mapa `context` acumula **todos os payloads de todos os steps**. Ao chegar no END, o blob contém dados de PRE_OFFER, OFFER, DUE_DATE e ADDRESS_CONFIRMATION juntos. Isso agrava o item 2 (UPDATE maior) e também o item 3 (INSERT de histórico com payload completo).

---

#### 6. Index ausente para lookup de jornada

A query de `StartJourney` é:

```sql
SELECT * FROM journeys
WHERE name = 'unef' AND is_active = true
ORDER BY created_at DESC
LIMIT 1;
```

Não existe um índice composto em `(name, is_active, created_at DESC)`. Com poucas jornadas isso é invisível, mas não escalaria num catálogo maior.

**Solução:**

```sql
CREATE INDEX idx_journeys_name_active_created
  ON journeys (name, is_active, created_at DESC);
```

---

#### 7. Pool de conexões pode saturar antes do esperado

**Código:** [`database.go`](../journey-bff/internal/database/database.go) — `sqlDB.SetMaxOpenConns(25)`

Com 4 queries por `ProcessStep`, 50 VUs simultâneos no steady-state precisariam de até **200 conexões**. O pool de 25 vai enfileirar requests e inflar a latência muito antes de qualquer gargalo de CPU ou rede.

O teste de stress vai mostrar exatamente o **ponto de joelho** da curva de latência.

---

### 🟢 Baixo Impacto (mas que aparece no soak)

#### 8. Sessões sem expiração

**Código:** modelo `UserJourneySession` — campo `status` nunca é atualizado para `expired`.

A tabela `user_journey_sessions` cresce indefinidamente. Cada run do soak test adiciona novas linhas que nunca saem. Com o tempo, a query `WHERE session_id = ?` degrada conforme a tabela cresce (mesmo com índice, o index bloat aumenta).

---

#### 9. Chamada ao billing-calendar é síncrona e blocking

**Código:** [`engine.go`](../journey-bff/internal/journey/engine.go) — chamada na transição para `DUE_DATE`

Se o serviço `billing-calendar` estiver lento, **todas as jornadas** que passam pelo step `DUE_DATE` ficam bloqueadas. Não há timeout configurado. Isso vai aparecer no stress test como um spike de latência específico no step `DUE_DATE`.

---

## O que observar nos resultados

```
# Sinais de connection pool saturado:
bff_next_step_ms{from_step:OFFER} p95 > 1s    ← step que chama Preload + Save

# Sinais de billing-calendar blocking:
bff_next_step_ms{from_step:DUE_DATE} p95 >> outros steps

# Sinais de degradação temporal (soak):
Comparar http_req_duration p95 nos minutos 1-2 vs minutos 13-14

# Ponto de ruptura (stress):
Quando http_req_failed rate > 5% → anotar o arrival-rate nesse momento
```

---

## Diagnóstico rápido do DB durante o teste

```bash
# Conexões ativas no PostgreSQL
docker exec postgres-journey psql -U postgres -d journey_db \
  -c "SELECT count(*) FROM pg_stat_activity WHERE state = 'active';"

# Queries mais lentas (requer pg_stat_statements)
docker exec postgres-journey psql -U postgres -d journey_db \
  -c "SELECT query, mean_exec_time, calls FROM pg_stat_statements ORDER BY mean_exec_time DESC LIMIT 10;"

# Crescimento das tabelas
docker exec postgres-journey psql -U postgres -d journey_db \
  -c "SELECT relname, n_live_tup FROM pg_stat_user_tables ORDER BY n_live_tup DESC;"
```
