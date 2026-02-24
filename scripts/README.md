# Scripts Utilitários

Scripts helper para gerenciar jornadas e banco de dados.

## 📜 Scripts Disponíveis

### 🔍 validate-journeys.sh

Valida que todas as jornadas foram criadas corretamente no banco de dados.

```bash
./scripts/validate-journeys.sh
```

**Saída esperada:**

- ✅ Lista de todas as jornadas (UNEF, UEF, simple_flow, credit_acquisition)
- ✅ Versões e datas de criação
- ✅ Confirmação de que o banco está acessível

---

### ➕ insert-product-journeys.sh

Insere as jornadas de produtos (UNEF e UEF) em um banco existente.

```bash
./scripts/insert-product-journeys.sh
```

**Quando usar:**

- Banco de dados já existe
- Quer adicionar apenas as jornadas UNEF e UEF
- Não quer recriar todo o banco

**⚠️ Nota:** Se você executar `docker compose up -d` do zero (sem volumes existentes), as jornadas são criadas automaticamente. Este script é útil apenas para bancos já existentes.

---

## 🚀 Fluxo Recomendado

### Primeira Execução (Tudo Novo)

```bash
# 1. Subir containers (migrations automáticas)
docker compose up -d

# 2. Validar jornadas
./scripts/validate-journeys.sh
```

### Banco Existente (Adicionar Jornadas)

```bash
# 1. Adicionar novas jornadas
./scripts/insert-product-journeys.sh

# 2. Validar
./scripts/validate-journeys.sh
```

### Reconstruir do Zero

```bash
# 1. Remover tudo
docker compose down -v

# 2. Subir novamente (migrations automáticas)
docker compose up -d

# 3. Validar
./scripts/validate-journeys.sh
```

---

## 📋 Migrations Automáticas

O Docker Compose está configurado para executar automaticamente todos os arquivos `.sql` da pasta `journey-bff/migrations/` na primeira inicialização do PostgreSQL.

**Arquivos executados em ordem:**

1. `001_create_tables.sql` - Cria tabelas
2. `002_insert_sample_journeys.sql` - Jornadas demo
3. `003_setup_database.sql` - Setup e otimização
4. `004_insert_product_journeys.sql` - **Jornadas UNEF e UEF** ✨

**Volume Docker:**

```yaml
volumes:
  - ./journey-bff/migrations:/docker-entrypoint-initdb.d
```

O PostgreSQL executa automaticamente qualquer arquivo `.sql` ou `.sh` encontrado em `/docker-entrypoint-initdb.d` durante a primeira inicialização.

---

## 🔧 Troubleshooting

### Jornadas não foram criadas

```bash
# Verificar logs do PostgreSQL
docker logs postgres-journey

# Recriar banco do zero
docker compose down -v
docker compose up -d
```

### Adicionar jornadas manualmente

```bash
# Conectar ao banco
docker exec -it postgres-journey psql -U postgres -d journey_db

# No psql:
\i /docker-entrypoint-initdb.d/004_insert_product_journeys.sql
```

### Ver jornadas no banco

```bash
docker exec postgres-journey psql -U postgres -d journey_db -c "SELECT name, version, is_active FROM journeys;"
```
