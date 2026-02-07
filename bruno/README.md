# 🚀 Bruno API Collection - Journey BFF

## 📋 Como usar:

### 1️⃣ **Teste básico:**

- Execute `health-check.bru` para verificar se a API está funcionando

### 2️⃣ **Iniciar jornada:**

- Execute `start-simple-journey.bru` ou `start-credit-journey.bru`
- **Copie** o `session_id` e `journey_id` da resposta

### 3️⃣ **Próximo step:**

- No arquivo `next-step.bru`, **substitua:**
  - `COLE_AQUI_O_SESSION_ID` pelo session_id copiado
  - `COLE_AQUI_O_JOURNEY_ID` pelo journey_id copiado
- Execute a requisição

### 4️⃣ **Ver estado:**

- No arquivo `get-journey-state.bru`, substitua `COLE_AQUI_O_SESSION_ID`
- Execute para ver o estado atual

### 5️⃣ **Voltar step:**

- No arquivo `navigate-back.bru`, substitua `COLE_AQUI_O_SESSION_ID`
- Execute para voltar ao step anterior

## 🛠️ Modificar jornadas:

### Para criar nova jornada, conecte no banco:

```bash
podman exec -it postgres-journey psql -U postgres -d journey_db
```

### Execute este SQL de exemplo:

```sql
INSERT INTO journeys (id, name, version, config, is_active, created_at, updated_at)
VALUES (
  gen_random_uuid(),
  'minha_jornada',
  '1.0.0',
  '{
    "journey": {
      "name": "minha_jornada",
      "version": "1.0.0",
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
