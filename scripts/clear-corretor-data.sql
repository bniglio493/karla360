-- ✅ SCRIPT: Limpar dados do módulo Corretor (apenas dados, mantém estrutura)
-- Data: 2025-11-06
-- Objetivo: Permitir testes limpos sem perder estrutura do banco
-- ⚠️ ATENÇÃO: Este script APAGA TODOS OS DADOS do módulo corretor!
-- ⚠️ NÃO apaga: users, organizations, memberships (estrutura do sistema)
--
-- Como usar:
-- 1. Via Supabase Dashboard: SQL Editor → Copiar e colar este script → Executar
-- 2. Via CLI: npx supabase db execute --local -f scripts/clear-corretor-data.sql
-- 3. Via migration: já está em supabase/migrations/20251106180000_clear_corretor_data.sql

-- ✅ Desabilitar temporariamente triggers para evitar erros durante limpeza
SET session_replication_role = 'replica';

BEGIN;

-- ✅ 1. Limpar dados dependentes primeiro (ordem correta por foreign keys)
-- Mensagens (depende de contacts, ai_agents)
TRUNCATE TABLE messages CASCADE;

-- Leads (depende de contacts, properties, organizations)
TRUNCATE TABLE leads CASCADE;

-- Tasks (depende de contacts, leads, properties)
TRUNCATE TABLE tasks CASCADE;

-- Conversations (depende de contacts, ai_agents)
TRUNCATE TABLE conversations CASCADE;

-- Contact Channels (depende de contacts)
TRUNCATE TABLE contact_channels CASCADE;

-- Properties (depende de organizations)
TRUNCATE TABLE properties CASCADE;

-- Property Images (depende de properties)
TRUNCATE TABLE property_images CASCADE;

-- Property Views (depende de properties)
TRUNCATE TABLE property_views CASCADE;

-- Showcases (depende de properties)
TRUNCATE TABLE showcases CASCADE;

-- Documents (depende de organizations)
TRUNCATE TABLE documents CASCADE;

-- Calendar Events (depende de users, contacts, leads, properties)
TRUNCATE TABLE calendar_events CASCADE;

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
-- Primeiro canais (depende de agents)
DELETE FROM ai_agent_channels;

-- Depois agents (depende de organizations)
DELETE FROM ai_agents;

-- ✅ 4. Limpar dados de analytics/tracking
TRUNCATE TABLE conversion_events CASCADE;
TRUNCATE TABLE lead_status_history CASCADE;
TRUNCATE TABLE ai_action_logs CASCADE;

-- ✅ 5. Limpar dados de gamificação (se existir)
TRUNCATE TABLE user_goals CASCADE;
TRUNCATE TABLE sprint_tasks CASCADE;
TRUNCATE TABLE sprints CASCADE;
TRUNCATE TABLE daily_tasks CASCADE;
TRUNCATE TABLE ai_recommendations CASCADE;
TRUNCATE TABLE sprint_metrics CASCADE;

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

