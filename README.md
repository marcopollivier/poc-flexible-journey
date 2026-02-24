# Journey Control POC - Arquitetura de Jornadas Flexível

<div align="center">

![GitHub](https://img.shields.io/github/license/marcopollivier/poc-flexible-journey)
![Go](https://img.shields.io/badge/go-v1.21+-blue.svg)
![Node](https://img.shields.io/badge/node-v18+-green.svg)
![PostgreSQL](https://img.shields.io/badge/postgresql-15-blue.svg)
![Docker](https://img.shields.io/badge/docker-compose-blue.svg)

_Proof of Concept para controle de jornadas mobile desacoplado e flexível_

</div>

## 📋 Visão Geral

Este projeto é uma Prova de Conceito (POC) para resolver o problema de jornadas mobile muito acopladas, onde mudanças na jornada requerem alterações tanto no front-end quanto no BFF. A solução proposta implementa um BFF que controla a jornada de forma fluída através de configurações JSON, permitindo versionamento e flexibilidade.

### 🎯 Problema a Resolver

- **Jornadas Amarradas**: Mudanças na jornada requerem alterações no mobile e BFF
- **Múltiplos BFFs**: Cada produto tem seu próprio BFF, aumentando complexidade
- **Impacto em Usuários**: Mudanças na jornada não podem afetar usuários no meio do processo
- **Árvore de Decisões Complexa**: Necessidade de simplicidade e flexibilidade

### ✅ Solução Proposta

- **BFF de Controle Centralizador**: Um único BFF que orquestra diferentes jornadas
- **Configuração JSON**: Jornadas definidas por configuração, não código
- **Versionamento**: Usuários em progresso não são impactados por mudanças
- **Estado Persistente**: Recuperação de sessões interrompidas

## 🏗️ Arquitetura

```mermaid
graph TB
    subgraph "Frontend Layer"
        A[📱 Mobile Simulator<br/>JavaScript + HTML + CSS]
    end

    subgraph "BFF Layer"
        B[🚀 Journey BFF<br/>Go + Gin Framework]
        C[📋 Journey Engine<br/>Business Logic]
        D[🔄 Journey Configuration<br/>JSON Files]
    end

    subgraph "Data Layer"
        E[🐘 PostgreSQL<br/>Sessions & Navigation History]
    end

    subgraph "Tools & Testing"
        F[🧪 Bruno API Client<br/>Manual Testing]
    end

    A --> B
    B --> C
    C --> D
    C --> E
    F --> B

    style A fill:#e1f5fe
    style B fill:#f3e5f5
    style C fill:#fff3e0
    style D fill:#e8f5e8
    style E fill:#fce4ec
    style F fill:#fff8e1
```

### 🔄 Fluxo de Jornada

```mermaid
sequenceDiagram
    participant 📱 as Mobile Client
    participant 🚀 as Journey BFF
    participant 🐘 as PostgreSQL

    Note over 📱,🐘: Inicialização da Jornada
    📱->>🚀: POST /journey/start {journey_type, user_id}
    🚀->>🚀: Carregar configuração JSON
    🚀->>🐘: Criar sessão do usuário
    🚀-->>📱: {session_id, current_step, screen_data}

    Note over 📱,🐘: Navegação entre Steps
    📱->>🚀: POST /journey/next {session_id, user_data}
    🚀->>🚀: Processar step atual
    🚀->>🚀: Determinar próximo step
    🚀->>🐘: Salvar histórico de navegação
    🚀-->>📱: {next_step, screen_data, can_go_back}

    Note over 📱,🐘: Voltar Step Anterior
    📱->>🚀: POST /journey/back {session_id}
    🚀->>🐘: Buscar step anterior
    🚀-->>📱: {previous_step, screen_data}
```

## 🚀 Quick Start

### Pré-requisitos

- **Docker/Podman**: Para containers
- **Go 1.21+**: Para desenvolvimento do BFF
- **Node.js 18+**: Para frontend
- **Bruno API Client**: Para testes manuais (opcional)

### 1️⃣ Execução Completa (Recomendado)

```bash
# Clone o repositório
git clone https://github.com/marcopollivier/poc-flexible-journey.git
cd poc-flexible-journey

# Execute todos os serviços
docker compose up -d

# Aguarde os serviços iniciarem (~30 segundos)
# Verifique se estão rodando
docker compose ps
```

**✨ Migrations Automáticas:**

Na primeira execução, o PostgreSQL automaticamente:

- ✅ Cria as tabelas necessárias
- ✅ Insere jornadas de demonstração (simple_flow, credit_acquisition)
- ✅ Insere jornadas de produtos (UNEF, UEF)

**Serviços disponíveis:**

- 🌐 **Frontend**: <http://localhost:3000>
- 🚀 **BFF API**: <http://localhost:8080>
- 🐘 **PostgreSQL**: localhost:5432

**🔄 Para Reconstruir do Zero:**

```bash
# Remover volumes e dados
docker compose down -v

# Subir novamente (migrations executam automaticamente)
docker compose up -d
```

### 2️⃣ Execução Manual (Desenvolvimento)

```bash
# 1. Subir PostgreSQL
docker-compose up -d postgres

# 2. Backend (terminal separado)
cd journey-bff
go mod tidy
go run main.go

# 3. Frontend (outro terminal)
cd journey-frontend
npm install
npm start
```

### 3️⃣ Teste Rápido

```bash
# Health check
curl http://localhost:8080/health

# Iniciar jornada
curl -X POST http://localhost:8080/journey/start \
  -H "Content-Type: application/json" \
  -d '{"journey_type":"simple","user_id":"user123"}'
```

## 📂 Estrutura do Projeto

```
poc-flexible-journey/
├── 📋 README.md                    # Este arquivo
├── 🐳 docker-compose.yml           # Orquestração dos containers
├── 📚 necessidade.md              # Documentação do problema
├── 📖 bff.md                      # Arquitetura detalhada do BFF
├── ⚙️  creditjourney.json          # Exemplo: jornada de crédito
├── ⚙️  singleflow.json            # Exemplo: fluxo simples
├── ⚙️  tmp.json                   # Exemplo: fluxo de teste
│
├── 🚀 journey-bff/                # Backend (BFF em Go)
│   ├── 📋 README.md              # Documentação do BFF
│   ├── 🔧 main.go                # Ponto de entrada
│   ├── 📦 go.mod                 # Dependências Go
│   ├── 🐳 Dockerfile             # Container do BFF
│   ├── 📊 internal/              # Código fonte
│   │   ├── config/              # Configurações
│   │   ├── database/            # Conexão PostgreSQL
│   │   ├── handlers/            # REST API handlers
│   │   ├── journey/             # Engine de jornadas
│   │   └── models/              # Modelos de dados
│   └── 📜 scripts/               # Scripts SQL
│
├── 📱 journey-frontend/           # Frontend (Simulador Mobile)
│   ├── 📋 README.md              # Documentação do frontend
│   ├── 🔧 server.js              # Express.js proxy
│   ├── 📦 package.json           # Dependências Node
│   ├── 🐳 Dockerfile             # Container do frontend
│   └── 🎨 public/                # Assets estáticos
│       ├── index.html           # Interface principal
│       ├── app.js               # Lógica da aplicação
│       ├── journey-engine.js    # Cliente da API
│       └── styles.css           # Estilos responsivos
│
└── 🧪 bruno/                     # Testes de API
    ├── 📋 README.md              # Guia do Bruno
    ├── ⚙️  bruno.json             # Configuração do Bruno
    ├── 🌍 environments/           # Ambientes de teste
    ├── 🧪 API Tests/             # Casos de teste
    ├── 💡 Examples/              # Exemplos de uso
    └── 📊 database-scripts.sql   # Scripts utilitários
```

## 🧪 Testes e Validação

### 🎯 Jornadas Disponíveis

O sistema vem com 4 jornadas pré-configuradas:

#### Jornadas de Produtos (Principal):

1. **💳 UNEF** - Produto com 1 limite + confirmação de endereço
   - Pre-oferta → Oferta → Vencimento → Endereço → Fim
   - Recebe cartão físico

2. **🏦 UEF** - Produto com 2 limites + cadastro PIX
   - Pre-oferta → Oferta → Vencimento → Chave PIX → Fim
   - Sem cartão físico

#### Jornadas de Demonstração:

3. **📝 Simple Flow** - Fluxo básico de exemplo
4. **🔍 Credit Acquisition** - Análise de crédito

📖 Documentação completa: [PRODUCT_JOURNEYS.md](PRODUCT_JOURNEYS.md)

### 1️⃣ Interface Web (Recomendado)

Acesse <http://localhost:3000> para:

- ✅ Testar jornadas UNEF e UEF
- ✅ Simular navegação frente/trás
- ✅ Visualizar dados coletados em tempo real
- ✅ Debug de sessões
- ✅ Validar fluxos completos

### 2️⃣ Bruno API Client

```bash
# Instale Bruno (se não tiver)
# https://www.usebruno.com/

# Abra a collection
bruno open ./bruno

# Execute os testes na pasta "API Tests"
```

### 3️⃣ cURL Manual

```bash
# Health check
curl http://localhost:8080/health

# Iniciar jornada de crédito
curl -X POST http://localhost:8080/journey/start \
  -H "Content-Type: application/json" \
  -d '{"journey_type":"credit","user_id":"user123"}'

# Próximo step
curl -X POST http://localhost:8080/journey/next \
  -H "Content-Type: application/json" \
  -d '{"session_id":"<SESSION_ID>","user_data":{"cpf":"12345678900"}}'

# Voltar step
curl -X POST http://localhost:8080/journey/back \
  -H "Content-Type: application/json" \
  -d '{"session_id":"<SESSION_ID>"}'

# Estado da jornada
curl http://localhost:8080/journey/state/<SESSION_ID>
```

## 📊 Configuração de Jornadas

### Exemplo: Jornada Simples

```json
{
  "journey": {
    "name": "simple_flow",
    "steps": {
      "START": {
        "type": "entry",
        "title": "Bem-vindo!",
        "description": "Início da jornada",
        "next": "COLLECT_DATA"
      },
      "COLLECT_DATA": {
        "type": "form",
        "title": "Seus Dados",
        "description": "Informe seus dados",
        "previous": "START",
        "next": "END"
      },
      "END": {
        "type": "end",
        "title": "Concluído!",
        "description": "Jornada finalizada"
      }
    }
  }
}
```

### Tipos de Step Disponíveis

| Tipo         | Descrição                  | Exemplo de Uso                   |
| ------------ | -------------------------- | -------------------------------- |
| `entry`      | Step inicial da jornada    | Boas-vindas, seleção de produto  |
| `form`       | Coleta de dados do usuário | CPF, dados pessoais, endereço    |
| `processing` | Processamento/análise      | Consulta CPF, análise de crédito |
| `approval`   | Resultado de aprovação     | Crédito aprovado/negado          |
| `end`        | Finalização da jornada     | Sucesso, erro, conclusão         |

## 🔧 Tecnologias Utilizadas

### Backend (BFF)

- **Go 1.21+**: Linguagem principal
- **Gin Framework**: Web framework HTTP
- **GORM**: ORM para PostgreSQL
- **UUID**: Geração de identificadores únicos
- **Air**: Hot reload para desenvolvimento

### Frontend (Simulador)

- **HTML5 + CSS3**: Interface responsiva
- **Vanilla JavaScript**: Lógica do cliente
- **Express.js**: Servidor proxy para desenvolvimento
- **Node-fetch**: Cliente HTTP para API

### Banco de Dados

- **PostgreSQL 15**: Banco principal
- **Docker**: Containerização com volumes persistentes

### DevOps & Ferramentas

- **Docker Compose**: Orquestração multi-serviço
- **Bruno**: Cliente de API para testes
- **Air**: Hot reload para Go
- **Nodemon**: Hot reload para Node.js

## 🗄️ Schema do Banco

```sql
-- Configurações de jornada (JSON)
CREATE TABLE journeys (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL UNIQUE,
    config JSONB NOT NULL,
    version INTEGER DEFAULT 1,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Sessões ativas dos usuários
CREATE TABLE user_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id VARCHAR(255) NOT NULL,
    journey_name VARCHAR(255) NOT NULL,
    current_step VARCHAR(255) NOT NULL,
    collected_data JSONB DEFAULT '{}',
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Histórico de navegação
CREATE TABLE navigation_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID REFERENCES user_sessions(id),
    step_name VARCHAR(255) NOT NULL,
    action VARCHAR(50) NOT NULL, -- 'next', 'back', 'cancel'
    data_collected JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## ⚡ Performance e Produção

### Otimizações Implementadas

- **Connection Pooling**: Configurado no PostgreSQL
- **Índices**: Criados para queries frequentes
- **Health Checks**: Monitoramento de serviços
- **CORS**: Configurado para desenvolvimento
- **Logs Estruturados**: Para debugging e auditoria

### Considerações para Produção

- [ ] **Autenticação/Autorização**: Implementar JWT ou similar
- [ ] **Rate Limiting**: Proteger APIs contra abuso
- [ ] **Observabilidade**: Métricas, tracing, alertas
- [ ] **Circuit Breaker**: Resilência entre serviços
- [ ] **Cache**: Redis para sessões frequentes
- [ ] **Load Balancer**: Para múltiplas instâncias
- [ ] **TLS**: HTTPS em todos os endpoints

## 🤝 Contribuição

### Desenvolvimento Local

```bash
# 1. Fork do repositório
# 2. Clone seu fork
git clone https://github.com/SEU-USER/poc-flexible-journey.git

# 3. Instale dependências
cd poc-flexible-journey
docker-compose up -d postgres  # DB
cd journey-bff && go mod tidy   # Backend
cd ../journey-frontend && npm install  # Frontend

# 4. Execute em modo desenvolvimento
# Terminal 1: Backend com hot reload
cd journey-bff && air

# Terminal 2: Frontend com hot reload
cd journey-frontend && npm run dev
```

### Estrutura de Commits

Usamos [Conventional Commits](https://conventionalcommits.org/):

- `feat:` Nova funcionalidade
- `fix:` Correção de bug
- `docs:` Documentação
- `test:` Testes
- `refactor:` Refatoração
- `ci:` CI/CD, Docker, etc.

## 📋 Roadmap

### ✅ Implementado

- [x] BFF básico com engine de jornadas
- [x] Configuração JSON para jornadas
- [x] Frontend simulador mobile
- [x] Persistência PostgreSQL
- [x] Navegação bidirecional
- [x] Testes com Bruno
- [x] Containerização Docker

### 🚧 Em Desenvolvimento

- [ ] Versionamento de jornadas
- [ ] A/B Testing de fluxos
- [ ] Métricas e analytics
- [ ] Cache de sessões

### 🎯 Planejado

- [ ] Interface de administração
- [ ] Regras de negócio avançadas
- [ ] Integração com serviços externos
- [ ] Deploy em cloud

## 📜 Licença

Este projeto está licenciado sob a Licença MIT - veja o arquivo [LICENSE](LICENSE) para detalhes.

## 📞 Suporte

- **Issues**: <https://github.com/marcopollivier/poc-flexible-journey/issues>
- **Discussões**: <https://github.com/marcopollivier/poc-flexible-journey/discussions>

---

<div align="center">

**📱 POC Journey Control** • **🚀 Flexibilidade** • **⚡ Performance** • **🔧 Simplicidade**

_Construído com ❤️ para resolver jornadas mobile complexas_

</div>
