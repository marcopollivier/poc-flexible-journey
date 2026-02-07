# Journey BFF - Backend for Frontend

## 📋 Visão Geral

O Journey BFF é um Backend for Frontend desenvolvido em Go que gerencia jornadas de telas de forma flexível e desacoplada. Permite controle de fluxo dinâmico baseado em configurações JSON, versionamento de jornadas e persistência de estado.

## 🏗️ Arquitetura

```mermaid
graph TB
    A[Mobile Client] --> B[Journey BFF Go]
    B --> C[PostgreSQL]
    B --> D[Business Services Mock]

    subgraph "Journey BFF"
        E[Journey Engine]
        F[HTTP Handlers]
        G[Database Layer]
    end

    B --> E
    E --> F
    F --> G
    G --> C
```

## 🔄 Fluxo de Funcionamento

```mermaid
sequenceDiagram
    participant C as Client
    participant BFF as Journey BFF
    participant DB as PostgreSQL
    participant BS as Business Service

    Note over C,BS: 1. Iniciar Jornada
    C->>BFF: POST /journey/start
    BFF->>DB: Buscar configuração da jornada
    DB-->>BFF: Retorna config JSON
    BFF->>DB: Criar sessão do usuário
    BFF-->>C: Estado inicial da jornada

    Note over C,BS: 2. Processar Step
    C->>BFF: POST /journey/next
    BFF->>DB: Validar estado atual
    BFF->>BS: Processar regras de negócio (opcional)
    BS-->>BFF: Resultado do processamento
    BFF->>DB: Atualizar estado e histórico
    BFF-->>C: Próximo estado da jornada

    Note over C,BS: 3. Navegar para Trás
    C->>BFF: POST /journey/{sessionId}/back
    BFF->>DB: Buscar histórico de navegação
    BFF->>DB: Atualizar para step anterior
    BFF-->>C: Estado anterior da jornada

    Note over C,BS: 4. Obter Estado Atual
    C->>BFF: GET /journey/{sessionId}
    BFF->>DB: Buscar estado da sessão
    BFF-->>C: Estado atual da jornada
```

## 📊 Modelo de Dados

### Tabelas PostgreSQL

```sql
-- Configurações de jornadas versionadas
CREATE TABLE journeys (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    version VARCHAR(20) NOT NULL,
    config JSONB NOT NULL,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(name, version)
);

-- Sessões ativas dos usuários
CREATE TABLE user_journey_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id VARCHAR(50) NOT NULL,
    journey_id UUID NOT NULL REFERENCES journeys(id),
    session_id VARCHAR(100) NOT NULL UNIQUE,
    current_step VARCHAR(50) NOT NULL,
    context JSONB,
    status VARCHAR(20) DEFAULT 'active',
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    completed_at TIMESTAMP NULL
);

-- Histórico de navegação para auditoria e "voltar"
CREATE TABLE journey_navigation_histories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID NOT NULL,
    from_step VARCHAR(50),
    to_step VARCHAR(50) NOT NULL,
    action VARCHAR(20) NOT NULL,
    payload JSONB,
    timestamp TIMESTAMP DEFAULT NOW()
);

-- Índices para performance
CREATE INDEX idx_user_journey_sessions_user_id ON user_journey_sessions(user_id);
CREATE INDEX idx_user_journey_sessions_session_id ON user_journey_sessions(session_id);
CREATE INDEX idx_journey_navigation_histories_session_id ON journey_navigation_histories(session_id);
```

### Modelo de Configuração de Jornada

