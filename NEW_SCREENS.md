# Nova Estrutura de Telas

## 📱 Telas Implementadas

As telas antigas foram substituídas pelas seguintes novas telas específicas para fluxo de produtos financeiros:

### 1. 🚀 Start Screen (mantida)

- **Arquivo**: `start-screen.js`
- **Descrição**: Tela inicial de seleção de jornada
- **Mantida conforme padrão atual**

### 2. 🎉 Pre-Offer Screen

- **Arquivo**: `pre-offer-screen.js`
- **Step Type**: `pre_offer`
- **Descrição**: Tela de pré-oferta com mensagem genérica
- **Dados locais**: Texto definido no frontend (não vem do backend)
- **Ação**: Botão "Continuar" para avançar

### 2. 💰 Offer Screen

- **Arquivo**: `offer-screen.js`
- **Step Type**: `offer`
- **Descrição**: Exibe limites aprovados (1 ou 2 limites simultaneamente)
- **Dados do backend**: Array `limits` com informações de cada limite
  - `type`: Tipo do produto
  - `amount`: Valor do limite
  - `category`: Categoria/Badge
  - `description`: Descrição opcional
  - `features`: Array de features opcionais
- **Ação**: Botão "Aceitar Oferta"
- **Retorna**: `{ offer_accepted: true }`

### 3. 📅 Due Date Screen

- **Arquivo**: `due-date-screen.js`
- **Step Type**: `due_date`
- **Descrição**: Seleção de vencimento + recursos adicionais
- **Dados do backend**: Array `available_due_dates` (ex: [5, 10, 15, 20, 25])
- **Checkboxes**:
  - Limite Elástico
  - Débito Automático
  - Fatura no Azul
- **Retorna**:
  ```json
  {
    "due_date": 10,
    "elastic_limit": true,
    "auto_debit": false,
    "blue_invoice": true
  }
  ```

### 4. 🏠 Address Confirmation Screen

- **Arquivo**: `address-confirmation-screen.js`
- **Step Type**: `address_confirmation`
- **Descrição**: Confirmação/edição de endereço
- **Dados do backend**: `current_address` (opcional, pré-preenche o campo)
- **Campo**: Textarea para endereço completo
- **Validação**: Mínimo 20 caracteres
- **Retorna**: `{ confirmed_address: "Rua das Flores, 123..." }`

### 5. 🔑 Pix Key Screen

- **Arquivo**: `pix-key-screen.js`
- **Step Type**: `pix_key`
- **Descrição**: Cadastro de chave PIX
- **Tipos suportados**:
  - CPF (validação: 11 dígitos ou formatado)
  - Email (validação: formato email)
  - Celular (validação: 10-11 dígitos ou formatado)
  - Chave Aleatória (gerada automaticamente)
- **Opção**: "Cadastrar chave PIX mais tarde"
- **Retorna**:
  ```json
  {
    "pix_registered": true,
    "pix_key_type": "cpf",
    "pix_key_value": "12345678900"
  }
  ```
  ou `{ "pix_registered": false, "skipped": true }`

### 6. 🔄 Processing Screen (mantida)

- **Step Type**: `processing`
- **Descrição**: Tela de loading/processamento

### 7. ✨ End Screen (atualizada)

- **Arquivo**: `end-screen.js`
- **Step Type**: `end`
- **Descrição**: Tela final simplificada com resumo agregado dos dados coletados
- **Exibe**:
  - Ícone de sucesso ✅
  - Lista formatada de todos os dados coletados na jornada
  - Botão "Nova Jornada" para reiniciar
- **Formatação automática** de:
  - Valores monetários (limites)
  - Checkboxes (sim/não)
  - Chaves PIX com tipo
  - Endereços truncados

## 🗑️ Telas Removidas

As seguintes telas antigas foram **deletadas**:

- ❌ `entry-screen.js`
- ❌ `form-screen.js`
- ❌ `approval-screen.js`

## 🎨 Componentes Adicionados ao CSS

Novos estilos incluídos em `styles.css`:

- `.pre-offer-content` - Cards de mensagem com gradiente
- `.offer-content` - Cards de limite com valores destacados
- `.limit-card` - Suporte para múltiplos cards de limite
- `.due-date-content` - Checkboxes estilizados
- `.checkbox-label` - Layout moderno para checkboxes
- `.address-content` - Textarea para endereço
- `.pix-key-content` - Formulário dinâmico de PIX
- `.info-box` - Box de informação reutilizável
- `.end-content` - Tela final com ícone de sucesso
- `.data-list` - Lista de dados coletados
- `.icon-circle` - Ícone circular com gradiente verde

## 🔧 Arquivos Modificados

1. **screen-manager.js**
   - Removidas: EntryScreen, FormScreen, ApprovalScreen
   - Adicionadas: PreOfferScreen, OfferScreen, DueDateScreen, AddressConfirmationScreen, PixKeyScreen
   - Mapeamento atualizado para novos step types
   - Suporte para métodos `setup()` e `setupEventListeners()`

2. **index.html**
   - Scripts das telas antigas removidos
   - Scripts das novas telas adicionados

3. **styles.css**
   - ~350 linhas de novos estilos adicionados
   - Estilos para todas as novas telas
   - Estilos atualizados para a tela de end

4. **styles.css**
   - ~250 linhas de novos estilos adicionados

## 📋 Próximos Passos

1. ✅ Telas criadas e registradas
2. ⏳ Criar novas jornadas no backend
3. ⏳ Testar fluxo completo
4. ⏳ Ajustar dados de exemplo

## 🚀 Para Testar

```bash
# Subir os containers novamente
docker compose up -d --build

# Acessar
http://localhost:3000
```

As jornadas antigas ainda funcionarão, mas precisam ser atualizadas no banco de dados para usar os novos step types.
