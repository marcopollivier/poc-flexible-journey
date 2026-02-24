-- 004_insert_product_journeys.sql
-- Script de inserção das jornadas de produtos UNEF e UEF

-- Limpar jornadas de produtos se existirem
DELETE FROM journeys WHERE name IN ('unef', 'uef');

-- ============================================
-- Jornada UNEF (1 limite, COM endereço, SEM PIX)
-- ============================================
INSERT INTO journeys (id, name, version, config, is_active, created_at, updated_at)
VALUES (
    gen_random_uuid(),
    'unef',
    '1.0.0',
    '{
      "journey": {
        "name": "unef",
        "version": "1.0.0",
        "initial_context": {
          "product_name": "UNEF",
          "approved_offer_at": "2026-02-04T16:00:00Z",
          "limits": [
            {
              "type": "Crédito UNEF",
              "amount": 5000.00,
              "category": "Aprovado",
              "description": "Limite de crédito pré-aprovado para você"
            }
          ]
        },
        "steps": {
          "PRE_OFFER": {
            "type": "pre_offer",
            "title": "💳 Você tem uma oferta!",
            "description": "Parabéns! Você foi pré-aprovado para o produto UNEF",
            "next": "OFFER"
          },
          "OFFER": {
            "type": "offer",
            "title": "💰 Sua Oferta UNEF",
            "description": "Confira o limite aprovado para você",
            "next": "DUE_DATE"
          },
          "DUE_DATE": {
            "type": "due_date",
            "title": "📅 Escolha seu Vencimento",
            "description": "Selecione o melhor dia de vencimento",
            "next": "ADDRESS_CONFIRMATION"
          },
          "ADDRESS_CONFIRMATION": {
            "type": "address_confirmation",
            "title": "🏠 Confirme seu Endereço",
            "description": "Precisamos confirmar onde você receberá seu cartão físico",
            "next": "END"
          },
          "END": {
            "type": "end",
            "title": "✨ Parabéns!",
            "description": "Seu produto UNEF foi contratado com sucesso!"
          }
        }
      }
    }'::jsonb,
    true,
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
);

-- ============================================
-- Jornada UEF (2 limites, SEM endereço, COM PIX)
-- ============================================
INSERT INTO journeys (id, name, version, config, is_active, created_at, updated_at)
VALUES (
    gen_random_uuid(),
    'uef',
    '1.0.0',
    '{
      "journey": {
        "name": "uef",
        "version": "1.0.0",
        "initial_context": {
          "product_name": "UEF",
          "approved_offer_at": "2026-02-04T16:00:00Z",
          "limits": [
            {
              "type": "Limite Rotativo",
              "amount": 3000.00,
              "category": "Aprovado",
              "description": "Crédito rotativo para uso livre"
            },
            {
              "type": "Limite Parcelado",
              "amount": 8000.00,
              "category": "Aprovado",
              "description": "Crédito para compras parceladas"
            }
          ]
        },
        "steps": {
          "PRE_OFFER": {
            "type": "pre_offer",
            "title": "💳 Você tem uma oferta!",
            "description": "Parabéns! Você foi pré-aprovado para o produto UEF",
            "next": "OFFER"
          },
          "OFFER": {
            "type": "offer",
            "title": "💰 Sua Oferta UEF",
            "description": "Confira os limites aprovados para você",
            "next": "DUE_DATE"
          },
          "DUE_DATE": {
            "type": "due_date",
            "title": "📅 Escolha seu Vencimento",
            "description": "Selecione o melhor dia de vencimento",
            "next": "PIX_KEY"
          },
          "PIX_KEY": {
            "type": "pix_key",
            "title": "🔑 Cadastre sua Chave PIX",
            "description": "Configure uma chave PIX para facilitar suas transações",
            "next": "END"
          },
          "END": {
            "type": "end",
            "title": "✨ Parabéns!",
            "description": "Seu produto UEF foi contratado com sucesso!"
          }
        }
      }
    }'::jsonb,
    true,
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
);

-- Verificar as jornadas inseridas
SELECT name, version, is_active, created_at FROM journeys WHERE name IN ('unef', 'uef');
