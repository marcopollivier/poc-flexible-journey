# Journey Frontend - Mobile Simulator

Interface web que simula telas mobile para testar o Journey BFF.

## 🚀 Funcionalidades

- **Simulador Mobile**: Interface que simula uma tela de smartphone
- **Jornadas Dinâmicas**: Suporte a diferentes tipos de jornadas
- **Navegação Bidirecional**: Avançar e voltar entre steps
- **Context Tracking**: Visualização dos dados coletados
- **Debug Mode**: Informações técnicas da sessão ativa
- **Responsive**: Adapta para telas pequenas

## 📱 Interface

### Telas Disponíveis

- **Start Screen**: Seleção de jornada e usuário
- **Journey Screen**: Conteúdo dinâmico baseado no step atual
- **Loading Screen**: Indicador de processamento
- **Error Screen**: Tratamento de erros

### Jornadas Suportadas

1. **Simple Flow**: Fluxo básico (START → STEP1 → STEP2 → END)
2. **Credit Acquisition**: Processo completo de aquisição de crédito

## 🛠️ Tecnologias

- **Frontend**: HTML5, CSS3, JavaScript ES6+
- **Backend**: Node.js + Express (proxy)
- **Comunicação**: Fetch API / REST
- **Estilo**: CSS Grid/Flexbox, Animações CSS

## 🏃‍♂️ Como Executar

### Pré-requisitos

- Node.js 16+
- Journey BFF rodando na porta 8080

### Instalação

```bash
cd journey-frontend
npm install
```

### Executar

```bash
npm start
# ou para desenvolvimento com reload
npm run dev
```

Acesse: http://localhost:3000

## 📡 Arquitetura

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Browser       │    │  Frontend       │    │   Journey BFF   │
│                 │    │  (Node.js)      │    │     (Go)        │
│  ┌───────────┐  │    │  ┌───────────┐  │    │  ┌───────────┐  │
│  │    UI     │──┼────┼──│   Proxy   │──┼────┼──│    API    │  │
│  │ (JS/CSS)  │  │    │  │ (Express) │  │    │  │           │  │
│  └───────────┘  │    │  └───────────┘  │    │  └───────────┘  │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

## 🎯 Componentes Principais

### JourneyEngine (journey-engine.js)

Classe principal que gerencia:

- Comunicação com API do BFF
- Estado da jornada atual
- Cache de sessão
- Tratamento de erros

### App Controller (app.js)

Controlador principal que:

- Gerencia navegação entre telas
- Renderiza conteúdo dinâmico
- Coleta dados de formulários
- Atualiza debug info

### UI Components

- **Mobile Container**: Simula dispositivo móvel
- **Dynamic Forms**: Formulários baseados no step
- **Context Display**: Mostra dados coletados
- **Progress Indicator**: Progresso da jornada

## 🔧 Configurações

### Proxy API

O servidor Express atua como proxy para evitar problemas de CORS:

```javascript
// Proxy automático para /api/* → http://localhost:8080/api/*
app.use("/api", proxyMiddleware);
```

### Steps Customizáveis

Adicione novos steps em `app.js`:

```javascript
function getStepConfig(stepName) {
  const configs = {
    NOVO_STEP: {
      title: "Título",
      description: "Descrição",
    },
  };
}
```

## 🧪 Testing Features

### Simulação de Cenários

- Documento válido/inválido
- Aprovação/negação de crédito
- Diferentes tipos de usuário

### Debug Panel

- Session ID ativo
- Step atual
- Journey ID
- Context completo (JSON)

## 📊 Exemplos de Uso

### Fluxo Básico

1. Selecionar "Simple Flow"
2. Inserir ID do usuário
3. Clicar "Iniciar Jornada"
4. Preencher formulários
5. Navegar com botões ou "Voltar"

### Teste de Crédito

1. Selecionar "Credit Acquisition"
2. Preencher dados do documento
3. Simular validação (válido/inválido)
4. Acompanhar análise de crédito
5. Confirmar limite aprovado

## 🚨 Tratamento de Erros

- **Rede**: Falha na comunicação com BFF
- **Validação**: Campos obrigatórios não preenchidos
- **Negócio**: Regras do Journey Engine
- **Sessão**: Sessão expirada ou inválida

## 🎨 Customização

### Temas

Modifique `styles.css` para personalizar:

- Cores do esquema
- Tipografia
- Animações
- Layout mobile

### Novos Formulários

Adicione em `generateStepForm()`:

```javascript
const forms = {
  MEU_STEP: `
        <div class="form-group">
            <label>Meu Campo:</label>  
            <input name="meu_campo" required>
        </div>
    `,
};
```

## 🔄 Próximas Melhorias

- [ ] Suporte a upload de arquivos
- [ ] Validação client-side
- [ ] Persistência local (localStorage)
- [ ] PWA capabilities
- [ ] Testes automatizados
- [ ] Múltiplas sessões simultâneas