```json
{
  "journey": {
    "name": "credit_acquisition",
    "version": "1.0.0",
    "steps": {
      "START": {
        "type": "entry",
        "next": "DOCUMENT_INPUT"
      },
      "DOCUMENT_INPUT": {
        "type": "form",
        "data_requirements": ["document_number", "document_type"],
        "validations": ["document_format", "document_exists"],
        "next_rules": [
          {
            "condition": "document_valid == true",
            "next": "CREDIT_ANALYSIS",
            "context_updates": {
              "document.status": "validated",
              "document.number": "{{document_number}}"
            }
          },
          {
            "condition": "document_valid == false",
            "next": "DOCUMENT_ERROR",
            "context_updates": {
              "error.type": "invalid_document"
            }
          }
        ]
      },
      "CREDIT_ANALYSIS": {
        "type": "processing",
        "auto_advance": true,
        "services": ["credit_analysis_service"],
        "next_rules": [
          {
            "condition": "credit_approved == true",
            "next": "CREDIT_LIMIT_CONFIRMATION",
            "context_updates": {
              "credit.status": "approved",
              "credit.limit": "{{approved_limit}}"
            }
          },
          {
            "condition": "credit_approved == false",
            "next": "CREDIT_DENIED",
            "context_updates": {
              "credit.status": "denied"
            }
          }
        ]
      },
      "CREDIT_LIMIT_CONFIRMATION": {
        "type": "form",
        "data_requirements": ["limit_confirmation"],
        "next": "COMPLETED"
      },
      "COMPLETED": {
        "type": "end"
      },
      "DOCUMENT_ERROR": {
        "type": "error",
        "next": "DOCUMENT_INPUT"
      },
      "CREDIT_DENIED": {
        "type": "end"
      }
    }
  }
}
```

## 📡 Contratos da API

### Base URL

```
http://localhost:8080/api/v1
```

### 1. Health Check

```http
GET /health
```

**Response:**

```json
{
  "status": "ok"
}
```

### 2. Iniciar Jornada

```http
POST /journey/start
Content-Type: application/json
```

**Request:**

```json
{
  "journey_name": "credit_acquisition",
  "journey_version": "1.0.0", // Opcional - pega última versão se omitido
  "user_id": "user123",
  "initial_context": {
    // Opcional
    "user_profile": "premium",
    "source": "mobile_app"
  }
}
```

**Response:**

```json
{
  "journey_id": "credit_acquisition_v1.0.0",
  "session_id": "uuid-session-id",
  "context": {
    "user_profile": "premium",
    "source": "mobile_app"
  },
  "navigation": {
    "current": "DOCUMENT_INPUT",
    "next": "CREDIT_ANALYSIS",
    "previous": "START",
    "allow_back": false,
    "progress": {
      "step": 2,
      "total": 7
    }
  },
  "validation": {
    "required_fields": ["document_number", "document_type"],
    "business_rules": ["document_format", "document_exists"]
  },
  "actions": ["submit", "cancel"]
}
```

### 3. Processar Próximo Step

```http
POST /journey/next
Content-Type: application/json
```

**Request:**

```json
{
  "journey_id": "credit_acquisition_v1.0.0",
  "session_id": "uuid-session-id",
  "navigation": {
    "from": "DOCUMENT_INPUT",
    "action": "submit"
  },
  "payload": {
    "document_number": "12345678900",
    "document_type": "CPF",
    "document_valid": true
  }
}
```

**Response:**

```json
{
  "journey_id": "credit_acquisition_v1.0.0",
  "session_id": "uuid-session-id",
  "context": {
    "user_profile": "premium",
    "source": "mobile_app",
    "document_number": "12345678900",
    "document_type": "CPF",
    "document.status": "validated",
    "document.number": "12345678900"
  },
  "navigation": {
    "current": "CREDIT_ANALYSIS",
    "next": "CREDIT_LIMIT_CONFIRMATION",
    "previous": "DOCUMENT_INPUT",
    "allow_back": true,
    "progress": {
      "step": 3,
      "total": 7
    }
  },
  "actions": ["submit", "back", "cancel"]
}
```

### 4. Obter Estado da Jornada

```http
GET /journey/{session_id}
```

**Response:**

