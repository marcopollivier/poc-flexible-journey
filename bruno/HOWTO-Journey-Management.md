# 📋 Como Adicionar/Modificar Jornadas

## 🎯 Onde estão as jornadas?

As jornadas estão definidas no banco PostgreSQL na tabela `journeys`.

## 🔧 Como adicionar uma nova jornada?

### 1. Conectar no banco

```bash
podman exec -it postgres-journey psql -U postgres -d journey_db
```

### 2. Inserir nova jornada

```sql
INSERT INTO journeys (id, name, version, config, is_active, created_at, updated_at)
VALUES (
  gen_random_uuid(),
  'minha_nova_jornada',
  '1.0.0',
  '{
    "journey": {
      "name": "minha_nova_jornada",
      "version": "1.0.0",
      "steps": {
        "START": {
          "type": "entry",
          "title": "Início",
          "next": "DADOS_PESSOAIS"
        },
        "DADOS_PESSOAIS": {
          "type": "form",
          "title": "Dados Pessoais",
          "fields": ["name", "email", "phone"],
          "next": "ENDERECO"
        },
        "ENDERECO": {
          "type": "form",
          "title": "Endereço",
          "fields": ["street", "city", "zipcode"],
          "next": "CONFIRMACAO"
        },
        "CONFIRMACAO": {
          "type": "confirmation",
          "title": "Confirmar Dados",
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

## 🛠️ Como modificar jornada existente?

### Adicionar um step no meio da jornada `simple_flow`

```sql
-- 1. Primeiro, buscar a jornada atual
SELECT config FROM journeys WHERE name = 'simple_flow';

-- 2. Atualizar com novo step
UPDATE journeys
SET
  config = '{
    "journey": {
      "name": "simple_flow",
      "version": "1.0.0",
      "steps": {
        "START": {
          "type": "entry",
          "title": "Início",
          "next": "STEP1"
        },
        "STEP1": {
          "type": "form",
          "title": "Dados Pessoais",
          "fields": ["name", "email"],
          "next": "NOVO_STEP"
        },
        "NOVO_STEP": {
          "type": "form",
          "title": "Informações Extras",
          "fields": ["company", "position"],
          "next": "STEP2"
        },
        "STEP2": {
          "type": "form",
          "title": "Contato",
          "fields": ["phone", "preferred_contact"],
          "next": "END"
        },
        "END": {
          "type": "success",
          "title": "Concluído!"
        }
      }
    }
  }'::jsonb,
  updated_at = NOW()
WHERE name = 'simple_flow' AND version = '1.0.0';
```

## 🔀 Steps com condicionais (next_rules)

```sql
UPDATE journeys
SET config = '{
  "journey": {
    "name": "credit_acquisition",
    "version": "1.0.0",
    "steps": {
      "START": {
        "type": "entry",
        "next": "DOCUMENT_INPUT"
      },
      "DOCUMENT_INPUT": {
        "type": "form",
        "fields": ["cpf", "income"],
        "next_rules": [
          {
            "condition": "income >= 5000",
            "next": "PREMIUM_ANALYSIS"
          },
          {
            "condition": "income >= 2000",
            "next": "STANDARD_ANALYSIS"
          },
          {
            "condition": "income < 2000",
            "next": "BASIC_ANALYSIS"
          }
        ]
      },
      "PREMIUM_ANALYSIS": {
        "type": "processing",
        "next": "HIGH_LIMIT_OFFER"
      },
      "STANDARD_ANALYSIS": {
        "type": "processing",
        "next": "MEDIUM_LIMIT_OFFER"
      },
      "BASIC_ANALYSIS": {
        "type": "processing",
        "next": "LOW_LIMIT_OFFER"
      },
      "HIGH_LIMIT_OFFER": {
        "type": "confirmation",
        "next": "END"
      },
      "MEDIUM_LIMIT_OFFER": {
        "type": "confirmation",
        "next": "END"
      },
      "LOW_LIMIT_OFFER": {
        "type": "confirmation",
        "next": "END"
      },
      "END": {
        "type": "success"
      }
    }
  }
}'::jsonb WHERE name = 'credit_acquisition';
```

## 📊 Consultas úteis

### Ver todas as jornadas

```sql
SELECT name, version, is_active FROM journeys;
```

### Ver estrutura de uma jornada

```sql
SELECT jsonb_pretty(config) FROM journeys WHERE name = 'simple_flow';
```

### Ver histórico de navegação

```sql
SELECT
  s.session_id,
  s.current_step,
  h.from_step,
  h.to_step,
  h.action,
  h.timestamp
FROM user_journey_sessions s
JOIN journey_navigation_histories h ON s.session_id = h.session_id
ORDER BY h.timestamp DESC
LIMIT 10;
```

### Limpar dados de teste

```sql
-- Cuidado: isso remove TODAS as sessões e histórico!
DELETE FROM journey_navigation_histories;
DELETE FROM user_journey_sessions;
```

## 🚀 Testando a nova jornada

1. Após criar/modificar a jornada no banco
2. Use as requisições Bruno para testar:
   - Mude `journey_name` para sua nova jornada
   - Teste o fluxo completo
   - Verifique se os steps estão funcionando

## 💡 Dicas

- ✅ **Sempre faça backup** antes de modificar
- ✅ **Teste em ambiente local** primeiro
- ✅ **Use `gen_random_uuid()`** para IDs únicos
- ✅ **Valide o JSON** antes de inserir
- ✅ **Marque `is_active = true`** para ativar a jornada
