-- Migration: 003_subscription_types_system.sql
-- Description: Implementa sistema de 3 tipos de assinatura (BROKER, IMOBILIARIA, CORRETOR)
-- Date: 2025-01-12

-- Create new custom types for subscription system
CREATE TYPE subscription_type AS ENUM ('BROKER', 'IMOBILIARIA', 'CORRETOR');
CREATE TYPE subscription_status AS ENUM ('ACTIVE', 'INACTIVE', 'SUSPENDED', 'CANCELLED', 'TRIAL');
CREATE TYPE organization_type AS ENUM ('BROKER_ORG', 'IMOBILIARIA_ORG', 'CORRETOR_ORG');

-- Update user_role enum to include new roles
ALTER TYPE user_role ADD VALUE 'BROKER';
ALTER TYPE user_role ADD VALUE 'IMOBILIARIA_OWNER';
ALTER TYPE user_role ADD VALUE 'LEADERSHIP_GROUP';

-- Create subscription_types table
CREATE TABLE subscription_types (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    type subscription_type NOT NULL UNIQUE,
    name TEXT NOT NULL,
    description TEXT,
    features JSONB NOT NULL DEFAULT '{}',
    limits JSONB NOT NULL DEFAULT '{}',
    pricing JSONB NOT NULL DEFAULT '{}',
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create broker_organizations table (imobiliárias do broker)
CREATE TABLE broker_organizations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    broker_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    subscription_type_id UUID NOT NULL REFERENCES subscription_types(id),
    subscription_status subscription_status DEFAULT 'TRIAL',
    subscription_limits JSONB NOT NULL DEFAULT '{}',
    subscription_features JSONB NOT NULL DEFAULT '{}',
    billing_email TEXT,
    billing_phone TEXT,
    billing_address JSONB,
    trial_ends_at TIMESTAMP WITH TIME ZONE,
    subscription_ends_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_by UUID NOT NULL,
    updated_by UUID NOT NULL,
    is_active BOOLEAN DEFAULT true,
    UNIQUE(broker_id, organization_id)
);

-- Create leadership_groups table (grupos dentro da imobiliária)
CREATE TABLE leadership_groups (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    description TEXT,
    leader_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    color TEXT DEFAULT '#3B82F6',
    icon TEXT DEFAULT 'users',
    max_members INTEGER DEFAULT 50,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_by UUID NOT NULL,
    updated_by UUID NOT NULL
);

-- Create user_subscriptions table (vinculação usuário + tipo + organização)
CREATE TABLE user_subscriptions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    subscription_type_id UUID NOT NULL REFERENCES subscription_types(id),
    organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    broker_organization_id UUID REFERENCES broker_organizations(id) ON DELETE CASCADE,
    leadership_group_id UUID REFERENCES leadership_groups(id) ON DELETE CASCADE,
    subscription_status subscription_status DEFAULT 'TRIAL',
    role user_role NOT NULL,
    permissions JSONB NOT NULL DEFAULT '{}',
    subscription_limits JSONB NOT NULL DEFAULT '{}',
    subscription_features JSONB NOT NULL DEFAULT '{}',
    trial_ends_at TIMESTAMP WITH TIME ZONE,
    subscription_ends_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_by UUID NOT NULL,
    updated_by UUID NOT NULL,
    is_active BOOLEAN DEFAULT true,
    UNIQUE(user_id, organization_id, leadership_group_id)
);

-- Create subscription_limits table (limites por tipo de assinatura)
CREATE TABLE subscription_limits (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    subscription_type_id UUID NOT NULL REFERENCES subscription_types(id) ON DELETE CASCADE,
    limit_name TEXT NOT NULL,
    limit_value INTEGER,
    limit_type TEXT NOT NULL, -- 'COUNT', 'STORAGE', 'TIME', 'BANDWIDTH'
    is_unlimited BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(subscription_type_id, limit_name)
);

-- Update organizations table to include organization_type
ALTER TABLE organizations ADD COLUMN organization_type organization_type DEFAULT 'CORRETOR_ORG';
ALTER TABLE organizations ADD COLUMN parent_organization_id UUID REFERENCES organizations(id) ON DELETE SET NULL;
ALTER TABLE organizations ADD COLUMN subscription_type_id UUID REFERENCES subscription_types(id);
ALTER TABLE organizations ADD COLUMN subscription_status subscription_status DEFAULT 'TRIAL';

