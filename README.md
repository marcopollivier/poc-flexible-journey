# Acquisition Journey BFF

Backend For Frontend para gerenciamento de jornadas de contratação com chaveamento inteligente de telas.

## 🎯 Visão Geral

Este sistema foi projetado para gerenciar jornadas de contratação complexas que atendem múltiplos produtos, com capacidade de:

- **Chaveamento Inteligente**: Decidir quais telas mostrar baseado em regras de negócio
- **Multi-Produto**: Suportar diferentes produtos com fluxos similares ou distintos
- **Dependências**: Gerenciar pré-requisitos e dependências entre telas
- **Regras Condicionais**: Navegação baseada em condições e contexto do usuário
- **Flexibilidade**: Configuração dinâmica sem necessidade de deploy

## 🏗️ Arquitetura

### Componentes Principais

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │   Journey BFF   │    │   MongoDB       │
│   (React/Vue)   │◄──►│   (Go/Gin)      │◄──►│   (Database)    │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

### Estrutura de Pastas

```
acquisition-journey-bff/
├── cmd/
│   ├── api/main.go           # Aplicação principal
│   └── seed/main.go          # Script de seed
├── internal/
│   ├── api/                  # Handlers HTTP
│   ├── config/               # Configurações
│   ├── db/                   # Conexão com banco
│   ├── journey/              # Motor de jornadas
│   ├── models/               # Modelos de dados
│   └── repository/           # Camada de dados
├── go.mod
└── README.md
```

## 🔧 Componentes Técnicos

### 1. Journey Engine

Motor principal que gerencia:

- Início de jornadas
- Navegação entre telas
- Validação de transições
- Aplicação de regras condicionais

### 2. Rule Engine

Sistema de regras que suporta:

- Expressões booleanas (`&&`, `||`)
- Operadores de comparação (`==`, `!=`, `>`, `<`, `>=`, `<=`)
- Verificação de existência (`exists`)
- Operações com strings (`contains`)

### 3. Screen Registry

Registro de telas com:

- Metadados (componente, props, validações)
- Regras por produto
- Dependências e pré-requisitos
- Configurações de analytics

## 📊 Modelo de Dados

### Screen (Tela)

```json
{
  "name": "personal_data",
  "path": "/personal-data",
  "title": "Dados Pessoais",
  "prerequisites": ["welcome"],
  "dependencies": ["document_upload"],
  "product_rules": [
    {
      "product_id": "credit_card",
      "enabled": true,
      "config": {...}
    }
  ],
  "metadata": {
    "component": "PersonalDataForm",
    "props": {...},
    "validations": [...],
    "analytics": {...}
  }
}
```

### Journey (Jornada)

```json
{
  "name": "Default Credit Card Journey",
  "product_id": "credit_card",
  "version": "1.0.0",
  "status": "active",
  "flow": {
    "start_screen": "welcome",
    "screens": ["welcome", "personal_data", "document_upload", ...],
    "end_screens": ["contract"],
    "rules": [
      {
        "from_screen": "personal_data",
        "to_screen": "document_upload",
        "condition": "personal_data_valid == true",
        "priority": 1
      }
    ],
    "conditions": [
      {
        "condition": "credit_score > 300",
        "then_flow": ["contract"],
        "else_flow": ["welcome"]
      }
    ]
  }
}
```

### UserJourneyState (Estado do Usuário)

```json
{
  "user_id": "user123",
  "journey_id": "ObjectId(...)",
  "product_id": "credit_card",
  "current_screen": "personal_data",
  "completed_screens": ["welcome"],
  "context": {
    "personal_data_valid": true,
    "income": 5000,
    "credit_score": 750
  },
  "status": "in_progress"
}
```

## 🚀 API Endpoints

### Jornadas do Usuário

```http
# Iniciar jornada
POST /api/v1/journeys/start
{
  "user_id": "user123",
  "product_id": "credit_card"
}

# Obter tela atual
GET /api/v1/journeys/{journeyId}/users/{userId}/current

# Navegar para próxima tela
POST /api/v1/journeys/navigate
{
  "user_id": "user123",
  "journey_id": "ObjectId(...)",
  "target_screen": "document_upload",
  "context": {
    "personal_data_valid": true,
    "email": "user@example.com"
  }
}

# Obter telas disponíveis
GET /api/v1/journeys/{journeyId}/users/{userId}/available
```

### Administração

