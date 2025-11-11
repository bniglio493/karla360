-- =====================================================
-- Migration: Add AI Agent System Prompt and Auto Features
-- Description: Adiciona campos para prompt do sistema e funcionalidades automáticas
-- Created: 2025-10-21
-- =====================================================

-- Add new columns to ai_agents table
ALTER TABLE ai_agents
  ADD COLUMN IF NOT EXISTS system_prompt TEXT,
  ADD COLUMN IF NOT EXISTS auto_respond BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS auto_qualify BOOLEAN DEFAULT true;

-- Add comments for documentation
COMMENT ON COLUMN ai_agents.system_prompt IS 
  'Prompt do sistema que define o comportamento completo da IA. Este é o prompt principal usado para gerar respostas.';

COMMENT ON COLUMN ai_agents.auto_respond IS 
  'Se true, a IA responde automaticamente às mensagens recebidas. Se false, apenas qualifica mas não responde.';

COMMENT ON COLUMN ai_agents.auto_qualify IS 
  'Se true, a IA qualifica leads automaticamente ao receber mensagens, atualizando sentiment, intent, score, etc.';

-- Create index for performance on auto features
CREATE INDEX IF NOT EXISTS idx_ai_agents_auto_features 
  ON ai_agents(auto_respond, auto_qualify) 
  WHERE is_active = true;

-- Log the migration
DO $$
BEGIN
  RAISE NOTICE '✅ Migration 045 completed: AI Agent Prompts and Auto Features added';
END $$;