-- Update users table to include subscription info
ALTER TABLE users ADD COLUMN subscription_type_id UUID REFERENCES subscription_types(id);
ALTER TABLE users ADD COLUMN subscription_status subscription_status DEFAULT 'TRIAL';
ALTER TABLE users ADD COLUMN primary_organization_id UUID REFERENCES organizations(id);

-- Create indexes for performance
CREATE INDEX idx_subscription_types_type ON subscription_types(type);
CREATE INDEX idx_broker_organizations_broker_id ON broker_organizations(broker_id);
CREATE INDEX idx_broker_organizations_org_id ON broker_organizations(organization_id);
CREATE INDEX idx_broker_organizations_status ON broker_organizations(subscription_status);
CREATE INDEX idx_leadership_groups_org_id ON leadership_groups(organization_id);
CREATE INDEX idx_leadership_groups_leader_id ON leadership_groups(leader_id);
CREATE INDEX idx_user_subscriptions_user_id ON user_subscriptions(user_id);
CREATE INDEX idx_user_subscriptions_org_id ON user_subscriptions(organization_id);
CREATE INDEX idx_user_subscriptions_broker_org_id ON user_subscriptions(broker_organization_id);
CREATE INDEX idx_user_subscriptions_leadership_group_id ON user_subscriptions(leadership_group_id);
CREATE INDEX idx_user_subscriptions_status ON user_subscriptions(subscription_status);
CREATE INDEX idx_subscription_limits_type_id ON subscription_limits(subscription_type_id);
CREATE INDEX idx_organizations_type ON organizations(organization_type);
CREATE INDEX idx_organizations_parent_id ON organizations(parent_organization_id);
CREATE INDEX idx_organizations_subscription_type ON organizations(subscription_type_id);
CREATE INDEX idx_users_subscription_type ON users(subscription_type_id);
CREATE INDEX idx_users_primary_org ON users(primary_organization_id);

-- Create triggers for updated_at
CREATE TRIGGER update_subscription_types_updated_at BEFORE UPDATE ON subscription_types FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_broker_organizations_updated_at BEFORE UPDATE ON broker_organizations FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_leadership_groups_updated_at BEFORE UPDATE ON leadership_groups FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_user_subscriptions_updated_at BEFORE UPDATE ON user_subscriptions FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_subscription_limits_updated_at BEFORE UPDATE ON subscription_limits FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Insert default subscription types
INSERT INTO subscription_types (type, name, description, features, limits, pricing) VALUES
('CORRETOR', 'Corretor Independente', 'Plano para corretores individuais', 
 '{"crm": true, "leads": true, "properties": true, "calendar": true, "basic_analytics": true, "whatsapp": true}',
 '{"users": 1, "properties": 100, "leads": 500, "messages": 1000}',
 '{"monthly": 97, "yearly": 970, "currency": "BRL"}'),

('IMOBILIARIA', 'Imobiliária Independente', 'Plano para imobiliárias com grupos de liderança',
 '{"crm": true, "leads": true, "properties": true, "calendar": true, "analytics": true, "whatsapp": true, "instagram": true, "email": true, "leadership_groups": true, "user_management": true}',
 '{"users": 25, "properties": 1000, "leads": 5000, "messages": 10000, "leadership_groups": 10}',
 '{"monthly": 297, "yearly": 2970, "currency": "BRL"}'),

('BROKER', 'Broker Premium', 'Plano para brokers que gerenciam múltiplas imobiliárias',
 '{"crm": true, "leads": true, "properties": true, "calendar": true, "analytics": true, "whatsapp": true, "instagram": true, "email": true, "broker_management": true, "multi_organization": true, "consolidated_reports": true, "user_management": true}',
 '{"users": 1000, "properties": 10000, "leads": 50000, "messages": 100000, "organizations": 50}',
 '{"monthly": 997, "yearly": 9970, "currency": "BRL"}');

-- Insert default subscription limits
INSERT INTO subscription_limits (subscription_type_id, limit_name, limit_value, limit_type) VALUES
-- Corretor limits
((SELECT id FROM subscription_types WHERE type = 'CORRETOR'), 'users', 1, 'COUNT'),
((SELECT id FROM subscription_types WHERE type = 'CORRETOR'), 'properties', 100, 'COUNT'),
((SELECT id FROM subscription_types WHERE type = 'CORRETOR'), 'leads', 500, 'COUNT'),
((SELECT id FROM subscription_types WHERE type = 'CORRETOR'), 'messages_per_month', 1000, 'COUNT'),
((SELECT id FROM subscription_types WHERE type = 'CORRETOR'), 'storage_gb', 5, 'STORAGE'),