```http
# Gerenciar telas
GET    /api/v1/screens
POST   /api/v1/screens
PUT    /api/v1/screens/{id}
DELETE /api/v1/screens/{id}

# Gerenciar jornadas
GET    /api/v1/admin/journeys
POST   /api/v1/admin/journeys
PUT    /api/v1/admin/journeys/{id}
DELETE /api/v1/admin/journeys/{id}
```

## 🏃 Como Executar

### Pré-requisitos

- Go 1.21+
- MongoDB 4.4+

### 1. Configurar ambiente

```bash
export DATABASE_URL="mongodb://localhost:27017/acquisition_journey"
export PORT=":8080"
export ENVIRONMENT="development"
```

### 2. Instalar dependências

```bash
go mod tidy
```

### 3. Popular banco de dados

```bash
go run cmd/seed/main.go
```

### 4. Executar aplicação

```bash
go run cmd/api/main.go
```

### 5. Testar endpoints

```bash
# Health check
curl http://localhost:8080/health

# Iniciar jornada
curl -X POST http://localhost:8080/api/v1/journeys/start \\
  -H "Content-Type: application/json" \\
  -d '{
    "user_id": "user123",
    "product_id": "credit_card"
  }'
```

## 🎛️ Exemplo de Fluxos

### Cartão de Crédito

```
Welcome → Personal Data → Document Upload → Address → Income → Credit Analysis → Contract
```

### Conta Bancária

```
Welcome → Personal Data → Document Upload → Address → Account Setup → Contract
```

### Decisões Condicionais

**Renda insuficiente (Cartão)**:

```
Income Data → [if income < 1000] → Welcome (restart)
```

**Crédito reprovado**:

```
Credit Analysis → [if credit_score <= 300] → Welcome (restart)
```

## 🔧 Regras de Negócio Configuráveis

### Exemplos de Condições

```javascript
// Validação simples
"personal_data_valid == true";

// Comparação numérica
"income >= 1000";

// Operadores lógicos
"age >= 18 && income > 2000";

// Verificação de existência
"credit_score exists";

// Operações com strings
"document_type contains 'cpf'";
```

### Configuração por Produto

```json
{
  "product_rules": [
    {
      "product_id": "credit_card",
      "enabled": true,
      "config": {
        "minimum_income": 1000,
        "require_income_proof": true,
        "required_docs": ["cpf", "rg", "income_proof"]
      }
    },
    {
      "product_id": "account",
      "enabled": true,
      "config": {
        "minimum_income": 0,
        "require_income_proof": false,
        "required_docs": ["cpf", "rg"]
      }
    }
  ]
}
```

## 🚧 Próximos Passos

### Melhorias Técnicas

- [ ] Implementação completa dos handlers admin
- [ ] Cache Redis para performance
- [ ] Métricas e observabilidade
- [ ] Testes unitários e de integração
- [ ] CI/CD pipeline

### Features de Negócio

- [ ] A/B Testing de fluxos
- [ ] Analytics avançados
- [ ] Personalização por segmento
- [ ] Recuperação de jornadas abandonadas
- [ ] Notificações push/email

### Integrações

- [ ] Sistema de autenticação
- [ ] APIs de terceiros (Serasa, Receita)
- [ ] Sistema de aprovação de crédito
- [ ] Plataforma de documentos
- [ ] Sistema de contratos eletrônicos

## 📈 Vantagens da Arquitetura

### Para Desenvolvedores

- **Flexibilidade**: Configuração sem deploy
- **Manutenibilidade**: Código limpo e organizado
- **Testabilidade**: Componentes isolados
- **Performance**: MongoDB para escala

### Para o Negócio

- **Agilidade**: Mudanças rápidas de fluxo
- **Personalização**: Experiências por produto
- **Analytics**: Dados detalhados da jornada
- **Conversão**: Otimização baseada em dados

### Para Usuários

- **Fluidez**: Navegação intuitiva
- **Relevância**: Telas contextualmente adequadas
- **Performance**: Carregamento eficiente
- **Confiabilidade**: Sistema robusto

---

## 📝 Notas de Implementação

Esta é uma arquitetura inicial que demonstra os conceitos principais. Para produção, considere adicionar:

- Autenticação/Autorização (JWT, OAuth)
- Rate limiting e throttling
- Logs estruturados (JSON)
- Monitoramento (Prometheus/Grafana)
- Documentação API (Swagger)
- Versionamento de APIs
- Backup e disaster recovery
