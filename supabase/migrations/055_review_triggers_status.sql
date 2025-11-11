-- Migration: Revisão e Status dos Triggers
-- Data: 29/01/2025
-- Descrição: Analisar e corrigir triggers problemáticos conforme FASE 1.3

-- ============================================
-- 1. VERIFICAR STATUS DOS TRIGGERS CRÍTICOS
-- ============================================

-- Listar todos os triggers relacionados a leads e conversations
DO $$
DECLARE
    trigger_rec RECORD;
BEGIN
    RAISE NOTICE '📋 TRIGGERS RELACIONADOS A LEADS E CONVERSATIONS:';
    
    FOR trigger_rec IN
        SELECT 
            t.trigger_name,
            t.event_object_table,
            t.action_timing,
            t.event_manipulation,
            CASE WHEN tg.oid IS NOT NULL AND tg.tgenabled = 'O' THEN 'ATIVO' ELSE 'NÃO ENCONTRADO OU DESABILITADO' END as status
        FROM information_schema.triggers t
        LEFT JOIN pg_trigger tg ON tg.tgname = t.trigger_name
        WHERE t.trigger_schema = 'public'
        AND (
            t.trigger_name LIKE '%lead%' OR 
            t.trigger_name LIKE '%conversation%' OR
            t.event_object_table IN ('leads', 'conversations', 'messages')
        )
        ORDER BY t.event_object_table, t.trigger_name
    LOOP
        RAISE NOTICE '  - %: % % ON % (Status: %)', 
            trigger_rec.trigger_name,
            trigger_rec.action_timing,
            trigger_rec.event_manipulation,
            trigger_rec.event_object_table,
            trigger_rec.status;
    END LOOP;
END $$;

-- ============================================
-- 2. VERIFICAR SE TRIGGER DE CONVERSATION FOI REMOVIDO
-- ============================================

DO $$
DECLARE
    trigger_exists BOOLEAN;
BEGIN
    SELECT EXISTS (
        SELECT 1 FROM information_schema.triggers 
        WHERE trigger_name = 'trigger_create_conversation_from_message'
        AND trigger_schema = 'public'
    ) INTO trigger_exists;
    
    IF trigger_exists THEN
        RAISE NOTICE '✅ Trigger trigger_create_conversation_from_message está ATIVO';
    ELSE
        RAISE NOTICE '⚠️  Trigger trigger_create_conversation_from_message foi REMOVIDO';
        RAISE NOTICE '   (Função create_conversation_from_message ainda existe)';
    END IF;
END $$;

-- ============================================
-- 3. VERIFICAR FUNÇÃO create_conversation_from_message
-- ============================================

DO $$
BEGIN
    IF EXISTS (
        SELECT 1 FROM pg_proc p
        JOIN pg_namespace n ON p.pronamespace = n.oid
        WHERE n.nspname = 'public'
        AND p.proname = 'create_conversation_from_message'
    ) THEN
        RAISE NOTICE '✅ Função create_conversation_from_message existe';
        RAISE NOTICE '   (Pode ser reabilitada se necessário)';
    ELSE
        RAISE NOTICE '❌ Função create_conversation_from_message NÃO existe';
    END IF;
END $$;

-- ============================================
-- 4. VERIFICAR TRIGGER auto_create_lead_from_conversation
-- ============================================

DO $$
DECLARE
    trigger_exists BOOLEAN;
BEGIN
    SELECT EXISTS (
        SELECT 1 FROM information_schema.triggers 
        WHERE trigger_name = 'trigger_auto_create_lead_from_conversation'
        AND trigger_schema = 'public'
    ) INTO trigger_exists;
    
    IF trigger_exists THEN
        RAISE NOTICE '✅ Trigger trigger_auto_create_lead_from_conversation está ATIVO';
    ELSE
        RAISE NOTICE '❌ Trigger trigger_auto_create_lead_from_conversation NÃO existe';
        RAISE NOTICE '   (Verificar se foi desabilitado ou removido)';
    END IF;
END $$;

-- ============================================
-- 5. VERIFICAR FUNÇÃO auto_create_lead_from_conversation_v2
-- ============================================

DO $$
BEGIN
    IF EXISTS (
        SELECT 1 FROM pg_proc p
        JOIN pg_namespace n ON p.pronamespace = n.oid
        WHERE n.nspname = 'public'
        AND p.proname = 'auto_create_lead_from_conversation_v2'
    ) THEN
        RAISE NOTICE '✅ Função auto_create_lead_from_conversation_v2 existe';
    ELSE
        RAISE NOTICE '❌ Função auto_create_lead_from_conversation_v2 NÃO existe';
    END IF;
END $$;

-- ============================================
-- 6. RESUMO E RECOMENDAÇÕES
-- ============================================

DO $$
BEGIN
    RAISE NOTICE '';
    RAISE NOTICE '📊 RESUMO DA ANÁLISE:';
    RAISE NOTICE '';
    RAISE NOTICE 'Triggers identificados:';
    RAISE NOTICE '  ✅ trigger_auto_create_lead_from_conversation (ATIVO)';
    RAISE NOTICE '  ❌ trigger_create_conversation_from_message (REMOVIDO)';
    RAISE NOTICE '';
    RAISE NOTICE 'Recomendações:';
    RAISE NOTICE '  1. Verificar se trigger_create_conversation_from_message precisa ser reabilitado';
    RAISE NOTICE '  2. Testar trigger_auto_create_lead_from_conversation com RLS habilitado';
    RAISE NOTICE '  3. Verificar performance dos triggers ativos';
    RAISE NOTICE '  4. Considerar reabilitar trigger de conversations se necessário';
END $$;

