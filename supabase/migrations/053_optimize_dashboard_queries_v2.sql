-- Migração: Otimização de Queries para Dashboards (V2 - Corrigida)
-- Data: 2025-01-29
-- Objetivo: Adicionar índices para melhorar performance (views materializadas desabilitadas por enquanto)

-- 1. Índices para tabela 'leads' (melhorar queries de dashboard)
CREATE INDEX IF NOT EXISTS idx_leads_organization_status 
  ON leads(organization_id, status);

CREATE INDEX IF NOT EXISTS idx_leads_organization_created 
  ON leads(organization_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_leads_organization_stage 
  ON leads(organization_id, pipeline_stage);

CREATE INDEX IF NOT EXISTS idx_leads_contact_org 
  ON leads(contact_id, organization_id);

-- 2. Índices para tabela 'messages' (melhorar queries de inbox)
CREATE INDEX IF NOT EXISTS idx_messages_channel_direction 
  ON messages(channel, direction);

CREATE INDEX IF NOT EXISTS idx_messages_organization_created 
  ON messages(organization_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_messages_contact_org 
  ON messages(contact_id, organization_id);

CREATE INDEX IF NOT EXISTS idx_messages_status_org 
  ON messages(status, organization_id);

-- 3. Índices para tabela 'conversations' (melhorar queries de inbox)
-- Verificar se a coluna existe antes de criar índice
DO $$ 
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'conversations' AND column_name = 'unread_count'
  ) THEN
    CREATE INDEX IF NOT EXISTS idx_conversations_organization_unread 
      ON conversations(organization_id, unread_count) 
      WHERE unread_count > 0;
  END IF;
END $$;

-- Índice removido: coluna assigned_user_id não existe na tabela conversations
-- A tabela conversations usa agent_id em vez de assigned_user_id
-- CREATE INDEX IF NOT EXISTS idx_conversations_assigned_user 
--   ON conversations(assigned_user_id, organization_id);

CREATE INDEX IF NOT EXISTS idx_conversations_organization_updated 
  ON conversations(organization_id, updated_at DESC);

-- 4. Índices para tabela 'properties' (melhorar queries de propriedades)
CREATE INDEX IF NOT EXISTS idx_properties_organization_status 
  ON properties(organization_id, status);

CREATE INDEX IF NOT EXISTS idx_properties_organization_created 
  ON properties(organization_id, created_at DESC);

-- 5. Índice para busca de score em leads (qualificação)
CREATE INDEX IF NOT EXISTS idx_leads_organization_score 
  ON leads(organization_id, score) 
  WHERE score IS NOT NULL;

-- 6. Índices compostos para queries comuns
CREATE INDEX IF NOT EXISTS idx_leads_org_status_stage 
  ON leads(organization_id, status, pipeline_stage);

CREATE INDEX IF NOT EXISTS idx_messages_org_channel_status 
  ON messages(organization_id, channel, status);

-- Nota: Views materializadas desabilitadas por enquanto devido a diferenças no schema
-- Serão adicionadas em migration futura após alinhamento do schema

