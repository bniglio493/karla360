-- ✅ SCRIPT: Limpar dados do módulo Corretor INCLUINDO USUÁRIOS
-- Data: 2025-11-06
-- Objetivo: Permitir testes limpos sem perder estrutura do banco (inclui limpeza de usuários)
-- ⚠️ ATENÇÃO: Este script APAGA TODOS OS DADOS do módulo corretor + USUÁRIOS!
-- ⚠️ NÃO apaga: organizations (mas limpa dados), estrutura do banco
-- ⚠️ USO: Execute apenas em ambiente de desenvolvimento/teste!
--
-- Como usar:
-- 1. Via npm: npm run db:clear-corretor-with-users
-- 2. Via Supabase Dashboard: SQL Editor → Copiar e colar este script → Executar
-- 3. Via CLI: npx supabase db execute --local -f scripts/clear-corretor-data-with-users.sql
-- 4. Via migration: npx supabase migration up --local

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
-- Agora podemos limpar TODOS os contatos, já que vamos limpar usuários também
TRUNCATE TABLE contacts CASCADE;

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

-- ✅ 6. Limpar reminders (se existir)
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'reminders') THEN
    TRUNCATE TABLE reminders CASCADE;
  END IF;
END $$;

-- ✅ 7. Limpar support system (se existir)
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'support_tickets') THEN
    TRUNCATE TABLE support_tickets CASCADE;
  END IF;
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'chatbot_messages') THEN
    TRUNCATE TABLE chatbot_messages CASCADE;
  END IF;
END $$;

-- ✅ 8. Limpar audit_logs (opcional - descomente se quiser)
-- TRUNCATE TABLE audit_logs CASCADE;

-- ✅ 9. Limpar memberships (depende de users e organizations)
-- Isso vai limpar os vínculos usuário-organização
DELETE FROM memberships;

-- ✅ 10. Atualizar organizations para usar usuário padrão do sistema
-- Como organizations.created_by e updated_by são NOT NULL, precisamos atualizar
-- Vamos criar um UUID padrão para o sistema (ou usar um existente)
DO $$
DECLARE
  system_user_id UUID := '00000000-0000-0000-0000-000000000004';
BEGIN
  -- Atualizar todas as organizações para usar o usuário padrão do sistema
  UPDATE organizations 
  SET 
    created_by = system_user_id,
    updated_by = system_user_id
  WHERE created_by IS NOT NULL OR updated_by IS NOT NULL;
  
  RAISE NOTICE '✅ Organizations atualizadas para usar usuário padrão do sistema';
END $$;

-- ✅ 11. Limpar public.users (tabela customizada)
-- Isso vai limpar os usuários do sistema
DELETE FROM public.users;

-- ✅ 12. Limpar auth.users (tabela do Supabase Auth)
-- ⚠️ ATENÇÃO: Isso vai apagar TODOS os usuários de autenticação!
-- Isso vai fazer logout de todos os usuários
DELETE FROM auth.users;

-- ✅ 13. Limpar user_subscriptions (se existir)
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'user_subscriptions') THEN
    TRUNCATE TABLE user_subscriptions CASCADE;
  END IF;
END $$;

COMMIT;

-- ✅ Reabilitar triggers
SET session_replication_role = 'origin';

-- ✅ Log de confirmação
DO $$
BEGIN
  RAISE NOTICE '✅✅✅ Dados do módulo Corretor + USUÁRIOS limpos com sucesso!';
  RAISE NOTICE '📋 Tabelas limpas: messages, leads, tasks, conversations, contacts, properties, ai_agents, etc.';
  RAISE NOTICE '👥 Usuários limpos: public.users e auth.users';
  RAISE NOTICE '✅ Estrutura do banco mantida intacta';
  RAISE NOTICE '✅ Organizations preservadas (mas sem dados)';
  RAISE NOTICE '';
  RAISE NOTICE '🔄 PRÓXIMOS PASSOS:';
  RAISE NOTICE '1. Crie um novo usuário via /auth/signup';
  RAISE NOTICE '2. O sistema criará automaticamente uma nova organização';
  RAISE NOTICE '3. Você pode começar testes limpos!';
END $$;




