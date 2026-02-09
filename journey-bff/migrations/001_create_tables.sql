-- 001_create_tables.sql
-- Script de criação das tabelas principais do sistema de jornadas

-- Tabela de jornadas (configurações)
CREATE TABLE IF NOT EXISTS journeys (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    version VARCHAR(50) NOT NULL,
    config JSONB NOT NULL,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    -- Índices para performance
    CONSTRAINT unique_journey_name_version UNIQUE (name, version)
);

-- Tabela de sessões de jornada dos usuários
CREATE TABLE IF NOT EXISTS user_journey_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id VARCHAR(255) NOT NULL,
    journey_id UUID NOT NULL REFERENCES journeys(id) ON DELETE CASCADE,
    session_id VARCHAR(255) UNIQUE NOT NULL,
    current_step VARCHAR(255) NOT NULL,
    context JSONB DEFAULT '{}',
    status VARCHAR(50) DEFAULT 'active',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP WITH TIME ZONE NULL
);

-- Tabela de histórico de navegação
CREATE TABLE IF NOT EXISTS journey_navigation_histories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID NOT NULL REFERENCES user_journey_sessions(id) ON DELETE CASCADE,
    from_step VARCHAR(255) NOT NULL,
    to_step VARCHAR(255) NOT NULL,
    action VARCHAR(50) NOT NULL, -- 'next', 'submit', 'continue', etc.
    payload JSONB DEFAULT '{}',
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Índices para performance
CREATE INDEX IF NOT EXISTS idx_user_journey_sessions_user_id ON user_journey_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_user_journey_sessions_session_id ON user_journey_sessions(session_id);
CREATE INDEX IF NOT EXISTS idx_journey_navigation_histories_session_id ON journey_navigation_histories(session_id);

-- Comentários das tabelas
COMMENT ON TABLE journeys IS 'Armazena as configurações JSON das jornadas disponíveis';
COMMENT ON TABLE user_journey_sessions IS 'Sessões ativas dos usuários nas jornadas';
COMMENT ON TABLE journey_navigation_histories IS 'Histórico de navegação dos usuários nas jornadas';

-- Comentários das colunas importantes
COMMENT ON COLUMN journeys.config IS 'Configuração JSON da jornada contendo steps e metadados';
COMMENT ON COLUMN user_journey_sessions.context IS 'Contexto JSON com dados coletados durante a jornada';
COMMENT ON COLUMN journey_navigation_histories.payload IS 'Dados JSON enviados na transição entre steps';