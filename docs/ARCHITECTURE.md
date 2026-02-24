# Architecture - Journey Control System

## Visão Geral

Sistema de controle de jornadas mobile dinâmicas através de BFF (Backend for Frontend) que desacopla fluxos de interface da lógica hardcoded, permitindo versionamento e gerenciamento de estado persistente.

## Componentes

### 1. Journey BFF (Go + Gin)

- **Porta**: 8080
- **Tecnologia**: Go 1.23, Gin Framework, GORM
- **Responsabilidades**:
  - Gerenciamento de configurações de jornadas (JSON)
  - Controle de sessões de usuário
  - Processamento de transições de steps
  - Versionamento de jornadas
  - Persistência de histórico de navegação

### 2. Journey Frontend (Node.js Proxy + Vanilla JS)

- **Porta**: 3000
- **Tecnologia**: Express.js (proxy) + Vanilla JavaScript (UI)
- **Responsabilidades**:
  - Proxy para evitar CORS
  - Simulador mobile renderizando steps dinamicamente
  - Client-side journey engine
  - UI responsiva sem processo de build

### 3. PostgreSQL 15

- **Porta**: 5432
- **Container**: postgres-journey
- **Tabelas**:
  - `journeys`: Configurações de jornadas (JSON)
  - `user_journey_sessions`: Estado de sessões ativas
  - `journey_navigation_histories`: Histórico de navegação

## Fluxo de Dados

```
Mobile/Frontend
    ↓ POST /journey/start (journey_name, user_id, initial_context)
Journey BFF
    ↓ Busca configuração da jornada no PostgreSQL
    ↓ Cria sessão com contexto inicial
    ↓ Retorna estado inicial (JourneyResponse)
    ↑
Mobile/Frontend renderiza step atual
    ↓ POST /journey/next (journey_id, session_id, navigation, payload)
Journey BFF
    ↓ Valida sessão e step atual
    ↓ Atualiza contexto com payload
    ↓ Determina próximo step (next ou next_rules)
    ↓ Salva histórico de navegação
    ↓ Retorna novo estado
    ↑
Mobile/Frontend renderiza próximo step
```

## Estrutura de Dados

### Journey Configuration (JSON)

```json
{
  "journey": {
    "name": "unef",
    "version": "1.0.0",
    "steps": {
      "PRE_OFFER": {
        "type": "pre_offer",
        "title": "Você tem uma oferta!",
        "description": "...",
        "next": "OFFER"
      },
      "OFFER": {
        "type": "offer",
        "title": "Sua Oferta",
        "next": "DUE_DATE"
      }
    }
  }
}
```

### JourneyResponse (API Contract)

```json
{
  "journey_id": "unef_v1.0.0",
  "session_id": "uuid",
  "context": {
    "product_name": "UNEF",
    "limits": [...],
    "user_data": {...}
  },
  "navigation": {
    "current": "OFFER",
    "next": "DUE_DATE",
    "progress": {
      "step": 2,
      "total": 5
    }
  },
  "actions": ["submit", "cancel"]
}
```

## Decisões de Design

### 1. Limites Dinâmicos via initial_context

Limites de crédito são fornecidos pelo serviço externo ao chamar `/journey/start`, permitindo ofertas personalizadas por usuário sem hardcoding.

### 2. Versionamento de Jornadas

Cada jornada tem name + version. Usuários no meio de uma jornada continuam na versão original mesmo após deploy de novas versões.

### 3. Sessões com UUID

Cada sessão tem UUID único. Estado completo persistido no PostgreSQL para recuperação em caso de interrupção.

### 4. Frontend Sem Build

Vanilla JS servindo arquivos estáticos diretamente. Proxy Express apenas para CORS. Reduz complexidade de deployment.

### 5. Step Types e Screen Manager

Frontend tem screen manager que mapeia step types (pre_offer, offer, due_date) para classes JavaScript correspondentes, renderizando dinamicamente.

## Estrutura de Código

### Backend (Go)

```
journey-bff/
├── internal/
│   ├── config/         # Configurações
│   ├── database/       # Setup GORM
│   ├── handlers/       # HTTP handlers + DTOs
│   ├── journey/        # Engine, types, utils
│   └── models/         # GORM models
├── migrations/         # SQL migrations
└── main.go
```

### Frontend (Node.js + Vanilla JS)

```
journey-frontend/
├── server.js           # Express proxy
└── public/
    ├── app.js          # Entry point
    ├── journey-engine.js  # Client engine
    ├── styles.css
    └── screens/        # Screen classes
```

## Integrações

- **Database**: GORM com auto-migrations
- **CORS**: Configurado no Go ou proxy Express
- **Session Management**: UUID tokens, sem autenticação adicional
- **API Communication**: fetch API via proxy
- **Container Orchestration**: Docker Compose / Podman Compose

## Escalabilidade e Limitações

### ✅ O que funciona bem

- Versionamento de jornadas sem impacto em usuários ativos
- Configuração de jornadas via JSON no banco
- Histórico completo de navegação para analytics
- Frontend desacoplado com renderização dinâmica

### ⚠️ Limitações conhecidas

- Avaliação de condições simples (não usa expression evaluator robusto)
- Sem cache de configurações de jornadas
- Sessões não expiram automaticamente
- Sem rate limiting ou throttling
