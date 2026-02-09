# Database Migrations

Esta pasta contém todos os scripts SQL necessários para construir e inicializar a base de dados do Journey BFF.

## Estrutura dos Arquivos

### Scripts de Migration (executar em ordem)

1. **001_create_tables.sql** - Criação das tabelas principais
   - `journeys`: Configurações das jornadas
   - `user_journey_sessions`: Sessões ativas dos usuários
   - `journey_navigation_histories`: Histórico de navegação

2. **002_insert_sample_journeys.sql** - Dados iniciais
   - Jornada `simple_flow` (fluxo básico de exemplo)
   - Jornada `credit_acquisition` (fluxo de solicitação de crédito)

3. **003_setup_database.sql** - Setup e limpeza
   - Limpeza completa das tabelas
   - Reindexação e otimização
   - Verificação do estado final

### Scripts de Utilitário

- **run_migrations.sh** - Script automático para executar todas as migrations

## Como Usar

### Execução Manual

```bash
# Conectar ao PostgreSQL e executar em ordem:
psql -h localhost -p 5432 -U journey_user -d journey_db -f 001_create_tables.sql
psql -h localhost -p 5432 -U journey_user -d journey_db -f 002_insert_sample_journeys.sql
psql -h localhost -p 5432 -U journey_user -d journey_db -f 003_setup_database.sql
```

### Execução Automática

```bash
# Configurar variáveis de ambiente (opcional)
export DB_HOST=localhost
export DB_PORT=5432
export DB_NAME=journey_db
export DB_USER=journey_user
export DB_PASSWORD=journey_pass

# Executar script
./run_migrations.sh
```

### Com Docker/Podman

```bash
# A partir do diretório journey-bff/
make docker-up

# Aguardar PostgreSQL ficar pronto (5-10 segundos)
sleep 10

# Executar migrations
cd migrations && ./run_migrations.sh
```

## Configurações de Banco

### Desenvolvimento Local

- **Host**: localhost
- **Porta**: 5432
- **Database**: journey_db
- **Usuário**: journey_user
- **Senha**: journey_pass

### Container Docker/Podman

- Configurações definidas no `docker-compose.yml`
- PostgreSQL 15 com volumes persistentes
- Rede interna para comunicação entre serviços

## Estrutura das Tabelas

### journeys

- Armazenar configurações JSON das jornadas
- Suporte a versionamento (`name` + `version`)
- Controle de ativação (`is_active`)

### user_journey_sessions

- Sessões ativas de usuários em jornadas
- Estado atual (`current_step`) e contexto JSON
- Rastreamento de timestamps para auditoria

### journey_navigation_histories

- Histórico completo de navegação
- Logs de cada transição entre steps
- Contexto preservado para debugging/analytics

## Troubleshooting

### Erro de Conexão

```bash
# Verificar se PostgreSQL está rodando
docker ps | grep postgres
# ou
podman ps | grep postgres

# Verificar logs do container
docker logs <container_id>
```

### Resetar Banco Completamente

```bash
# Parar containers
make docker-down

# Remover volumes (CUIDADO: apaga dados)
docker volume rm $(docker volume ls -q | grep journey)

# Recriar ambiente
make docker-up
sleep 10
cd migrations && ./run_migrations.sh
```

### Validar Estado das Tabelas

```sql
-- Verificar contadores
SELECT 'journeys' as tabela, count(*) as registros FROM journeys
UNION ALL
SELECT 'sessions', count(*) FROM user_journey_sessions
UNION ALL
SELECT 'histories', count(*) FROM journey_navigation_histories;

-- Listar jornadas ativas
SELECT name, version, is_active FROM journeys WHERE is_active = true;
```
