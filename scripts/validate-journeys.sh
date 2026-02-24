#!/bin/bash
# Script para validar que as jornadas foram criadas corretamente

echo "🔍 Validando configuração das jornadas..."
echo ""

# Detectar se está usando docker ou podman
if command -v docker &> /dev/null; then
    CONTAINER_CMD="docker"
elif command -v podman &> /dev/null; then
    CONTAINER_CMD="podman"
else
    echo "❌ Nem docker nem podman encontrado!"
    exit 1
fi

# Verifica se o container está rodando
if ! $CONTAINER_CMD ps | grep -q postgres-journey; then
    echo "❌ Container postgres-journey não está rodando!"
    echo "Execute: docker compose up -d"
    exit 1
fi

echo "✅ Container PostgreSQL está rodando"
echo ""

# Verifica as jornadas no banco
echo "📋 Jornadas disponíveis no banco:"
echo ""

$CONTAINER_CMD exec postgres-journey psql -U postgres -d journey_db -c "
SELECT 
    name as \"Jornada\",
    version as \"Versão\",
    is_active as \"Ativa\",
    to_char(created_at, 'DD/MM/YYYY HH24:MI') as \"Criada em\"
FROM journeys 
ORDER BY name;
" 2>/dev/null

if [ $? -eq 0 ]; then
    echo ""
    echo "✅ Banco de dados acessível"
    echo ""
    
    # Conta quantas jornadas existem
    COUNT=$($CONTAINER_CMD exec postgres-journey psql -U postgres -d journey_db -t -c "SELECT COUNT(*) FROM journeys;" 2>/dev/null | xargs)
    
    if [ "$COUNT" -ge 4 ]; then
        echo "✅ Todas as jornadas foram criadas ($COUNT jornadas encontradas)"
        echo ""
        echo "🎯 Jornadas esperadas:"
        echo "  ✓ UNEF (1 limite + endereço)"
        echo "  ✓ UEF (2 limites + PIX)"
        echo "  ✓ simple_flow (demo)"
        echo "  ✓ credit_acquisition (demo)"
        echo ""
        echo "🚀 Acesse: http://localhost:3000"
    else
        echo "⚠️  Apenas $COUNT jornada(s) encontrada(s)"
        echo "Esperado: 4 jornadas (UNEF, UEF, simple_flow, credit_acquisition)"
    fi
else
    echo "❌ Erro ao acessar banco de dados"
    exit 1
fi
