-- Migration: 023_disable_rls_organizations.sql
-- Description: Desabilita RLS para tabelas necessárias para permitir criação de agentes IA
-- Date: 2025-01-14

-- Desabilitar RLS para tabelas necessárias para permitir criação de agentes IA
ALTER TABLE users DISABLE ROW LEVEL SECURITY;
ALTER TABLE organizations DISABLE ROW LEVEL SECURITY;
ALTER TABLE ai_agents DISABLE ROW LEVEL SECURITY;
ALTER TABLE ai_agent_trainings DISABLE ROW LEVEL SECURITY;
ALTER TABLE ai_agent_intentions DISABLE ROW LEVEL SECURITY;
ALTER TABLE ai_agent_integrations DISABLE ROW LEVEL SECURITY;
ALTER TABLE ai_agent_channels DISABLE ROW LEVEL SECURITY;
ALTER TABLE ai_agent_mcp_servers DISABLE ROW LEVEL SECURITY;
