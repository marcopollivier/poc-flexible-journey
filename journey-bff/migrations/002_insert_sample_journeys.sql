-- 002_insert_sample_journeys.sql
-- Script de inserção das jornadas de exemplo

-- Limpar dados existentes primeiro
DELETE FROM journeys WHERE name IN ('simple_flow', 'credit_acquisition');

-- Inserir jornada Simple Flow
INSERT INTO journeys (id, name, version, config, is_active, created_at, updated_at)
VALUES (
    gen_random_uuid(),
    'simple_flow',
    '1.0.0',
    '{
      "journey": {
        "name": "simple_flow",
        "version": "1.0.0",
        "steps": {
          "START": {
            "type": "entry",
            "title": "Bem-vindo",
            "description": "Inicie sua jornada",
            "next": "STEP1"
          },
          "STEP1": {
            "type": "form",
            "title": "Dados Pessoais",
            "description": "Informe seus dados",
            "next": "STEP2"
          },
          "STEP2": {
            "type": "form",
            "title": "Contato",
            "description": "Dados de contato",
            "next": "END"
          },
          "END": {
            "type": "end",
            "title": "Concluído",
            "description": "Jornada finalizada!"
          }
        }
      }
    }'::jsonb,
    true,
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
);

-- Inserir jornada Credit Acquisition
INSERT INTO journeys (id, name, version, config, is_active, created_at, updated_at)
VALUES (
    gen_random_uuid(),
    'credit_acquisition',
    '1.0.0',
    '{
      "journey": {
        "name": "credit_acquisition",
        "version": "1.0.0",
        "steps": {
          "START": {
            "type": "entry",
            "title": "Solicitação de Crédito",
            "description": "Vamos analisar seu perfil para crédito",
            "next": "DOCUMENT_VALIDATION"
          },
          "DOCUMENT_VALIDATION": {
            "type": "form",
            "title": "Validação de Documento",
            "description": "Informe seus documentos",
            "next": "CREDIT_ANALYSIS"
          },
          "CREDIT_ANALYSIS": {
            "type": "processing",
            "title": "Análise de Crédito",
            "description": "Analisando seu histórico...",
            "next": "CREDIT_APPROVAL"
          },
          "CREDIT_APPROVAL": {
            "type": "approval",
            "title": "Resultado da Análise",
            "description": "Resultado da análise de crédito",
            "next": "END"
          },
          "END": {
            "type": "end",
            "title": "Processo Finalizado",
            "description": "Análise de crédito concluída!"
          }
        }
      }
    }'::jsonb,
    true,
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
);