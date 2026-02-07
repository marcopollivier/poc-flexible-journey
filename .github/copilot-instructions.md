# Journey Control POC - Instruções para Agentes de Codificação IA

## Visão Geral do Projeto

Este é um **Journey BFF (Backend for Frontend)** que desacopla os fluxos de jornada mobile da lógica hardcoded. O sistema controla jornadas dinâmicas de usuários através de configurações JSON, permitindo versionamento e gerenciamento de estado persistente sem exigir mudanças no frontend.

### Componentes da Arquitetura

- **journey-bff/**: Go BFF com framework Gin + PostgreSQL
- **journey-frontend/**: Proxy Node.js + simulador mobile vanilla JS
- **Testes Bruno API**: Conjunto completo de testes API para operações de jornada

## Padrões de Design Principais

### Estrutura de Configuração de Jornadas

Definições de jornadas são armazenadas no PostgreSQL como configurações JSON:

```json
{
  "journey": {
    "name": "simple_flow",
    "version": "1.0.0",
    "steps": {
      "START": { "type": "entry", "next": "STEP1", "title": "Bem-vindo" },
      "STEP1": { "type": "form", "next": "END", "previous": "START" }
    }
  }
}
```

- Steps definem: `type` (entry/form/processing/approval/end), navegação (`next`/`previous`), metadados de UI
- Versionamento de jornadas permite usuários no meio da jornada continuar na versão original
- Estado da sessão persiste na tabela `user_journey_sessions` com histórico de navegação

### APIs Principais & Fluxo de Dados

1. **POST /api/v1/journey/start** - Cria sessão, retorna estado inicial da jornada
2. **POST /api/v1/journey/next** - Processa transições de steps com payload
3. **GET /api/v1/journey/state/:sessionId** - Recupera estado atual da jornada
4. **POST /api/v1/journey/back** - Manipula navegação para trás

Todas as respostas seguem a estrutura `JourneyResponse` com campos `navigation`, `context` e `actions`.

## Fluxos de Desenvolvimento

### Configuração de Desenvolvimento Local

```bash
# Iniciar PostgreSQL com migrations
cd journey-bff && make docker-up
sleep 5  # Aguardar DB ficar pronto

# Executar Go BFF (porta 8080)
make run

# Executar proxy frontend (porta 3000)
cd ../journey-frontend && npm start
```

### Gerenciamento de Jornadas

- Adicionar jornadas via SQL INSERT na tabela `journeys` (ver [bruno/HOWTO-Journey-Management.md](bruno/HOWTO-Journey-Management.md))
- Testar com coleção Bruno API: `bruno/API Tests/` contém testes completos de fluxo de jornada
- Simulador frontend acessível em http://localhost:3000

### Deploy com Containers

- `docker-compose.yml` principal orquestra PostgreSQL + ambos os apps
- Dockerfiles individuais em cada diretório de serviço
- Usa Podman/Docker intercambiavelmente (verificar contexto do terminal)

## Convenções Específicas do Projeto

### Estrutura do Código Go

- **internal/journey/engine.go**: Lógica de negócio principal para transições de estado de jornada
- **internal/handlers/**: Handlers HTTP Gin com conversões DTO
- **internal/models/**: Modelos GORM (`Journey`, `UserJourneySession`, `NavigationHistory`)
- Usa UUID para IDs de sessão, campos JSON GORM para armazenamento flexível de contexto

### Arquitetura Frontend

- **journey-engine.js**: Classe de gerenciamento de estado de jornada client-side
- Server.js atua como proxy para evitar CORS (rotas `/api` → BFF porta 8080)
- UI do simulador mobile renderiza dinamicamente baseado nos tipos de step da jornada
- Sem processo de build - serve arquivos estáticos diretamente

### Integração com Banco de Dados

- PostgreSQL com auto-migrations GORM
- Contexto armazenado como `models.JSON` (map[string]interface{})
- Histórico de navegação rastreia todos os movimentos do usuário para debugging/analytics

## Pontos de Integração

- Frontend comunica via fetch API através do proxy Express
- Configurações de jornada carregadas do banco de dados, não arquivos (diferente dos exemplos `singleflow.json`/`creditjourney.json`)
- CORS configurado no Go para acesso direto à API se necessário
- Gerenciamento de sessão via tokens UUID, sem camada de autenticação

Ao modificar jornadas, atualizar registros do banco de dados, não arquivos JSON. Os arquivos JSON na raiz são apenas exemplos/templates.