```json
{
  "journey_id": "credit_acquisition_v1.0.0",
  "session_id": "uuid-session-id",
  "context": {
    "user_profile": "premium",
    "document_number": "12345678900"
  },
  "navigation": {
    "current": "CREDIT_ANALYSIS",
    "next": "CREDIT_LIMIT_CONFIRMATION",
    "previous": "DOCUMENT_INPUT",
    "allow_back": true,
    "progress": {
      "step": 3,
      "total": 7
    }
  },
  "actions": ["submit", "back", "cancel"]
}
```

### 5. Navegar para Trás

```http
POST /journey/{session_id}/back
```

**Response:**

```json
{
  "journey_id": "credit_acquisition_v1.0.0",
  "session_id": "uuid-session-id",
  "context": {
    "user_profile": "premium",
    "document_number": "12345678900"
  },
  "navigation": {
    "current": "DOCUMENT_INPUT",
    "next": "CREDIT_ANALYSIS",
    "previous": "START",
    "allow_back": false,
    "progress": {
      "step": 2,
      "total": 7
    }
  },
  "actions": ["submit", "cancel"]
}
```

### Tratamento de Erros

**Response de Erro:**

```json
{
  "error": "session_not_found",
  "message": "Session not found: session does not exist",
  "code": "JOURNEY_001"
}
```

**Códigos de Status:**

- `200` - Sucesso
- `400` - Bad Request (dados inválidos)
- `404` - Not Found (sessão/jornada não encontrada)
- `500` - Internal Server Error

## 🔄 Estados dos Steps

| Tipo         | Descrição                   | Comportamento                 |
| ------------ | --------------------------- | ----------------------------- |
| `entry`      | Ponto de entrada da jornada | Avança automaticamente        |
| `form`       | Coleta de dados do usuário  | Aguarda submissão             |
| `processing` | Processamento automático    | Pode ter `auto_advance: true` |
| `error`      | Tela de erro                | Permite reprocessamento       |
| `end`        | Final da jornada            | Estado terminal               |

## 📝 Regras de Negócio

### Condições Suportadas

- Comparações simples: `variable == "value"`
- Valores booleanos: `variable_name`
- Valores do contexto: acesso direto por chave

### Context Updates

- Template variables: `"{{variable_name}}"`
- Valores literais: `"fixed_value"`
- Nested properties: `"object.property"`

### Navegação

- **Para frente**: Sempre permitida se há próximo step
- **Para trás**: Baseada no histórico de navegação
- **Pular steps**: Não permitido (segurança e consistência)

## 🚀 Exemplo de Uso Completo

```bash
# 1. Iniciar jornada
curl -X POST http://localhost:8080/api/v1/journey/start \
  -H "Content-Type: application/json" \
  -d '{"journey_name": "simple_flow", "user_id": "user123"}'

# 2. Avançar step
curl -X POST http://localhost:8080/api/v1/journey/next \
  -H "Content-Type: application/json" \
  -d '{
    "session_id": "session-uuid",
    "navigation": {"from": "START", "action": "submit"},
    "payload": {"ready": true}
  }'

# 3. Voltar step
curl -X POST http://localhost:8080/api/v1/journey/session-uuid/back

# 4. Obter estado
curl http://localhost:8080/api/v1/journey/session-uuid
```

## 🎯 Vantagens da Arquitetura

1. **Flexibilidade**: Jornadas definidas por configuração JSON
2. **Versionamento**: Múltiplas versões ativas simultaneamente
3. **Auditoria**: Histórico completo de navegação
4. **Resumabilidade**: Usuários podem retomar jornadas interrompidas
5. **Testabilidade**: Lógica de negócio isolada do visual
6. **Escalabilidade**: Stateless com persistência em banco

## 📦 Deploy e Execução

```bash
# Via Docker/Podman
podman run -d --name postgres-journey \
  -e POSTGRES_DB=journey_db \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=password \
  -p 5432:5432 postgres:15

podman run -d --name journey-bff-app \
  -p 8080:8080 \
  -e DATABASE_URL="postgres://postgres:password@host.docker.internal:5432/journey_db?sslmode=disable" \
  journey-bff:latest

# Verificar saúde
curl http://localhost:8080/health
```
