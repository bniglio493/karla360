-- ✅ MIGRATION: Limpar dados do módulo Corretor (apenas dados, mantém estrutura)
-- Data: 2025-11-06
-- Objetivo: Permitir testes limpos sem perder estrutura do banco
-- ⚠️ ATENÇÃO: Este script APAGA TODOS OS DADOS do módulo corretor!
-- ⚠️ NÃO apaga: users, organizations, memberships (estrutura do sistema)
-- ⚠️ USO: Execute apenas em ambiente de desenvolvimento/teste!

-- ✅ Verificar se está em ambiente seguro (não produção)
DO $$
BEGIN
  -- Verificar se há dados de produção (exemplo: muitas organizações)
  IF (SELECT COUNT(*) FROM organizations) > 10 THEN
    RAISE EXCEPTION '⚠️ Muitas organizações detectadas. Este script deve ser usado apenas em desenvolvimento!';
  END IF;
END $$;

-- ✅ Desabilitar temporariamente triggers para evitar erros durante limpeza
SET session_replication_role = 'replica';

BEGIN;

-- ✅ 1. Limpar dados dependentes primeiro (ordem correta por foreign keys)
-- Usar DO blocks para verificar existência das tabelas antes de truncar
DO $$
BEGIN
  -- Mensagens (depende de contacts, ai_agents)
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'messages') THEN
    TRUNCATE TABLE messages CASCADE;
  END IF;

  -- Leads (depende de contacts, properties, organizations)
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'leads') THEN
    TRUNCATE TABLE leads CASCADE;
  END IF;

  -- Tasks (depende de contacts, leads, properties)
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'tasks') THEN
    TRUNCATE TABLE tasks CASCADE;
  END IF;

  -- Conversations (depende de contacts, ai_agents)
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'conversations') THEN
    TRUNCATE TABLE conversations CASCADE;
  END IF;

  -- Contact Channels (depende de contacts)
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'contact_channels') THEN
    TRUNCATE TABLE contact_channels CASCADE;
  END IF;

  -- Properties (depende de organizations)
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'properties') THEN
    TRUNCATE TABLE properties CASCADE;
  END IF;

  -- Property Images (depende de properties)
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'property_images') THEN
    TRUNCATE TABLE property_images CASCADE;
  END IF;

  -- Property Views (depende de properties)
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'property_views') THEN
    TRUNCATE TABLE property_views CASCADE;
  END IF;

  -- Showcases (depende de properties)
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'showcases') THEN
    TRUNCATE TABLE showcases CASCADE;
  END IF;

  -- Documents (depende de organizations)
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'documents') THEN
    TRUNCATE TABLE documents CASCADE;
  END IF;

  -- Calendar Events (depende de users, contacts, leads, properties)
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'calendar_events') THEN
    TRUNCATE TABLE calendar_events CASCADE;
  END IF;
END $$;

-- ✅ 2. Limpar contatos (depois de limpar dependências)
-- ⚠️ IMPORTANTE: Contatos são compartilhados, mas vamos limpar apenas os que não têm relação com outras partes
-- Vamos usar DELETE ao invés de TRUNCATE para manter contatos que podem estar vinculados a outras partes do sistema
DELETE FROM contacts 
WHERE id NOT IN (
  -- Manter contatos que estão vinculados a users (via email/phone)
  SELECT DISTINCT c.id 
  FROM contacts c
  INNER JOIN users u ON (
    (c.email IS NOT NULL AND u.email = c.email) OR
    (c.phone IS NOT NULL AND u.phone = c.phone)
  )
);

-- ✅ 3. Limpar AI Agents e Canais (específico do corretor)
DO $$
BEGIN
  -- Primeiro canais (depende de agents)
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'ai_agent_channels') THEN
    DELETE FROM ai_agent_channels;
  END IF;

  -- Depois agents (depende de organizations)
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'ai_agents') THEN
    DELETE FROM ai_agents;
  END IF;
END $$;

-- ✅ 4. Limpar dados de analytics/tracking
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'conversion_events') THEN
    TRUNCATE TABLE conversion_events CASCADE;
  END IF;
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'lead_status_history') THEN
    TRUNCATE TABLE lead_status_history CASCADE;
  END IF;
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'ai_action_logs') THEN
    TRUNCATE TABLE ai_action_logs CASCADE;
  END IF;
END $$;

-- ✅ 5. Limpar dados de gamificação (se existir)
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'user_goals') THEN
    TRUNCATE TABLE user_goals CASCADE;
  END IF;
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'sprint_tasks') THEN
    TRUNCATE TABLE sprint_tasks CASCADE;
  END IF;
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'sprints') THEN
    TRUNCATE TABLE sprints CASCADE;
  END IF;
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'daily_tasks') THEN
    TRUNCATE TABLE daily_tasks CASCADE;
  END IF;
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'ai_recommendations') THEN
    TRUNCATE TABLE ai_recommendations CASCADE;
  END IF;
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'sprint_metrics') THEN
    TRUNCATE TABLE sprint_metrics CASCADE;
  END IF;
END $$;

-- ✅ 6. Limpar dados de planning (se existir)
-- (já coberto acima)

-- ✅ 7. Resetar sequences (para IDs começarem do 1 novamente)
-- Nota: UUIDs não precisam de reset, mas se houver sequences, resetar aqui

-- ✅ 8. Limpar dados de integrações (se específico do corretor)
-- Manter integrações ativas, apenas limpar logs/histórico se necessário

-- ✅ 9. Limpar reminders (se existir)
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'reminders') THEN
    TRUNCATE TABLE reminders CASCADE;
  END IF;
END $$;

-- ✅ 10. Limpar audit_logs relacionados ao corretor (opcional - comentado por segurança)
-- Descomente se quiser limpar logs de auditoria também
-- TRUNCATE TABLE audit_logs CASCADE;

COMMIT;

-- ✅ Reabilitar triggers
SET session_replication_role = 'origin';

-- ✅ Log de confirmação
DO $$
BEGIN
  RAISE NOTICE '✅ Dados do módulo Corretor limpos com sucesso!';
  RAISE NOTICE '📋 Tabelas limpas: messages, leads, tasks, conversations, contacts, properties, ai_agents, etc.';
  RAISE NOTICE '✅ Estrutura do banco mantida intacta';
  RAISE NOTICE '✅ Users, organizations e memberships preservados';
END $$;