-- Imobiliária limits
((SELECT id FROM subscription_types WHERE type = 'IMOBILIARIA'), 'users', 25, 'COUNT'),
((SELECT id FROM subscription_types WHERE type = 'IMOBILIARIA'), 'properties', 1000, 'COUNT'),
((SELECT id FROM subscription_types WHERE type = 'IMOBILIARIA'), 'leads', 5000, 'COUNT'),
((SELECT id FROM subscription_types WHERE type = 'IMOBILIARIA'), 'messages_per_month', 10000, 'COUNT'),
((SELECT id FROM subscription_types WHERE type = 'IMOBILIARIA'), 'leadership_groups', 10, 'COUNT'),
((SELECT id FROM subscription_types WHERE type = 'IMOBILIARIA'), 'storage_gb', 50, 'STORAGE'),

-- Broker limits
((SELECT id FROM subscription_types WHERE type = 'BROKER'), 'users', 1000, 'COUNT'),
((SELECT id FROM subscription_types WHERE type = 'BROKER'), 'properties', 10000, 'COUNT'),
((SELECT id FROM subscription_types WHERE type = 'BROKER'), 'leads', 50000, 'COUNT'),
((SELECT id FROM subscription_types WHERE type = 'BROKER'), 'messages_per_month', 100000, 'COUNT'),
((SELECT id FROM subscription_types WHERE type = 'BROKER'), 'organizations', 50, 'COUNT'),
((SELECT id FROM subscription_types WHERE type = 'BROKER'), 'storage_gb', 500, 'STORAGE');

-- Create function to get user's subscription info
CREATE OR REPLACE FUNCTION get_user_subscription_info(user_id UUID)
RETURNS TABLE(
    subscription_type subscription_type,
    organization_id UUID,
    broker_organization_id UUID,
    leadership_group_id UUID,
    role user_role,
    permissions JSONB,
    limits JSONB,
    features JSONB
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        st.type,
        us.organization_id,
        us.broker_organization_id,
        us.leadership_group_id,
        us.role,
        us.permissions,
        us.subscription_limits,
        us.subscription_features
    FROM user_subscriptions us
    JOIN subscription_types st ON us.subscription_type_id = st.id
    WHERE us.user_id = get_user_subscription_info.user_id
    AND us.is_active = true
    ORDER BY us.created_at DESC
    LIMIT 1;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create function to check if user has permission
CREATE OR REPLACE FUNCTION user_has_permission(user_id UUID, permission_name TEXT)
RETURNS BOOLEAN AS $$
DECLARE
    user_permissions JSONB;
BEGIN
    SELECT permissions INTO user_permissions
    FROM user_subscriptions
    WHERE user_id = user_has_permission.user_id
    AND is_active = true
    ORDER BY created_at DESC
    LIMIT 1;
    
    IF user_permissions IS NULL THEN
        RETURN FALSE;
    END IF;
    
    RETURN COALESCE((user_permissions->permission_name)::boolean, false);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create function to get organization hierarchy
CREATE OR REPLACE FUNCTION get_organization_hierarchy(org_id UUID)
RETURNS TABLE(
    level INTEGER,
    organization_id UUID,
    organization_name TEXT,
    organization_type organization_type,
    parent_organization_id UUID
) AS $$
BEGIN
    RETURN QUERY
    WITH RECURSIVE hierarchy AS (
        -- Base case: start with the given organization
        SELECT 
            0 as level,
            o.id as organization_id,
            o.name as organization_name,
            o.organization_type,
            o.parent_organization_id
        FROM organizations o
        WHERE o.id = get_organization_hierarchy.org_id
        
        UNION ALL
        
        -- Recursive case: get parent organizations
        SELECT 
            h.level + 1,
            o.id,
            o.name,
            o.organization_type,
            o.parent_organization_id
        FROM organizations o
        JOIN hierarchy h ON o.id = h.parent_organization_id
    )
    SELECT * FROM hierarchy ORDER BY level;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
