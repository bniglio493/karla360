-- ✅ MIGRATION: Fix create_conversation_from_message trigger - Resolve erro de tipo conversation_status
-- Data: 2025-11-06
-- Problema: Erro "column "status" is of type conversation_status but expression is of type text"
-- Solução: Adicionar cast explícito ::conversation_status no CASE statement

-- ✅ Corrigir função create_conversation_from_message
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
        -- ✅ CORREÇÃO: Usar CAST para comparar tipos diferentes de ENUM
        SELECT aac.agent_id INTO agent_id_for_conversation
        FROM ai_agent_channels aac
        WHERE aac.channel_type::text = NEW.channel::text
        AND aac.is_active = true
        AND aac.is_processing = false
        ORDER BY aac.last_activity ASC
        LIMIT 1;
        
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
            -- ✅ CRÍTICO: Adicionar cast explícito ::conversation_status
            (CASE 
                WHEN agent_id_for_conversation IS NOT NULL 
                THEN 'ai_handling'::conversation_status 
                ELSE 'human_handling'::conversation_status 
            END),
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
$$ LANGUAGE plpgsql;

-- ✅ Garantir que o trigger existe
DROP TRIGGER IF EXISTS trigger_create_conversation_from_message ON messages;
CREATE TRIGGER trigger_create_conversation_from_message
    AFTER INSERT ON messages
    FOR EACH ROW
    EXECUTE FUNCTION create_conversation_from_message();

-- ✅ Comentário
COMMENT ON FUNCTION create_conversation_from_message() IS 'Cria ou atualiza conversation quando uma mensagem é inserida. CORRIGIDO: Cast explícito para conversation_status no CASE statement.';

