#!/bin/bash
# run_migrations.sh
# Script para executar migrations em ordem

set -e

# Configurações do banco
DB_HOST=${DB_HOST:-localhost}
DB_PORT=${DB_PORT:-5432}
DB_NAME=${DB_NAME:-journey_db}
DB_USER=${DB_USER:-journey_user}
DB_PASSWORD=${DB_PASSWORD:-journey_pass}

MIGRATIONS_DIR="$(dirname "$0")"

echo "🚀 Executando migrations..."
echo "Host: $DB_HOST:$DB_PORT"
echo "Database: $DB_NAME"
echo "User: $DB_USER"

# Verificar conexão com banco
echo "🔍 Verificando conexão..."
PGPASSWORD=$DB_PASSWORD psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME -c "SELECT 1;" > /dev/null 2>&1 || {
    echo "❌ Falha na conexão com o banco de dados"
    exit 1
}

echo "✅ Conexão estabelecida"

# Executar migrations em ordem
for migration in $MIGRATIONS_DIR/*.sql; do
    if [ -f "$migration" ]; then
        filename=$(basename "$migration")
        echo "🔧 Executando: $filename"
        
        PGPASSWORD=$DB_PASSWORD psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME -f "$migration" || {
            echo "❌ Erro ao executar $filename"
            exit 1
        }
        
        echo "✅ $filename executado com sucesso"
    fi
done

echo "🎉 Todas as migrations executadas com sucesso!"

# Verificar estado final
echo "📊 Estado final do banco:"
PGPASSWORD=$DB_PASSWORD psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME -c "
    SELECT 'journeys' as tabela, count(*) as registros FROM journeys
    UNION ALL
    SELECT 'user_journey_sessions', count(*) FROM user_journey_sessions  
    UNION ALL
    SELECT 'journey_navigation_histories', count(*) FROM journey_navigation_histories;
"