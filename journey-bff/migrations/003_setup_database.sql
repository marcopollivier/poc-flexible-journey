-- 003_setup_database.sql
-- Script para setup inicial completo da base de dados
-- Usado quando é necessário resetar ou inicializar o banco

-- Limpar tabelas existentes (em ordem para respeitar foreign keys)
DELETE FROM journey_navigation_histories;
DELETE FROM user_journey_sessions;
DELETE FROM journeys;

-- Resetar sequences se necessário
-- ALTER SEQUENCE IF EXISTS journeys_id_seq RESTART WITH 1;

-- Reindexar tabelas para otimização após limpeza
REINDEX TABLE journeys;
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
