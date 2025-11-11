-- ✅ MIGRATION: Limpar dados do módulo Corretor INCLUINDO USUÁRIOS
-- Data: 2025-11-06
-- Objetivo: Permitir testes limpos sem perder estrutura do banco (inclui limpeza de usuários)
-- ⚠️ ATENÇÃO: Este script APAGA TODOS OS DADOS do módulo corretor + USUÁRIOS!
-- ⚠️ NÃO apaga: organizations (mas limpa dados), estrutura do banco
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
-- Agora podemos limpar TODOS os contatos, já que vamos limpar usuários também
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'contacts') THEN
    TRUNCATE TABLE contacts CASCADE;
  END IF;
END $$;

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
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'memberships') THEN
    DELETE FROM memberships;
  END IF;
END $$;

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
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'users') THEN
    DELETE FROM public.users;
  END IF;
END $$;

-- ✅ 12. Limpar auth.users (tabela do Supabase Auth)
-- ⚠️ ATENÇÃO: Isso vai apagar TODOS os usuários de autenticação!
-- Isso vai fazer logout de todos os usuários
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'auth' AND table_name = 'users') THEN
    DELETE FROM auth.users;
  END IF;
END $$;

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

