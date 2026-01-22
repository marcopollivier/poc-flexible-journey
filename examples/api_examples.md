# Exemplos de Uso da API

Este documento contém exemplos práticos de como usar a API do sistema de jornadas.

## 🚀 Cenário: Contratação de Cartão de Crédito

### 1. Iniciar Jornada

```bash
curl -X POST http://localhost:8080/api/v1/journeys/start \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": "user123",
    "product_id": "credit_card"
  }'
```

**Resposta:**

```json
{
  "journey": {
    "id": "65f1234567890abcdef12345",
    "name": "Default Credit Card Journey",
    "product_id": "credit_card",
    "version": "1.0.0"
  },
  "user_state": {
    "id": "65f1234567890abcdef12346",
    "user_id": "user123",
    "journey_id": "65f1234567890abcdef12345",
    "current_screen": "welcome",
    "completed_screens": [],
    "status": "in_progress"
  },
  "current_screen": {
    "name": "welcome",
    "title": "Bem-vindo",
    "path": "/welcome",
    "metadata": {
      "component": "WelcomeScreen"
    }
  },
  "next_screens": ["personal_data"],
  "progress": 0.0
}
```

### 2. Obter Tela Atual

```bash
curl http://localhost:8080/api/v1/journeys/65f1234567890abcdef12345/users/user123/current
```

### 3. Navegar para Dados Pessoais

```bash
curl -X POST http://localhost:8080/api/v1/journeys/navigate \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": "user123",
    "journey_id": "65f1234567890abcdef12345",
    "target_screen": "personal_data",
    "context": {
      "welcome_completed": true
    }
  }'
```

### 4. Navegar com Dados Pessoais

```bash
curl -X POST http://localhost:8080/api/v1/journeys/navigate \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": "user123",
    "journey_id": "65f1234567890abcdef12345",
    "target_screen": "document_upload",
    "context": {
      "personal_data_valid": true,
      "name": "João Silva",
      "email": "joao@email.com",
      "phone": "+5511999999999",
      "birthdate": "1990-05-15"
    }
  }'
```

### 5. Upload de Documentos

```bash
curl -X POST http://localhost:8080/api/v1/journeys/navigate \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": "user123",
    "journey_id": "65f1234567890abcdef12345",
    "target_screen": "address_data",
    "context": {
      "documents_uploaded": true,
      "doc_cpf": "123.456.789-00",
      "doc_rg": "12.345.678-9",
      "doc_income_proof": "comprovante_renda.pdf"
    }
  }'
```

### 6. Dados de Endereço

```bash
curl -X POST http://localhost:8080/api/v1/journeys/navigate \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": "user123",
    "journey_id": "65f1234567890abcdef12345",
    "target_screen": "income_data",
    "context": {
      "address": "Rua das Flores, 123",
      "city": "São Paulo",
      "state": "SP",
      "zipcode": "01234-567"
    }
  }'
```

### 7. Dados de Renda

```bash
curl -X POST http://localhost:8080/api/v1/journeys/navigate \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": "user123",
    "journey_id": "65f1234567890abcdef12345",
    "target_screen": "credit_analysis",
    "context": {
      "income": 5000,
      "employment_type": "CLT",
      "company": "Empresa XYZ"
    }
  }'
```

### 8. Resultado da Análise de Crédito

```bash
curl -X POST http://localhost:8080/api/v1/journeys/navigate \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": "user123",
    "journey_id": "65f1234567890abcdef12345",
    "target_screen": "contract",
    "context": {
      "credit_approved": true,
      "credit_score": 750,
      "credit_limit": 3000
    }
  }'
```

### 9. Finalizar Contrato

```bash
curl -X POST http://localhost:8080/api/v1/journeys/navigate \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": "user123",
    "journey_id": "65f1234567890abcdef12345",
    "target_screen": "contract",
    "context": {
      "contract_signed": true,
      "signature_timestamp": "2024-01-21T10:30:00Z"
    }
  }'
```

## 🏦 Cenário: Abertura de Conta

### 1. Iniciar Jornada de Conta

```bash
curl -X POST http://localhost:8080/api/v1/journeys/start \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": "user456",
    "product_id": "account"
  }'
```

### 2. Fluxo Simplificado (sem dados de renda)

O fluxo para conta pula a tela de renda e vai direto para configuração:

```bash
# Após address_data
curl -X POST http://localhost:8080/api/v1/journeys/navigate \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": "user456",
    "journey_id": "65f1234567890abcdef12347",
    "target_screen": "account_setup",
    "context": {
      "address": "Av. Paulista, 1000",
      "city": "São Paulo",
      "state": "SP"
    }
  }'
```

