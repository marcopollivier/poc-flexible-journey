#!/bin/bash
# Script para inserir as jornadas UNEF e UEF no banco de dados

echo "🔄 Inserindo jornadas UNEF e UEF no banco de dados..."

# Detectar se está usando docker ou podman
if command -v docker &> /dev/null; then
    CONTAINER_CMD="docker"
elif command -v podman &> /dev/null; then
    CONTAINER_CMD="podman"
else
    echo "❌ Nem docker nem podman encontrado!"
    exit 1
fi

# Verifica se o container do PostgreSQL está rodando
if ! $CONTAINER_CMD ps | grep -q postgres-journey; then
    echo "❌ Container postgres-journey não está rodando!"
    echo "Execute: docker compose up -d"
    exit 1
fi

# Executa a migration
$CONTAINER_CMD exec -i postgres-journey psql -U postgres -d journey_db < "$(dirname "$0")/../journey-bff/migrations/004_insert_product_journeys.sql"

if [ $? -eq 0 ]; then
    echo "✅ Jornadas UNEF e UEF inseridas com sucesso!"
    echo ""
    echo "📋 Jornadas disponíveis:"
    echo "  - UNEF: 1 limite + confirmação de endereço"
    echo "  - UEF:  2 limites + cadastro de chave PIX"
    echo ""
    echo "🚀 Acesse: http://localhost:3000"
else
    echo "❌ Erro ao inserir jornadas"
    exit 1
fi
