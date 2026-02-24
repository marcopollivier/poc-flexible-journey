# Journey Control POC

Sistema de controle de jornadas mobile dinâmicas através de BFF (Backend for Frontend) em Go que gerencia fluxos de interface de forma desacoplada.

## 🚀 Quick Start

```bash
# Subir sistema completo
docker compose up -d

# Validar jornadas
./scripts/validate-journeys.sh

# Acessar
open http://localhost:3000
```

## 📋 Jornadas Disponíveis

- **UNEF**: 1 limite + endereço (PRE_OFFER → OFFER → DUE_DATE → ADDRESS_CONFIRMATION → END)
- **UEF**: 2 limites + PIX (PRE_OFFER → OFFER → DUE_DATE → PIX_KEY → END)

## 📚 Documentação

- [**ARCHITECTURE.md**](docs/ARCHITECTURE.md) - Arquitetura completa do sistema, componentes, fluxo de dados, decisões de design
- [**JOURNEYS.md**](docs/JOURNEYS.md) - Detalhes das jornadas UNEF e UEF, steps, contratos de API
- [**DEVELOPMENT.md**](docs/DEVELOPMENT.md) - Setup local, migrations, testes Bruno, troubleshooting

## 🏗️ Arquitetura

```
┌─────────────┐      ┌──────────────┐      ┌────────────┐
│  Frontend   │─────▶│  Journey BFF │─────▶│ PostgreSQL │
│  (Node.js)  │      │     (Go)     │      │            │
│   :3000     │◀─────│    :8080     │◀─────│   :5432    │
└─────────────┘      └──────────────┘      └────────────┘
```

## 🛠️ Stack

- **Backend**: Go 1.23 + Gin + GORM
- **Frontend**: Node.js 18 + Express (proxy) + Vanilla JS
- **Database**: PostgreSQL 15
- **Containers**: Docker / Podman

## 🎯 Features

- ✅ Jornadas configuráveis via JSON no banco
- ✅ Versionamento de jornadas (usuários ativos não são impactados)
- ✅ Limites dinâmicos via `initial_context` no start
- ✅ Histórico completo de navegação
- ✅ Auto-migrations no primeiro startup
- ✅ Frontend desacoplado com renderização dinâmica

## 📡 API Endpoints

- `POST /api/v1/journey/start` - Inicia jornada com contexto inicial
- `POST /api/v1/journey/next` - Avança para próximo step
- `GET /api/v1/journey/state/:sessionId` - Obtém estado atual
- `POST /api/v1/journey/back` - Volta ao step anterior
- `GET /api/v1/health` - Health check

## 🧪 Testes

Testes de API com Bruno em `bruno/`:

- `UNEF/` - 5 testes cobrindo fluxo completo
- `UEF/` - 5 testes cobrindo fluxo completo

## 📦 Estrutura

```
.
├── docs/                    # Documentação consolidada
├── journey-bff/            # Go BFF
│   ├── internal/           # Código Go
│   └── migrations/         # SQL migrations
├── journey-frontend/       # Node.js + Vanilla JS
│   └── public/            # UI e screens
├── bruno/                  # Testes API
└── scripts/               # Utilitários
```

## 🔧 Desenvolvimento

Ver [DEVELOPMENT.md](docs/DEVELOPMENT.md) para:

- Setup local detalhado
- Comandos úteis
- Como adicionar novas jornadas
- Troubleshooting

## 📝 Licença

MIT
