-- 003_setup_database.sql
-- Script para otimização e verificação do banco de dados
-- NÃO deleta dados - apenas otimiza e verifica

-- Reindexar tabelas para otimização
REINDEX TABLE user_journey_sessions;
REINDEX TABLE journey_navigation_histories;

-- Atualizar estatísticas do PostgreSQL
ANALYZE journeys;
ANALYZE user_journey_sessions;
ANALYZE journey_navigation_histories;

-- Confirmar estrutura das tabelas
SELECT 'journeys' as tabela, count(*) as registros FROM journeys
UNION ALL
SELECT 'user_journey_sessions', count(*) FROM user_journey_sessions  
UNION ALL
SELECT 'journey_navigation_histories', count(*) FROM journey_navigation_histories;