### 3. Configuração da Conta

```bash
curl -X POST http://localhost:8080/api/v1/journeys/navigate \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": "user456",
    "journey_id": "65f1234567890abcdef12347",
    "target_screen": "contract",
    "context": {
      "account_type": "checking",
      "initial_deposit": 100,
      "digital_card": true
    }
  }'
```

## 📊 Consultas Úteis

### Obter Telas Disponíveis

```bash
curl http://localhost:8080/api/v1/journeys/65f1234567890abcdef12345/users/user123/available
```

**Resposta:**

```json
{
  "available_screens": ["document_upload", "personal_data"]
}
```

### Listar Jornadas do Usuário

```bash
curl http://localhost:8080/api/v1/users/user123/journeys
```

### Obter Estado da Jornada

```bash
curl http://localhost:8080/api/v1/users/user123/journeys/65f1234567890abcdef12345/state
```

## ❌ Cenários de Erro

### Navegação Inválida (Pré-requisitos não atendidos)

```bash
curl -X POST http://localhost:8080/api/v1/journeys/navigate \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": "user123",
    "journey_id": "65f1234567890abcdef12345",
    "target_screen": "credit_analysis",
    "context": {}
  }'
```

**Resposta (400 Bad Request):**

```json
{
  "error": "prerequisites not met: missing income_data"
}
```

### Renda Insuficiente para Cartão

```bash
curl -X POST http://localhost:8080/api/v1/journeys/navigate \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": "user123",
    "journey_id": "65f1234567890abcdef12345",
    "target_screen": "credit_analysis",
    "context": {
      "income": 800  // Menor que o mínimo de 1000
    }
  }'
```

**Resposta (400 Bad Request):**

```json
{
  "error": "invalid screen transition"
}
```

### Crédito Reprovado

```bash
curl -X POST http://localhost:8080/api/v1/journeys/navigate \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": "user123",
    "journey_id": "65f1234567890abcdef12345",
    "target_screen": "contract",
    "context": {
      "credit_approved": false,
      "credit_score": 250  // Muito baixo
    }
  }'
```

**Fluxo:** Sistema redirecionará automaticamente para "welcome" para reiniciar a jornada.

## 🔧 Administração

### Listar Todas as Telas

```bash
curl http://localhost:8080/api/v1/screens
```

### Filtrar Telas por Produto

```bash
curl "http://localhost:8080/api/v1/screens?product_id=credit_card"
```

### Listar Jornadas de um Produto

```bash
curl "http://localhost:8080/api/v1/admin/journeys?product_id=credit_card"
```

## 🧪 Scripts de Teste

### Teste de Jornada Completa (Bash)

```bash
#!/bin/bash

BASE_URL="http://localhost:8080/api/v1"
USER_ID="test_user_$(date +%s)"
PRODUCT_ID="credit_card"

echo "🚀 Testando jornada completa para $USER_ID"

# 1. Iniciar jornada
echo "1. Iniciando jornada..."
RESPONSE=$(curl -s -X POST $BASE_URL/journeys/start \
  -H "Content-Type: application/json" \
  -d "{\"user_id\": \"$USER_ID\", \"product_id\": \"$PRODUCT_ID\"}")

JOURNEY_ID=$(echo $RESPONSE | jq -r '.journey.id')
echo "   Journey ID: $JOURNEY_ID"

# 2. Navegar através das telas
SCREENS=("personal_data" "document_upload" "address_data" "income_data" "credit_analysis" "contract")

for SCREEN in "${SCREENS[@]}"; do
  echo "2. Navegando para $SCREEN..."
  curl -s -X POST $BASE_URL/journeys/navigate \
    -H "Content-Type: application/json" \
    -d "{
      \"user_id\": \"$USER_ID\",
      \"journey_id\": \"$JOURNEY_ID\",
      \"target_screen\": \"$SCREEN\",
      \"context\": {
        \"valid\": true,
        \"income\": 5000,
        \"credit_score\": 750,
        \"credit_approved\": true
      }
    }" | jq '.current_screen.name, .progress'

  sleep 1
done

echo "✅ Jornada completa testada!"
```

### Teste de Performance (Bash + curl)

```bash
#!/bin/bash

echo "🏃 Teste de performance - 100 jornadas simultâneas"

for i in {1..100}; do
  {
    USER_ID="perf_user_$i"
    curl -s -X POST http://localhost:8080/api/v1/journeys/start \
      -H "Content-Type: application/json" \
      -d "{\"user_id\": \"$USER_ID\", \"product_id\": \"credit_card\"}" > /dev/null
    echo "Jornada $i iniciada"
  } &
done

wait
echo "✅ Teste de performance concluído!"
```
