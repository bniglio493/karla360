-- ============================================
-- CORRIGIR TRIGGER DE CONVERSATION QUE ESTÁ QUEBRADO
-- Data: 03/11/2025
-- Problema: Erro "operator does not exist: channel_type = message_channel"
-- Solução: Corrigir comparação de tipos na função create_conversation_from_message
-- ============================================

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
        -- ✅ CORREÇÃO: Comparar usando texto convertido para evitar erro de tipo
        SELECT aac.agent_id INTO agent_id_for_conversation
        FROM ai_agent_channels aac
        WHERE (
            -- Converter ambos para texto para comparação
            (NEW.channel::text = 'WHATSAPP' AND aac.channel_type::text = 'WHATSAPP_META') OR
            (NEW.channel::text = 'WHATSAPP_WEB' AND aac.channel_type::text = 'WHATSAPP_WEB') OR
            (NEW.channel::text = 'INSTAGRAM' AND aac.channel_type::text = 'INSTAGRAM') OR
            (NEW.channel::text = 'MESSENGER' AND aac.channel_type::text = 'MESSENGER') OR
            (NEW.channel::text = 'EMAIL' AND aac.channel_type::text = 'EMAIL') OR
            (NEW.channel::text = 'SMS' AND aac.channel_type::text = 'SMS')
        )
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
            CASE WHEN agent_id_for_conversation IS NOT NULL THEN 'ai_handling' ELSE 'human_handling' END,
            'normal',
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

-- ✅ Comentário
COMMENT ON FUNCTION create_conversation_from_message() IS 'Cria ou atualiza conversation quando uma mensagem é inserida. CORRIGIDO: Comparação de tipos channel_type vs message_channel';


