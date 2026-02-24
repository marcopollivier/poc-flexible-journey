# Bruno API Tests

Este diretório contém testes de API para o Journey BFF usando Bruno.

## Estrutura

```
bruno/
├── UNEF/           # Testes da jornada UNEF (1 limite + endereço)
├── UEF/            # Testes da jornada UEF (2 limites + PIX)
└── environments/   # Configurações de ambiente
```

## Jornadas Disponíveis

### UNEF (Uma Conta, Um Limite, Endereço para Entrega)

Fluxo: PRE_OFFER → OFFER → DUE_DATE → ADDRESS_CONFIRMATION → END

**Características:**

- 1 limite de crédito (fornecido dinamicamente pelo serviço externo)
- Coleta de endereço para entrega do cartão físico
- Não possui cadastro de PIX

**Os limites devem ser enviados no `initial_context` ao chamar `/journey/start`**

**Testes:**

1. `01-start-unef-journey.bru` - Inicia a jornada UNEF
2. `02-continue-to-offer.bru` - Avança para tela de oferta (valida 1 limite)
3. `03-accept-offer.bru` - Aceita a oferta
4. `04-select-due-date.bru` - Seleciona data de vencimento e opções
5. `05-confirm-address.bru` - Confirma endereço e finaliza

### UEF (Uma Conta, Dois Limites, PIX)

Fluxo: PRE_OFFER → OFFER → DUE_DATE → PIX_KEY → END

**Características:**

- 2 limites de crédito (fornecidos dinamicamente pelo serviço externo)
- Cadastro de chave PIX
- Não coleta endereço

**Os limites devem ser enviados no `initial_context` ao chamar `/journey/start`**

**Testes:**

1. `01-start-uef-journey.bru` - Inicia a jornada UEF
2. `02-continue-to-offer.bru` - Avança para tela de oferta (valida 2 limites)
3. `03-accept-offer.bru` - Aceita a oferta
4. `04-select-due-date.bru` - Seleciona data de vencimento e opções
5. `05-register-pix-key.bru` - Cadastra chave PIX e finaliza

## Como Usar

1. Instale o Bruno: https://www.usebruno.com/
2. Abra este diretório como uma coleção no Bruno
3. Selecione o ambiente "Local" (baseUrl: http://localhost:8080)
4. Execute os testes na ordem (01, 02, 03, etc.)

### Executando uma Jornada Completa

Os testes usam variáveis de ambiente para passar o `session_id` entre requests. Para testar uma jornada completa:

1. Execute o teste `01-start-*-journey.bru` - isso salva o session_id
2. Execute os testes seguintes em ordem - eles usam o session_id automaticamente
3. O último teste valida que você chegou na tela END com todos os dados coletados

## Endpoints da API

- **Health Check**: `GET /api/v1/health`
- **Start Journey**: `POST /api/v1/journey/start`
- **Next Step**: `POST /api/v1/journey/next`
- **Get State**: `GET /api/v1/journey/state/:sessionId`
- **Navigate Back**: `POST /api/v1/journey/back`
  "steps": {
  "START": {
  "type": "entry",
  "title": "Início",
  "next": "DADOS"
  },
  "DADOS": {
  "type": "form",
  "title": "Seus Dados",
  "fields": ["nome", "email"],
  "next": "END"
  },
  "END": {
  "type": "success",
  "title": "Finalizado!"
  }
  }
  }
  }'::jsonb,
  true,
  NOW(),
  NOW()
  );

```

### Depois teste no Bruno mudando:

- `journey_name` para `"minha_jornada"`

## 💡 Dicas:

- ✅ Sempre execute `health-check` primeiro
- ✅ Copie/cole os IDs manualmente entre as requisições
- ✅ Use diferentes `user_id` para testar múltiplas sessões
- ✅ Veja os logs: `podman logs journey-bff-app -f`
```
