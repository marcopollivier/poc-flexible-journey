# Jornadas - UNEF e UEF

## Produtos Disponíveis

### UNEF (Uma Conta, Um Limite, Endereço)

**Características:**

- 1 limite de crédito
- Coleta de endereço para entrega de cartão físico
- Sem cadastro de PIX

**Fluxo:**

```
PRE_OFFER → OFFER → DUE_DATE → ADDRESS_CONFIRMATION → END
```

**Exemplo de Start Request:**

```json
{
  "journey_name": "unef",
  "user_id": "user_123",
  "initial_context": {
    "product_name": "UNEF",
    "limits": [
      {
        "type": "Crédito UNEF",
        "amount": 5000.0,
        "category": "Aprovado",
        "description": "Limite pré-aprovado"
      }
    ]
  }
}
```

**Steps:**

1. **PRE_OFFER** (pre_offer)
   - Mensagem de boas-vindas e pré-oferta
   - Botão: "Continuar"

2. **OFFER** (offer)
   - Exibe 1 limite aprovado (recebido do initial_context)
   - Mostra amount formatado em BRL
   - Botão: "Aceitar Oferta"
   - Retorna: `{ offer_accepted: true }`

3. **DUE_DATE** (due_date)
   - Dropdown com dias de vencimento (5, 10, 15, 20, 25)
   - 3 checkboxes: limite elástico, débito automático, fatura no azul
   - Botão: "Continuar"
   - Retorna: `{ due_date: 10, elastic_limit: true, auto_debit: false, blue_invoice: true }`

4. **ADDRESS_CONFIRMATION** (address_confirmation)
   - Textarea para endereço completo (mínimo 20 caracteres)
   - Pode pré-preencher com `context.current_address`
   - Botão: "Confirmar Endereço"
   - Retorna: `{ confirmed_address: "..." }`

5. **END** (end)
   - Exibe todos os dados coletados
   - Limite, vencimento, checkboxes, endereço
   - Botão: "Reiniciar" (reload)

---

### UEF (Uma Conta, Dois Limites, PIX)

**Características:**

- 2 limites de crédito (rotativo + parcelado)
- Cadastro de chave PIX
- Sem coleta de endereço

**Fluxo:**

```
PRE_OFFER → OFFER → DUE_DATE → PIX_KEY → END
```

**Exemplo de Start Request:**

```json
{
  "journey_name": "uef",
  "user_id": "user_456",
  "initial_context": {
    "product_name": "UEF",
    "limits": [
      {
        "type": "Limite Rotativo",
        "amount": 3000.0,
        "category": "Aprovado",
        "description": "Crédito rotativo"
      },
      {
        "type": "Limite Parcelado",
        "amount": 8000.0,
        "category": "Aprovado",
        "description": "Crédito parcelado"
      }
    ]
  }
}
```

**Steps:**

1. **PRE_OFFER** (pre_offer)
   - Igual ao UNEF

2. **OFFER** (offer)
   - Exibe 2 limites aprovados lado a lado
   - Cards com gradientes diferentes
   - Botão: "Aceitar Oferta"
   - Retorna: `{ offer_accepted: true }`

3. **DUE_DATE** (due_date)
   - Igual ao UNEF

4. **PIX_KEY** (pix_key)
   - Radio buttons: CPF, Email, Telefone, Aleatória
   - Input dinâmico baseado no tipo selecionado
   - Validação por tipo:
     - CPF: 11 dígitos
     - Email: formato email válido
     - Telefone: 11 dígitos
     - Aleatória: gera UUID automaticamente
   - Checkbox: "Pular cadastro de PIX"
   - Botão: "Cadastrar PIX" ou "Pular"
   - Retorna: `{ pix_key_type: "email", pix_key: "user@example.com" }` ou `{ pix_skipped: true }`

5. **END** (end)
   - Exibe todos os dados coletados
   - 2 limites, vencimento, checkboxes, PIX
   - Botão: "Reiniciar"

---

## Screen Types (Frontend)

### Mapeamento de Types

```javascript
{
  'pre_offer': PreOfferScreen,
  'offer': OfferScreen,
  'due_date': DueDateScreen,
  'address_confirmation': AddressConfirmationScreen,
  'pix_key': PixKeyScreen,
  'processing': ProcessingScreen,
  'end': EndScreen
}
```

### Estrutura de Screen Class

```javascript
class ExampleScreen {
  constructor(container) {
    this.container = container;
  }

  render(context, navigation) {
    // Renderiza HTML
  }

  setup(onNext) {
    // Configura event listeners
    // Chama onNext(payload) ao completar
  }
}
```

---

## API Endpoints

### POST /api/v1/journey/start

**Request:**

```json
{
  "journey_name": "unef|uef",
  "user_id": "string",
  "initial_context": {
    "product_name": "string",
    "limits": [...]
  }
}
```

**Response:** JourneyResponse com navigation.current = primeiro step

### POST /api/v1/journey/next

**Request:**

```json
{
  "journey_id": "unef_v1.0.0",
  "session_id": "uuid",
  "navigation": {
    "from": "OFFER",
    "action": "next"
  },
  "payload": {
    "offer_accepted": true
  }
}
```

**Response:** JourneyResponse com navigation.current = próximo step

### GET /api/v1/journey/state/:sessionId

**Response:** JourneyResponse com estado atual

### POST /api/v1/journey/back

**Request:**

```json
{
  "session_id": "uuid"
}
```

**Response:** JourneyResponse com step anterior

---

## Configuração no Banco

As jornadas são armazenadas na tabela `journeys` como JSONB. Migration 004 cria ambas as jornadas automaticamente no primeiro startup do Docker.

**Importante:** Os limites NÃO estão na configuração da jornada. Eles devem ser enviados dinamicamente pelo serviço externo no `initial_context` ao chamar `/journey/start`.
