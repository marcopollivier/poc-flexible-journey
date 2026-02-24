# Jornadas de Produtos - UNEF e UEF

## 📋 Visão Geral

Duas jornadas de aquisição de produtos financeiros foram criadas com características específicas de cada produto.

## 🏦 Produto UNEF

**Características:**

- ✅ **1 limite** de crédito
- ✅ **Confirmação de endereço** (recebe cartão físico)
- ❌ **Sem cadastro de chave PIX**

### Fluxo da Jornada UNEF

```
PRE_OFFER → OFFER → DUE_DATE → ADDRESS_CONFIRMATION → END
```

**Context Inicial:**

```json
{
  "product_name": "UNEF",
  "approved_offer_at": "2026-02-04T16:00:00Z",
  "limits": [
    {
      "type": "Crédito UNEF",
      "amount": 5000.0,
      "category": "Aprovado",
      "description": "Limite de crédito pré-aprovado para você"
    }
  ]
}
```

### Steps

1. **PRE_OFFER** (pre_offer)
   - Mensagem de pré-oferta genérica
   - Texto definido no frontend

2. **OFFER** (offer)
   - Exibe o limite aprovado
   - Backend: envia 1 limite no contexto

3. **DUE_DATE** (due_date)
   - Seleção de dia de vencimento
   - 3 checkboxes: limite elástico, débito automático, fatura no azul
   - Backend: pode enviar `available_due_dates` array

4. **ADDRESS_CONFIRMATION** (address_confirmation)
   - Campo de texto para endereço completo
   - Backend: pode pré-preencher com `current_address`

5. **END** (end)
   - Tela final com resumo dos dados coletados

---

## 💳 Produto UEF

**Características:**

- ✅ **2 limites** (Rotativo + Parcelado)
- ✅ **Cadastro de chave PIX**
- ❌ **Sem confirmação de endereço** (sem cartão físico)

### Fluxo da Jornada UEF

```
PRE_OFFER → OFFER → DUE_DATE → PIX_KEY → END
```

**Context Inicial:**

```json
{
  "product_name": "UEF",
  "approved_offer_at": "2026-02-04T16:00:00Z",
  "limits": [
    {
      "type": "Limite Rotativo",
      "amount": 3000.0,
      "category": "Aprovado",
      "description": "Crédito rotativo para uso livre"
    },
    {
      "type": "Limite Parcelado",
      "amount": 8000.0,
      "category": "Aprovado",
      "description": "Crédito para compras parceladas"
    }
  ]
}
```

### Steps

1. **PRE_OFFER** (pre_offer)
   - Mensagem de pré-oferta genérica
   - Texto definido no frontend

2. **OFFER** (offer)
   - Exibe 2 limites aprovados
   - Backend: envia 2 limites no contexto

3. **DUE_DATE** (due_date)
   - Seleção de dia de vencimento
   - 3 checkboxes: limite elástico, débito automático, fatura no azul
   - Backend: pode enviar `available_due_dates` array

4. **PIX_KEY** (pix_key)
   - Cadastro de chave PIX
   - Tipos: CPF, Email, Celular, Aleatória
   - Opção: "Cadastrar mais tarde"

5. **END** (end)
   - Tela final com resumo dos dados coletados

---

## 🔄 Como Testar

### 1. Executar Migration

```bash
# Conectar ao PostgreSQL e executar
docker exec -i postgres-journey psql -U postgres -d journey_db < journey-bff/migrations/004_insert_product_journeys.sql
```

### 2. Subir os Containers

```bash
docker compose up -d
```

### 3. Acessar Frontend

```
http://localhost:3000
```

### 4. Testar Jornadas

**UNEF:**

- Selecionar "Produto UNEF"
- Preencher ID do usuário
- Seguir fluxo: Pre-oferta → Oferta → Vencimento → Endereço → Fim

**UEF:**

- Selecionar "Produto UEF"
- Preencher ID do usuário
- Seguir fluxo: Pre-oferta → Oferta → Vencimento → PIX → Fim

---

## 📊 Dados Coletados

### UNEF coleta

- ✅ Aceitação da oferta
- ✅ Dia de vencimento escolhido
- ✅ Opções de limite elástico, débito automático, fatura azul
- ✅ Endereço confirmado

### UEF coleta

- ✅ Aceitação da oferta
- ✅ Dia de vencimento escolhido
- ✅ Opções de limite elástico, débito automático, fatura azul
- ✅ Chave PIX (tipo e valor)

---

## 🗂️ Arquivos Criados

- `unef-journey.json` - Exemplo JSON da jornada UNEF
- `uef-journey.json` - Exemplo JSON da jornada UEF
- `journey-bff/migrations/004_insert_product_journeys.sql` - SQL para inserir no banco

---

## 🔧 Próximos Passos

1. ⏳ Executar a migration no banco
2. ⏳ Subir os containers
3. ⏳ Testar ambas as jornadas
4. ⏳ Ajustar contexto inicial conforme necessário
5. ⏳ Validar dados coletados no final
