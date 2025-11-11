-- Create LLM Providers table
-- This table stores LLM API configurations (OpenAI, Anthropic, Google, etc)

CREATE TABLE llm_providers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    
    -- Provider info
    name TEXT NOT NULL,
    provider_type TEXT NOT NULL CHECK (provider_type IN ('openai', 'anthropic', 'google', 'custom')),
    api_key TEXT NOT NULL, -- Encrypted
    base_url TEXT NOT NULL,
    
    -- Models configuration
    models TEXT[] DEFAULT ARRAY[]::TEXT[],
    default_model TEXT,
    
    -- Cost and limits
    cost_per_1k_tokens NUMERIC(10, 6) DEFAULT 0.0,
    max_tokens INTEGER DEFAULT 4000,
    temperature NUMERIC(3, 2) DEFAULT 0.7,
    
    -- Usage tracking
    is_active BOOLEAN DEFAULT true,
    usage_count INTEGER DEFAULT 0,
    total_tokens_used BIGINT DEFAULT 0,
    total_cost_usd NUMERIC(10, 2) DEFAULT 0.0,
    last_used_at TIMESTAMP WITH TIME ZONE,
    
    -- Audit
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_by UUID REFERENCES users(id),
    updated_by UUID REFERENCES users(id),
    
    -- Constraints
    UNIQUE(organization_id, name)
);

-- Indexes
CREATE INDEX idx_llm_providers_org ON llm_providers(organization_id);
CREATE INDEX idx_llm_providers_active ON llm_providers(organization_id, is_active);
CREATE INDEX idx_llm_providers_type ON llm_providers(provider_type);

-- RLS Policies
ALTER TABLE llm_providers ENABLE ROW LEVEL SECURITY;

-- Admins can manage their organization's providers
CREATE POLICY "Users can view their org LLM providers"
    ON llm_providers FOR SELECT
    TO authenticated
    USING (
        organization_id IN (
            SELECT m.organization_id FROM memberships m WHERE m.user_id = auth.uid()
        )
    );

CREATE POLICY "Admins can insert LLM providers"
    ON llm_providers FOR INSERT
    TO authenticated
    WITH CHECK (
        organization_id IN (
            SELECT m.organization_id FROM memberships m
            WHERE m.user_id = auth.uid() AND m.role IN ('ADMIN', 'OWNER')
        )
    );

CREATE POLICY "Admins can update LLM providers"
    ON llm_providers FOR UPDATE
    TO authenticated
    USING (
        organization_id IN (
            SELECT m.organization_id FROM memberships m
            WHERE m.user_id = auth.uid() AND m.role IN ('ADMIN', 'OWNER')
        )
    );

CREATE POLICY "Admins can delete LLM providers"
    ON llm_providers FOR DELETE
    TO authenticated
    USING (
        organization_id IN (
            SELECT m.organization_id FROM memberships m
            WHERE m.user_id = auth.uid() AND m.role IN ('ADMIN', 'OWNER')
        )
    );

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_llm_providers_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER llm_providers_updated_at
    BEFORE UPDATE ON llm_providers
    FOR EACH ROW
    EXECUTE FUNCTION update_llm_providers_updated_at();

-- Comments
COMMENT ON TABLE llm_providers IS 'Stores LLM API configurations for organizations';
COMMENT ON COLUMN llm_providers.api_key IS 'Encrypted API key for the LLM provider';
COMMENT ON COLUMN llm_providers.cost_per_1k_tokens IS 'Average cost per 1000 tokens in USD';
COMMENT ON COLUMN llm_providers.total_cost_usd IS 'Total accumulated cost in USD';

