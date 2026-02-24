# Development Guide

## Setup Local

### Requisitos

- Docker ou Podman
- Go 1.23+ (para desenvolvimento)
- Node.js 18+ (para desenvolvimento)

### Iniciar Sistema Completo

```bash
# Subir todos os serviços via Docker Compose
docker compose up -d

# Aguardar inicialização (PostgreSQL executa migrations automaticamente)
sleep 5

# Validar jornadas criadas
./scripts/validate-journeys.sh
```

**Portas:**

- Frontend: <http://localhost:3000>
- API BFF: <http://localhost:8080>
- PostgreSQL: localhost:5432

### Desenvolvimento Local (sem Docker)

**PostgreSQL:**

```bash
cd journey-bff
make docker-up  # Sobe apenas PostgreSQL
```

**Go BFF:**

```bash
cd journey-bff
make run  # Porta 8080
```

**Frontend:**

```bash
cd journey-frontend
npm install
npm start  # Porta 3000
```

---

## Estrutura de Migrations

As migrations são executadas automaticamente na primeira inicialização do PostgreSQL via volume mount:

```yaml
volumes:
  - ./journey-bff/migrations:/docker-entrypoint-initdb.d
```

**Ordem de execução:**

1. `001_create_tables.sql` - Cria tabelas journeys, user_journey_sessions, journey_navigation_histories
2. `002_insert_sample_journeys.sql` - Vazio (mantido para compatibilidade)
3. `003_setup_database.sql` - Cria índices e otimiza
4. `004_insert_product_journeys.sql` - Insere jornadas UNEF e UEF

**Para re-executar migrations:**

```bash
# Destruir volume e recriar
docker compose down -v
docker compose up -d
```

**Para inserir jornadas manualmente:**

```bash
./scripts/insert-product-journeys.sh
```

---

## Testes com Bruno

Bruno é o cliente de API REST usado para testar os endpoints.

### Setup Bruno

1. Instalar Bruno: <https://www.usebruno.com/>
2. Abrir diretório `bruno/` como coleção
3. Selecionar ambiente "Local" (baseUrl: <http://localhost:8080>)

### Estrutura de Testes

```
bruno/
├── UNEF/
│   ├── 01-start-unef-journey.bru
│   ├── 02-continue-to-offer.bru
│   ├── 03-accept-offer.bru
│   ├── 04-select-due-date.bru
│   └── 05-confirm-address.bru
└── UEF/
    ├── 01-start-uef-journey.bru
    ├── 02-continue-to-offer.bru
    ├── 03-accept-offer.bru
    ├── 04-select-due-date.bru
    └── 05-register-pix-key.bru
```

### Executar Testes

1. Executar `01-start-*-journey.bru` - salva `session_id` e `journey_id` em variáveis
2. Executar testes seguintes em ordem - variáveis são passadas automaticamente
3. Último teste valida chegada na tela END com todos os dados coletados

---

## Adicionar Nova Jornada

### 1. Criar Screen Classes (se necessário)

```javascript
// journey-frontend/public/screens/my-new-screen.js
class MyNewScreen {
  constructor(container) {
    this.container = container;
  }

  render(context, navigation) {
    this.container.innerHTML = `
      <div class="my-new-content">
        <h2>${navigation.title}</h2>
        <button id="nextBtn">Continuar</button>
      </div>
    `;
  }

  setup(onNext) {
    document.getElementById("nextBtn").onclick = () => {
      onNext({ my_data: "value" });
    };
  }
}
```

### 2. Registrar no Screen Manager

```javascript
// journey-frontend/public/screens/screen-manager.js
constructor(container) {
  this.screens = {
    // ... existentes
    'my_new_type': new MyNewScreen(container),
  };
}

getScreenTypeForStep(stepType) {
  const mapping = {
    // ... existentes
    'my_new_type': 'my_new_type',
  };
  return mapping[stepType] || 'entry';
}
```

### 3. Adicionar Estilos

```css
/* journey-frontend/public/styles.css */
.my-new-content {
  /* seus estilos */
}
```

### 4. Criar Migration SQL

```sql
-- journey-bff/migrations/005_insert_new_journey.sql
DELETE FROM journeys WHERE name = 'my_journey';

INSERT INTO journeys (id, name, version, config, is_active, created_at, updated_at)
VALUES (
  gen_random_uuid(),
  'my_journey',
  '1.0.0',
  '{
    "journey": {
      "name": "my_journey",
      "version": "1.0.0",
      "steps": {
        "START": {
          "type": "my_new_type",
          "title": "Meu Step",
          "next": "END"
        },
        "END": {
          "type": "end",
          "title": "Fim"
        }
      }
    }
  }'::jsonb,
  true,
  CURRENT_TIMESTAMP,
  CURRENT_TIMESTAMP
);
```

### 5. Re-inicializar Banco

```bash
docker compose down -v
docker compose up -d
```

---

## Comandos Úteis

### Docker/Podman

```bash
# Logs do BFF
docker compose logs -f journey-bff

# Logs do Frontend
docker compose logs -f journey-frontend

# Acessar PostgreSQL
docker exec -it postgres-journey psql -U postgres -d journey_db

# Parar todos os serviços
docker compose down

# Parar e remover volumes (limpa banco)
docker compose down -v
```

### Database

```bash
# Ver jornadas
docker exec postgres-journey psql -U postgres -d journey_db -c "SELECT name, version, is_active FROM journeys;"

# Ver sessões ativas
docker exec postgres-journey psql -U postgres -d journey_db -c "SELECT session_id, user_id, current_step, status FROM user_journey_sessions;"

# Limpar dados
docker exec postgres-journey psql -U postgres -d journey_db -c "DELETE FROM journey_navigation_histories; DELETE FROM user_journey_sessions; DELETE FROM journeys;"
```

### Go BFF (desenvolvimento)

```bash
cd journey-bff

# Build
make build

# Run
make run

# Test
make test

# Docker build local
make docker-build
```

---

## Troubleshooting

### Porta já em uso

```bash
# Verificar o que está usando a porta
lsof -i :8080  # BFF
lsof -i :3000  # Frontend
lsof -i :5432  # PostgreSQL

# Matar processo
kill -9 <PID>
```

### Migrations não executadas

```bash
# Re-executar migrations manualmente
docker exec postgres-journey psql -U postgres -d journey_db -f /docker-entrypoint-initdb.d/004_insert_product_journeys.sql
```

### Frontend não carrega screens

1. Verificar console do browser (F12)
2. Confirmar que todos os arquivos .js estão sendo carregados
3. Verificar se screen manager tem mapeamento do step type

### Jornada não encontrada

```bash
# Verificar se jornada existe
docker exec postgres-journey psql -U postgres -d journey_db -c "SELECT * FROM journeys WHERE name = 'unef';"

# Re-inserir jornadas
./scripts/insert-product-journeys.sh
```

### Session ID inválido

- Session ID expira? Não, mas pode ser manualmente deletado
- Verificar se você está passando o session_id correto nos requests seguintes
- No Bruno, variáveis são salvas automaticamente no primeiro teste
