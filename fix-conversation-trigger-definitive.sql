-- SOLUÇÃO DEFINITIVA: Corrigir trigger create_conversation_from_message
-- O erro está no trigger, não na inserção da mensagem!

-- 1. Corrigir função create_conversation_from_message
CREATE OR REPLACE FUNCTION create_conversation_from_message()
RETURNS TRIGGER AS $$
DECLARE
    existing_conversation_id UUID;
    agent_id_for_conversation UUID;
BEGIN
    -- Check if conversation already exists for this contact
    SELECT id INTO existing_conversation_id
    FROM conversations
    WHERE contact_id = NEW.contact_id
    ORDER BY last_activity DESC
    LIMIT 1;
    
    -- If no conversation exists, create one
    IF existing_conversation_id IS NULL THEN
        -- Try to find an active agent for this channel
        SELECT aac.agent_id INTO agent_id_for_conversation
        FROM ai_agent_channels aac
        WHERE aac.channel_type = NEW.channel::text
        AND aac.is_active = true
        AND aac.is_processing = false
        ORDER BY aac.last_activity ASC
        LIMIT 1;
        
        -- ✅ CRÍTICO: Fazer CAST explícito para conversation_status
        INSERT INTO conversations (
            contact_id,
            agent_id,
            status,
            priority,
            last_activity,
            created_by,
            updated_by
        ) VALUES (
            NEW.contact_id,
            agent_id_for_conversation,
            CASE 
                WHEN agent_id_for_conversation IS NOT NULL 
                THEN 'ai_handling'::conversation_status 
                ELSE 'human_handling'::conversation_status 
            END,
            'normal'::priority_level,
            NEW.created_at,
            COALESCE(NEW.created_by, '00000000-0000-0000-0000-000000000000'::UUID),
            COALESCE(NEW.created_by, '00000000-0000-0000-0000-000000000000'::UUID)
        );
    ELSE
        -- Update existing conversation
        UPDATE conversations
        SET 
            last_activity = NEW.created_at,
            updated_at = NOW(),
            updated_by = COALESCE(NEW.created_by, '00000000-0000-0000-0000-000000000000'::UUID)
        WHERE id = existing_conversation_id;
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

COMMENT ON FUNCTION create_conversation_from_message() IS 'Cria ou atualiza conversation quando uma mensagem é inserida. CORRIGIDO: CAST explícito para conversation_status e priority_level.';

-- 2. Verificar se trigger existe e está correto
DO $$
BEGIN
    IF EXISTS (
        SELECT 1 FROM pg_trigger 
        WHERE tgname = 'trigger_create_conversation_from_message'
        AND tgrelid = 'messages'::regclass
    ) THEN
        RAISE NOTICE '✅ Trigger trigger_create_conversation_from_message existe';
    ELSE
        RAISE WARNING '❌ Trigger trigger_create_conversation_from_message NÃO existe!';
    END IF;
END $$;

