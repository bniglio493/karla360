-- Create AI Agents table
-- This table stores AI agents that can be configured with different integrations and channels

-- Create custom types for AI agents
CREATE TYPE agent_communication_style AS ENUM ('FORMAL', 'NORMAL', 'DESCONTRAIDA');
CREATE TYPE agent_purpose AS ENUM ('SUPORTE', 'VENDAS', 'USO_PESSOAL');
CREATE TYPE training_type AS ENUM ('TEXT', 'WEBSITE', 'VIDEO', 'DOCUMENT');
CREATE TYPE channel_type AS ENUM ('WHATSAPP_META', 'WHATSAPP_WEB', 'INSTAGRAM', 'MESSENGER', 'TELEGRAM', 'MERCADO_LIVRE', 'WEB_CHAT', 'SMS');
CREATE TYPE integration_type AS ENUM ('ELEVENLABS', 'GOOGLE_CALENDAR', 'PLUG_CHAT', 'E_VENDI', 'CANVA', 'SHOPIFY', 'ZAPIER', 'VAPI', 'NOTION', 'STRIPE');

-- AI Agents table
CREATE TABLE ai_agents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    
    -- Profile information
    name TEXT NOT NULL,
    avatar_url TEXT,
    role TEXT, -- e.g., "Vendedor em Garden Manhattan"
    ai_model TEXT DEFAULT 'GPT-5 Mini',
    
    -- Work information
    purpose agent_purpose DEFAULT 'VENDAS',
    product_name TEXT,
    product_description TEXT,
    official_website TEXT,
    
    -- Behavior configuration
    communication_style agent_communication_style DEFAULT 'NORMAL',
    identity TEXT, -- The agent's identity/persona description
    opening_message TEXT, -- Congruent opening message
    
    -- Settings
    use_emojis BOOLEAN DEFAULT true,
    sign_responses BOOLEAN DEFAULT false,
    restrict_topics BOOLEAN DEFAULT true,
    split_responses BOOLEAN DEFAULT true,
    allow_reminders BOOLEAN DEFAULT true,
    smart_training_search BOOLEAN DEFAULT true,
    timezone TEXT DEFAULT 'America/Sao_Paulo',
    response_time INTEGER DEFAULT 5, -- in seconds
    interaction_limit INTEGER, -- NULL means no limit
    
    -- Status
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_by UUID NOT NULL,
    updated_by UUID NOT NULL
);

-- AI Agent Trainings table
CREATE TABLE ai_agent_trainings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    agent_id UUID NOT NULL REFERENCES ai_agents(id) ON DELETE CASCADE,
    type training_type NOT NULL,
    title TEXT NOT NULL,
    content TEXT, -- For TEXT type
    url TEXT, -- For WEBSITE/VIDEO type
    file_url TEXT, -- For DOCUMENT type
    metadata JSONB, -- Additional metadata like file size, duration, etc.
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_by UUID NOT NULL
);

-- AI Agent Intentions table
CREATE TABLE ai_agent_intentions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    agent_id UUID NOT NULL REFERENCES ai_agents(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    description TEXT,
    trigger_keywords TEXT[], -- Keywords that trigger this intention
    action_config JSONB, -- Configuration for the action to be executed
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_by UUID NOT NULL
);

-- AI Agent Integrations table
CREATE TABLE ai_agent_integrations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    agent_id UUID NOT NULL REFERENCES ai_agents(id) ON DELETE CASCADE,
    integration_type integration_type NOT NULL,
    is_active BOOLEAN DEFAULT false,
    config JSONB, -- Integration-specific configuration
    credentials JSONB, -- Encrypted credentials
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_by UUID NOT NULL,
    UNIQUE(agent_id, integration_type)
);

-- AI Agent Channels table
CREATE TABLE ai_agent_channels (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    agent_id UUID NOT NULL REFERENCES ai_agents(id) ON DELETE CASCADE,
    channel_type channel_type NOT NULL,
    is_active BOOLEAN DEFAULT false,
    config JSONB, -- Channel-specific configuration (phone number, API keys, etc.)
    credentials JSONB, -- Encrypted credentials
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_by UUID NOT NULL,
    UNIQUE(agent_id, channel_type)
);

-- AI Agent MCP Servers table
CREATE TABLE ai_agent_mcp_servers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    agent_id UUID NOT NULL REFERENCES ai_agents(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    description TEXT,
    server_url TEXT NOT NULL,
    api_key TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_by UUID NOT NULL
);

-- Create indexes for performance
CREATE INDEX idx_ai_agents_org_id ON ai_agents(organization_id);
CREATE INDEX idx_ai_agents_user_id ON ai_agents(user_id);
CREATE INDEX idx_ai_agents_is_active ON ai_agents(is_active);
CREATE INDEX idx_ai_agent_trainings_agent_id ON ai_agent_trainings(agent_id);
CREATE INDEX idx_ai_agent_intentions_agent_id ON ai_agent_intentions(agent_id);
CREATE INDEX idx_ai_agent_integrations_agent_id ON ai_agent_integrations(agent_id);
CREATE INDEX idx_ai_agent_channels_agent_id ON ai_agent_channels(agent_id);
CREATE INDEX idx_ai_agent_mcp_servers_agent_id ON ai_agent_mcp_servers(agent_id);

-- Create triggers for updated_at
CREATE TRIGGER update_ai_agents_updated_at BEFORE UPDATE ON ai_agents FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_ai_agent_trainings_updated_at BEFORE UPDATE ON ai_agent_trainings FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_ai_agent_intentions_updated_at BEFORE UPDATE ON ai_agent_intentions FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_ai_agent_integrations_updated_at BEFORE UPDATE ON ai_agent_integrations FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_ai_agent_channels_updated_at BEFORE UPDATE ON ai_agent_channels FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_ai_agent_mcp_servers_updated_at BEFORE UPDATE ON ai_agent_mcp_servers FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

