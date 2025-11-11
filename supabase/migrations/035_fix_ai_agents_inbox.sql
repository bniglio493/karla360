-- Migration: Fix AI Agents Inbox Integration
-- This migration adds only the missing columns to the messages table

-- Add missing columns to messages table for AI integration
ALTER TABLE messages 
ADD COLUMN IF NOT EXISTS agent_id UUID REFERENCES ai_agents(id),
ADD COLUMN IF NOT EXISTS escalation_reason TEXT,
ADD COLUMN IF NOT EXISTS transfer_timestamp TIMESTAMP WITH TIME ZONE;

-- Create ENUM types for conversation management if they don't exist
DO $$ BEGIN
    CREATE TYPE conversation_status AS ENUM ('ai_handling', 'human_handling', 'closed', 'escalated');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE priority_level AS ENUM ('low', 'normal', 'high', 'urgent');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- Create conversations table for unified conversation management
CREATE TABLE IF NOT EXISTS conversations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    contact_id UUID NOT NULL REFERENCES contacts(id) ON DELETE CASCADE,
    agent_id UUID REFERENCES ai_agents(id) ON DELETE SET NULL,
    status conversation_status DEFAULT 'ai_handling',
    priority priority_level DEFAULT 'normal',
    tags TEXT[] DEFAULT '{}',
    last_activity TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_by UUID NOT NULL,
    updated_by UUID NOT NULL
);

-- Expand ai_agent_channels table with processing capabilities
ALTER TABLE ai_agent_channels 
ADD COLUMN IF NOT EXISTS is_processing BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS last_activity TIMESTAMP WITH TIME ZONE,
ADD COLUMN IF NOT EXISTS processing_stats JSONB DEFAULT '{}';

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_messages_agent_id ON messages(agent_id);
CREATE INDEX IF NOT EXISTS idx_messages_escalation ON messages(escalation_reason) WHERE escalation_reason IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_conversations_contact_id ON conversations(contact_id);
CREATE INDEX IF NOT EXISTS idx_conversations_agent_id ON conversations(agent_id);
CREATE INDEX IF NOT EXISTS idx_conversations_status ON conversations(status);
CREATE INDEX IF NOT EXISTS idx_conversations_priority ON conversations(priority);
CREATE INDEX IF NOT EXISTS idx_conversations_last_activity ON conversations(last_activity);
CREATE INDEX IF NOT EXISTS idx_ai_agent_channels_processing ON ai_agent_channels(is_processing);

-- Create triggers for updated_at
DROP TRIGGER IF EXISTS update_conversations_updated_at ON conversations;
CREATE TRIGGER update_conversations_updated_at 
    BEFORE UPDATE ON conversations 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Create function to automatically create conversations from messages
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
        WHERE aac.channel_type = NEW.channel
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

-- Create trigger to automatically create/update conversations
DROP TRIGGER IF EXISTS trigger_create_conversation_from_message ON messages;
CREATE TRIGGER trigger_create_conversation_from_message
    AFTER INSERT ON messages
    FOR EACH ROW
    EXECUTE FUNCTION create_conversation_from_message();

-- Create function to update conversation status when agent responds
CREATE OR REPLACE FUNCTION update_conversation_on_agent_response()
RETURNS TRIGGER AS $$
BEGIN
    -- If this is an outbound message from an agent
    IF NEW.direction = 'OUTBOUND' AND NEW.agent_id IS NOT NULL THEN
        UPDATE conversations
        SET 
            status = 'ai_handling',
            last_activity = NEW.created_at,
            updated_at = NOW(),
            updated_by = NEW.created_by
        WHERE contact_id = NEW.contact_id;
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for agent responses
DROP TRIGGER IF EXISTS trigger_update_conversation_on_agent_response ON messages;
CREATE TRIGGER trigger_update_conversation_on_agent_response
    AFTER INSERT ON messages
    FOR EACH ROW
    EXECUTE FUNCTION update_conversation_on_agent_response();

-- Create function to handle escalation
CREATE OR REPLACE FUNCTION escalate_conversation_to_human(
    p_conversation_id UUID,
    p_reason TEXT,
    p_updated_by UUID
)
RETURNS VOID AS $$
BEGIN
    UPDATE conversations
    SET 
        status = 'escalated',
        updated_at = NOW(),
        updated_by = p_updated_by
    WHERE id = p_conversation_id;
    
    -- Update the last message with escalation reason
    UPDATE messages
    SET 
        escalation_reason = p_reason,
        transfer_timestamp = NOW()
    WHERE contact_id = (
        SELECT contact_id FROM conversations WHERE id = p_conversation_id
    )
    AND created_at = (
        SELECT MAX(created_at) FROM messages 
        WHERE contact_id = (
            SELECT contact_id FROM conversations WHERE id = p_conversation_id
        )
    );
