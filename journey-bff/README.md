# Journey BFF - Backend for Frontend Journey Control

Um BFF (Backend for Frontend) desenvolvido em Go para controlar jornadas de telas de forma flexível e desacoplada.

## 🚀 Características

- **Controle de Fluxo Flexível**: Jornadas definidas por configuração JSON
- **Versionamento**: Múltiplas versões de jornadas ativas simultaneamente
- **Estado Persistente**: Usuários podem retomar jornadas interrompidas
- **Rastreabilidade**: Histórico completo de navegação
- **API RESTful**: Interface simples e padronizada

## 🏗️ Arquitetura

```
┌─────────────────────┐
│   Mobile Client     │  <- Responsável por UI/UX
└─────────────────────┘
           │
    ┌─────────────────────┐
    │   Journey BFF (Go)  │  <- Lógica de negócio e controle de fluxo
    │  ┌───────────────┐  │
    │  │ Journey Engine│  │
    │  └───────────────┘  │
    └─────────────────────┘
           │
    ┌─────────────────────┐
    │    PostgreSQL       │  <- Estado das jornadas
    └─────────────────────┘
```

## 📋 Pré-requisitos

- Go 1.21+
- PostgreSQL 15+
- Docker & Docker Compose (opcional)

## 🛠️ Instalação e Execução

### Opção 1: Com Docker Compose (Recomendado)

```bash
# Iniciar PostgreSQL
make docker-up

# Executar a aplicação
make run
```

### Opção 2: Manual

```bash
# Instalar dependências
make deps

# Configurar PostgreSQL local
export DATABASE_URL="postgres://postgres:password@localhost:5432/journey_db?sslmode=disable"

# Executar
make run
```

## 📚 API Endpoints

### Iniciar Jornada

```bash
POST /api/v1/journey/start
{
  "journey_name": "credit_acquisition",
  "user_id": "user123",
  "initial_context": {
    "user_profile": "premium"
  }
}
```

### Processar Próxima Etapa

```bash
POST /api/v1/journey/next
{
  "journey_id": "credit_acquisition_v1.0.0",
  "session_id": "session-uuid",
  "navigation": {
    "from": "DOCUMENT_INPUT",
    "action": "submit"
  },
  "payload": {
    "document_number": "12345678900",
    "document_type": "CPF"
  }
}
```

### Obter Estado da Jornada

```bash
GET /api/v1/journey/{sessionId}
```

### Navegar para Trás

```bash
POST /api/v1/journey/{sessionId}/back
```

## 🔧 Configuração

Variáveis de ambiente disponíveis:

| Variável       | Padrão         | Descrição                 |
| -------------- | -------------- | ------------------------- |
| `PORT`         | `8080`         | Porta do servidor         |
| `DATABASE_URL` | postgres://... | URL de conexão PostgreSQL |
| `LOG_LEVEL`    | `info`         | Nível de log              |

## 🧪 Testes

```bash
make test
```

## 🏃‍♂️ Desenvolvimento

Para desenvolvimento com live reload:

```bash
# Instalar air (se ainda não instalado)
go install github.com/cosmtrek/air@latest

# Executar com live reload
make dev
```

## 📖 Exemplo de Configuração de Jornada

As jornadas são definidas em formato JSON no banco de dados:

```json
{
  "journey": {
    "name": "credit_acquisition",
    "version": "1.0.0",
    "steps": {
      "DOCUMENT_INPUT": {
        "type": "form",
        "data_requirements": ["document_number", "document_type"],
        "next_rules": [
          {
            "condition": "document_valid == true",
            "next": "CREDIT_ANALYSIS",
            "context_updates": {
              "document.status": "validated"
            }
          }
        ]
      }
    }
  }
}
```

## 🚧 Próximos Passos

- [ ] Cliente JavaScript para testes
- [ ] Serviços mock para simulação
- [ ] Testes automatizados
- [ ] Documentação da API (Swagger)
- [ ] Métricas e observabilidade
