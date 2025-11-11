-- Fix trigger to handle channel type comparison correctly
-- The trigger was comparing channel_type (from ai_agent_channels) with message_channel (from messages)

-- Drop the problematic trigger first
DROP TRIGGER IF EXISTS trigger_create_conversation_from_message ON messages;

-- Recreate the function with proper type handling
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
        -- Convert message_channel to channel_type for comparison
        SELECT aac.agent_id INTO agent_id_for_conversation
        FROM ai_agent_channels aac
        WHERE (
            (NEW.channel = 'WHATSAPP_WEB' AND aac.channel_type = 'WHATSAPP_WEB') OR
            (NEW.channel = 'WHATSAPP' AND aac.channel_type = 'WHATSAPP_META') OR
            (NEW.channel = 'INSTAGRAM' AND aac.channel_type = 'INSTAGRAM') OR
            (NEW.channel = 'MESSENGER' AND aac.channel_type = 'MESSENGER') OR
            (NEW.channel = 'SMS' AND aac.channel_type = 'SMS')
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
            CASE WHEN agent_id_for_conversation IS NOT NULL THEN 'ai_handling'::conversation_status ELSE 'human_handling'::conversation_status END,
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

-- Recreate the trigger
CREATE TRIGGER trigger_create_conversation_from_message
    AFTER INSERT ON messages
    FOR EACH ROW
    EXECUTE FUNCTION create_conversation_from_message();
