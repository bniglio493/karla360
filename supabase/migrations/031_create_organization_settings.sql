-- Create Organization Settings table
-- This table stores general configuration for each organization

CREATE TABLE organization_settings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    
    -- AI Configuration
    default_llm_provider_id UUID REFERENCES llm_providers(id),
    ai_features_enabled BOOLEAN DEFAULT true,
    ai_auto_qualify_leads BOOLEAN DEFAULT false,
    ai_auto_respond BOOLEAN DEFAULT false,
    ai_daily_limit_usd NUMERIC(10, 2) DEFAULT 10.0,
    ai_monthly_limit_usd NUMERIC(10, 2) DEFAULT 200.0,
    
    -- General Settings
    timezone TEXT DEFAULT 'America/Sao_Paulo',
    language TEXT DEFAULT 'pt-BR',
    currency TEXT DEFAULT 'BRL',
    date_format TEXT DEFAULT 'DD/MM/YYYY',
    
    -- Business hours
    business_hours JSONB DEFAULT '{
        "monday": {"enabled": true, "start": "09:00", "end": "18:00"},
        "tuesday": {"enabled": true, "start": "09:00", "end": "18:00"},
        "wednesday": {"enabled": true, "start": "09:00", "end": "18:00"},
        "thursday": {"enabled": true, "start": "09:00", "end": "18:00"},
        "friday": {"enabled": true, "start": "09:00", "end": "18:00"},
        "saturday": {"enabled": false, "start": "09:00", "end": "13:00"},
        "sunday": {"enabled": false, "start": "09:00", "end": "13:00"}
    }'::jsonb,
    
    -- Features enabled
    features JSONB DEFAULT '{
        "whatsapp_integration": true,
        "email_integration": true,
        "ai_agents": true,
        "lead_scoring": true,
        "pipeline_management": true,
        "analytics": true
    }'::jsonb,
    
    -- Notifications
    notifications JSONB DEFAULT '{
        "email": true,
        "push": true,
        "sms": false,
        "whatsapp": true
    }'::jsonb,
    
    -- Custom settings (flexible JSON field)
    custom_settings JSONB DEFAULT '{}'::jsonb,
    
    -- Audit
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_by UUID REFERENCES users(id),
    updated_by UUID REFERENCES users(id),
    
    -- Ensure one settings record per organization
    UNIQUE(organization_id)
);

-- Indexes
CREATE INDEX idx_org_settings_org ON organization_settings(organization_id);
CREATE INDEX idx_org_settings_llm ON organization_settings(default_llm_provider_id);

-- RLS Policies
ALTER TABLE organization_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their org settings"
    ON organization_settings FOR SELECT
    TO authenticated
    USING (
        organization_id IN (
            SELECT m.organization_id FROM memberships m WHERE m.user_id = auth.uid()
        )
    );

CREATE POLICY "Admins can insert org settings"
    ON organization_settings FOR INSERT
    TO authenticated
    WITH CHECK (
        organization_id IN (
            SELECT m.organization_id FROM memberships m
            WHERE m.user_id = auth.uid() AND m.role IN ('ADMIN', 'OWNER')
        )
    );

CREATE POLICY "Admins can update org settings"
    ON organization_settings FOR UPDATE
    TO authenticated
    USING (
        organization_id IN (
            SELECT m.organization_id FROM memberships m
            WHERE m.user_id = auth.uid() AND m.role IN ('ADMIN', 'OWNER')
        )
    );

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_organization_settings_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER organization_settings_updated_at
    BEFORE UPDATE ON organization_settings
    FOR EACH ROW
    EXECUTE FUNCTION update_organization_settings_updated_at();

-- Function to create default settings for new organizations
CREATE OR REPLACE FUNCTION create_default_organization_settings()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO organization_settings (organization_id, created_by)
    VALUES (NEW.id, NEW.created_by)
    ON CONFLICT (organization_id) DO NOTHING;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER create_org_settings_on_org_creation
    AFTER INSERT ON organizations
    FOR EACH ROW
    EXECUTE FUNCTION create_default_organization_settings();

-- Comments
COMMENT ON TABLE organization_settings IS 'General configuration and settings for each organization';
COMMENT ON COLUMN organization_settings.default_llm_provider_id IS 'Default LLM provider for AI features';
COMMENT ON COLUMN organization_settings.business_hours IS 'Business hours configuration for each day of the week';
COMMENT ON COLUMN organization_settings.custom_settings IS 'Flexible JSON field for custom organization-specific settings';

