#!/bin/bash
# test_api.sh
# Script para testar as APIs do Journey BFF

set -e

BASE_URL="http://localhost:8080"

echo "🧪 Testando APIs do Journey BFF..."

# Teste 1: Health check
echo "1️⃣ Health Check"
curl -s -X GET "$BASE_URL/health" && echo " ✅"

# Teste 2: Iniciar jornada simples
echo "2️⃣ Iniciar jornada 'simple_flow'"
RESPONSE=$(curl -s -X POST "$BASE_URL/api/v1/journey/start" \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": "test-user-123",
    "journey_name": "simple_flow"
  }')

echo "Resposta: $RESPONSE"

# Extrair sessionId da resposta JSON
SESSION_ID=$(echo "$RESPONSE" | grep -o '"session_id":"[^"]*"' | cut -d'"' -f4)
echo "SessionId extraído: $SESSION_ID"

if [ -n "$SESSION_ID" ]; then
    echo "✅ Jornada iniciada com sucesso"
    
    # Teste 3: Obter estado da jornada
    echo "3️⃣ Obter estado da jornada"
    curl -s -X GET "$BASE_URL/api/v1/journey/$SESSION_ID" && echo " ✅"
    
    # Teste 4: Próximo passo
    echo "4️⃣ Avançar para próximo step"
    curl -s -X POST "$BASE_URL/api/v1/journey/next" \
      -H "Content-Type: application/json" \
      -d '{
        "journey_id": "simple_flow_v1.0.0",
        "session_id": "'$SESSION_ID'",
        "navigation": {
          "from": "START",
          "action": "submit"
        },
        "payload": {
          "nome": "João",
          "idade": "30"
        }
      }' && echo " ✅"
      
else
    echo "❌ Falha ao obter sessionId"
fi

echo "🎉 Testes concluídos!"