END;
$$ LANGUAGE plpgsql;

-- Create function to get conversations with agent context
CREATE OR REPLACE FUNCTION get_conversations_with_agent_context(
    p_organization_id UUID DEFAULT NULL,
    p_status conversation_status DEFAULT NULL,
    p_agent_id UUID DEFAULT NULL,
    p_limit INTEGER DEFAULT 50,
    p_offset INTEGER DEFAULT 0
)
RETURNS TABLE (
    conversation_id UUID,
    contact_id UUID,
    contact_name TEXT,
    contact_phone TEXT,
    agent_id UUID,
    agent_name TEXT,
    status conversation_status,
    priority priority_level,
    last_message TEXT,
    last_message_time TIMESTAMP WITH TIME ZONE,
    unread_count BIGINT,
    tags TEXT[]
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        c.id as conversation_id,
        c.contact_id,
        ct.name as contact_name,
        ct.phone as contact_phone,
        c.agent_id,
        aa.name as agent_name,
        c.status,
        c.priority,
        m.content as last_message,
        m.created_at as last_message_time,
        COALESCE(unread.count, 0) as unread_count,
        c.tags
    FROM conversations c
    JOIN contacts ct ON c.contact_id = ct.id
    LEFT JOIN ai_agents aa ON c.agent_id = aa.id
    LEFT JOIN LATERAL (
        SELECT content, created_at
        FROM messages
        WHERE contact_id = c.contact_id
        ORDER BY created_at DESC
        LIMIT 1
    ) m ON true
    LEFT JOIN LATERAL (
        SELECT COUNT(*) as count
        FROM messages
        WHERE contact_id = c.contact_id
        AND direction = 'INBOUND'
        AND status = 'DELIVERED'
    ) unread ON true
    WHERE (p_organization_id IS NULL OR ct.organization_id = p_organization_id)
    AND (p_status IS NULL OR c.status = p_status)
    AND (p_agent_id IS NULL OR c.agent_id = p_agent_id)
    ORDER BY c.last_activity DESC
    LIMIT p_limit
    OFFSET p_offset;
END;
$$ LANGUAGE plpgsql;

-- Enable RLS on new table
ALTER TABLE conversations ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for conversations
DROP POLICY IF EXISTS "Users can view conversations from their organization" ON conversations;
CREATE POLICY "Users can view conversations from their organization" ON conversations
    FOR SELECT USING (
        contact_id IN (
            SELECT id FROM contacts 
            WHERE organization_id = (
                SELECT organization_id FROM users 
                WHERE id = auth.uid()
            )
        )
    );

DROP POLICY IF EXISTS "Users can insert conversations for their organization" ON conversations;
CREATE POLICY "Users can insert conversations for their organization" ON conversations
    FOR INSERT WITH CHECK (
        contact_id IN (
            SELECT id FROM contacts 
            WHERE organization_id = (
                SELECT organization_id FROM users 
                WHERE id = auth.uid()
            )
        )
    );

DROP POLICY IF EXISTS "Users can update conversations from their organization" ON conversations;
CREATE POLICY "Users can update conversations from their organization" ON conversations
    FOR UPDATE USING (
        contact_id IN (
            SELECT id FROM contacts 
            WHERE organization_id = (
                SELECT organization_id FROM users 
                WHERE id = auth.uid()
            )
        )
    );

-- Grant necessary permissions
GRANT ALL ON conversations TO authenticated;
GRANT EXECUTE ON FUNCTION get_conversations_with_agent_context TO authenticated;
GRANT EXECUTE ON FUNCTION escalate_conversation_to_human TO authenticated;

-- Add comments for documentation
COMMENT ON TABLE conversations IS 'Unified conversation management table that tracks conversations between contacts and agents';
COMMENT ON COLUMN conversations.agent_id IS 'AI agent currently handling this conversation, NULL if handled by human';
COMMENT ON COLUMN conversations.status IS 'Current status of the conversation (ai_handling, human_handling, closed, escalated)';
COMMENT ON COLUMN conversations.priority IS 'Priority level of the conversation (low, normal, high, urgent)';
COMMENT ON COLUMN conversations.tags IS 'Array of tags for categorizing conversations';
COMMENT ON COLUMN conversations.last_activity IS 'Timestamp of the last activity in this conversation';

COMMENT ON COLUMN messages.agent_id IS 'AI agent that processed this message';
COMMENT ON COLUMN messages.escalation_reason IS 'Reason for escalation if this message triggered escalation';
COMMENT ON COLUMN messages.transfer_timestamp IS 'Timestamp when this message was transferred between agents/humans';
