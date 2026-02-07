-- ==============================================
-- 🛠️ SCRIPT DE GESTÃO DE JORNADAS
-- ==============================================

-- 📊 1. CONSULTAS ÚTEIS
-- ==============================================

-- Ver todas as jornadas
SELECT 
  name,
  version, 
  is_active,
  created_at
FROM journeys 
ORDER BY created_at DESC;

-- Ver estrutura detalhada de uma jornada
SELECT 
  name,
  version,
  jsonb_pretty(config) as journey_structure
FROM journeys 
WHERE name = 'simple_flow';

-- Ver sessões ativas
SELECT 
  s.session_id,
  s.user_id,
  j.name as journey_name,
  s.current_step,
  s.status,
  s.created_at
FROM user_journey_sessions s
JOIN journeys j ON s.journey_id = j.id
WHERE s.status = 'active'
ORDER BY s.created_at DESC
LIMIT 10;

-- Ver histórico de navegação
SELECT 
  h.session_id,
  s.user_id,
  j.name as journey_name,
  h.from_step,
  h.to_step,
  h.action,
  h.timestamp
FROM journey_navigation_histories h
JOIN user_journey_sessions s ON h.session_id = s.session_id
JOIN journeys j ON s.journey_id = j.id
ORDER BY h.timestamp DESC
LIMIT 20;


-- 🧹 2. LIMPEZA DE DADOS  
-- ==============================================

-- Remover TODAS as sessões e histórico (CUIDADO!)
DELETE FROM journey_navigation_histories;
DELETE FROM user_journey_sessions;

-- Remover apenas sessões antigas (mais de 1 dia)
DELETE FROM journey_navigation_histories 
WHERE session_id IN (
  SELECT session_id 
  FROM user_journey_sessions 
  WHERE created_at < NOW() - INTERVAL '1 day'
);

DELETE FROM user_journey_sessions 
WHERE created_at < NOW() - INTERVAL '1 day';


-- 🆕 3. CRIAR NOVA JORNADA - TEMPLATE
-- ==============================================

INSERT INTO journeys (id, name, version, config, is_active, created_at, updated_at)
VALUES (
  gen_random_uuid(),
  'template_journey',  -- 👈 MUDE AQUI
  '1.0.0',
  '{
    "journey": {
      "name": "template_journey",  
      "version": "1.0.0",
      "steps": {
        "START": {
          "type": "entry",
          "title": "🚀 Início",
          "description": "Bem-vindo!",
          "next": "STEP_1"
        },
        "STEP_1": {
          "type": "form",
          "title": "📝 Primeiro Step",
          "description": "Preencha os dados",
          "fields": ["field1", "field2"],
          "next": "END"
        },
        "END": {
          "type": "success",
          "title": "✅ Finalizado",
          "description": "Processo concluído!"
        }
      }
    }
  }'::jsonb,
  true,
  NOW(),
  NOW()
);


-- 🔄 4. MODIFICAR JORNADA EXISTENTE
-- ==============================================

-- Exemplo: Adicionar step no simple_flow
UPDATE journeys 
SET 
  config = jsonb_set(
    config,
    '{journey,steps,NEW_STEP}',
    '{
      "type": "form",
      "title": "🆕 Novo Step",
      "description": "Step adicionado via SQL",
      "fields": ["new_field1", "new_field2"],
      "next": "STEP2"
    }'::jsonb
  ),
  config = jsonb_set(
    config,
    '{journey,steps,STEP1,next}', 
    '"NEW_STEP"'::jsonb
  ),
  updated_at = NOW()
WHERE name = 'simple_flow' AND version = '1.0.0';


-- 🎯 5. JORNADAS PRONTAS PARA USAR
-- ==============================================

-- Jornada de Onboarding
INSERT INTO journeys (id, name, version, config, is_active, created_at, updated_at)
VALUES (
  gen_random_uuid(),
  'user_onboarding',
  '1.0.0',
  '{
    "journey": {
      "name": "user_onboarding",
      "version": "1.0.0", 
      "steps": {
        "START": {"type": "entry", "title": "🚀 Bem-vindo!", "next": "PERSONAL_INFO"},
        "PERSONAL_INFO": {"type": "form", "title": "👤 Dados Pessoais", "fields": ["name", "email"], "next": "PREFERENCES"},
        "PREFERENCES": {"type": "form", "title": "⚙️ Preferências", "fields": ["theme", "notifications"], "next": "END"},
        "END": {"type": "success", "title": "🎉 Conta Criada!"}
      }
    }
  }'::jsonb,
  true, NOW(), NOW()
);

-- Jornada de E-commerce
INSERT INTO journeys (id, name, version, config, is_active, created_at, updated_at)
VALUES (
  gen_random_uuid(),
  'ecommerce_checkout',
  '1.0.0',
  '{
    "journey": {
      "name": "ecommerce_checkout",
      "version": "1.0.0",
      "steps": {
        "START": {"type": "entry", "title": "🛒 Checkout", "next": "CART_REVIEW"},
        "CART_REVIEW": {"type": "review", "title": "📦 Revisar Carrinho", "next": "SHIPPING"},
        "SHIPPING": {"type": "form", "title": "📮 Entrega", "fields": ["address", "shipping_method"], "next": "PAYMENT"},
        "PAYMENT": {"type": "form", "title": "💳 Pagamento", "fields": ["card_number", "card_cvv"], "next": "CONFIRMATION"},
        "CONFIRMATION": {"type": "confirmation", "title": "✅ Confirmar Pedido", "next": "END"},
        "END": {"type": "success", "title": "🎉 Pedido Realizado!"}
      }
    }
  }'::jsonb,
  true, NOW(), NOW()
);


-- 🔧 6. COMANDOS DE MANUTENÇÃO
-- ==============================================

-- Desativar jornada
UPDATE journeys SET is_active = false WHERE name = 'nome_da_jornada';

-- Ativar jornada  
UPDATE journeys SET is_active = true WHERE name = 'nome_da_jornada';

-- Criar nova versão de jornada
INSERT INTO journeys (id, name, version, config, is_active, created_at, updated_at)
SELECT 
  gen_random_uuid(),
  name,
  '2.0.0',  -- nova versão
  config,   -- copia config da versão anterior
  true,
  NOW(),
  NOW()
FROM journeys 
WHERE name = 'simple_flow' AND version = '1.0.0';

-- Verificar integridade do JSON
SELECT 
  name,
  version,
  CASE 
    WHEN config IS NOT NULL AND jsonb_typeof(config) = 'object' 
    THEN '✅ JSON válido'
    ELSE '❌ JSON inválido'
  END as json_status
FROM journeys;