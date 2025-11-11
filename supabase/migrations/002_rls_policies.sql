-- Enable Row Level Security
ALTER TABLE organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE memberships ENABLE ROW LEVEL SECURITY;
ALTER TABLE contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE properties ENABLE ROW LEVEL SECURITY;
ALTER TABLE leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- Create function to get user's organization IDs
CREATE OR REPLACE FUNCTION get_user_organization_ids(user_id UUID)
RETURNS TABLE(organization_id UUID) AS $$
BEGIN
    RETURN QUERY
    SELECT m.organization_id
    FROM memberships m
    WHERE m.user_id = get_user_organization_ids.user_id
    AND m.is_active = true;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create function to check if user has role in organization
CREATE OR REPLACE FUNCTION user_has_role_in_org(user_id UUID, org_id UUID, required_role user_role)
RETURNS BOOLEAN AS $$
DECLARE
    user_role user_role;
BEGIN
    SELECT m.role INTO user_role
    FROM memberships m
    WHERE m.user_id = user_has_role_in_org.user_id
    AND m.organization_id = org_id
    AND m.is_active = true;
    
    IF user_role IS NULL THEN
        RETURN FALSE;
    END IF;
    
    -- Role hierarchy: OWNER > ADMIN > AGENT > ASSISTANT > VIEWER
    CASE required_role
        WHEN 'OWNER' THEN RETURN user_role = 'OWNER';
        WHEN 'ADMIN' THEN RETURN user_role IN ('OWNER', 'ADMIN');
        WHEN 'AGENT' THEN RETURN user_role IN ('OWNER', 'ADMIN', 'AGENT');
        WHEN 'ASSISTANT' THEN RETURN user_role IN ('OWNER', 'ADMIN', 'AGENT', 'ASSISTANT');
        WHEN 'VIEWER' THEN RETURN TRUE;
        ELSE RETURN FALSE;
    END CASE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Organizations policies
CREATE POLICY "Users can view organizations they belong to" ON organizations
    FOR SELECT USING (
        id IN (SELECT get_user_organization_ids(auth.uid()))
    );

CREATE POLICY "Only owners can update organizations" ON organizations
    FOR UPDATE USING (
        user_has_role_in_org(auth.uid(), id, 'OWNER')
    );

CREATE POLICY "Only owners can delete organizations" ON organizations
    FOR DELETE USING (
        user_has_role_in_org(auth.uid(), id, 'OWNER')
    );

-- Users policies
CREATE POLICY "Users can view their own profile" ON users
    FOR SELECT USING (id = auth.uid());

CREATE POLICY "Users can update their own profile" ON users
    FOR UPDATE USING (id = auth.uid());

-- Memberships policies
CREATE POLICY "Users can view memberships in their organizations" ON memberships
    FOR SELECT USING (
        organization_id IN (SELECT get_user_organization_ids(auth.uid()))
    );

CREATE POLICY "Admins can manage memberships" ON memberships
    FOR ALL USING (
        user_has_role_in_org(auth.uid(), organization_id, 'ADMIN')
    );

-- Contacts policies
CREATE POLICY "Users can view contacts in their organizations" ON contacts
    FOR SELECT USING (
        organization_id IN (SELECT get_user_organization_ids(auth.uid()))
    );

CREATE POLICY "Agents can manage contacts" ON contacts
    FOR ALL USING (
        user_has_role_in_org(auth.uid(), organization_id, 'AGENT')
    );

-- Properties policies
CREATE POLICY "Users can view properties in their organizations" ON properties
    FOR SELECT USING (
        organization_id IN (SELECT get_user_organization_ids(auth.uid()))
    );

CREATE POLICY "Agents can manage properties" ON properties
    FOR ALL USING (
        user_has_role_in_org(auth.uid(), organization_id, 'AGENT')
    );

-- Leads policies
CREATE POLICY "Users can view leads in their organizations" ON leads
    FOR SELECT USING (
        organization_id IN (SELECT get_user_organization_ids(auth.uid()))
    );

CREATE POLICY "Agents can manage leads" ON leads
    FOR ALL USING (
        user_has_role_in_org(auth.uid(), organization_id, 'AGENT')
    );

-- Messages policies
CREATE POLICY "Users can view messages in their organizations" ON messages
    FOR SELECT USING (
        organization_id IN (SELECT get_user_organization_ids(auth.uid()))
    );

CREATE POLICY "Agents can manage messages" ON messages
    FOR ALL USING (
        user_has_role_in_org(auth.uid(), organization_id, 'AGENT')
    );

-- Tasks policies
CREATE POLICY "Users can view tasks in their organizations" ON tasks
    FOR SELECT USING (
        organization_id IN (SELECT get_user_organization_ids(auth.uid()))
        OR assigned_to = auth.uid()
    );

CREATE POLICY "Agents can manage tasks" ON tasks
    FOR ALL USING (
        user_has_role_in_org(auth.uid(), organization_id, 'AGENT')
        OR assigned_to = auth.uid()
    );

-- Audit logs policies
CREATE POLICY "Admins can view audit logs" ON audit_logs
    FOR SELECT USING (
        user_has_role_in_org(auth.uid(), organization_id, 'ADMIN')
    );

-- Create function to automatically create audit log entries
CREATE OR REPLACE FUNCTION create_audit_log()
RETURNS TRIGGER AS $$
DECLARE
    old_record JSONB;
    new_record JSONB;
BEGIN
    -- Convert OLD and NEW to JSONB
    IF TG_OP = 'DELETE' THEN
        old_record = to_jsonb(OLD);
        new_record = NULL;
    ELSIF TG_OP = 'INSERT' THEN
        old_record = NULL;
        new_record = to_jsonb(NEW);
    ELSIF TG_OP = 'UPDATE' THEN
        old_record = to_jsonb(OLD);
        new_record = to_jsonb(NEW);
    END IF;

    -- Insert audit log entry
    INSERT INTO audit_logs (
        organization_id,
        table_name,
        record_id,
        action,
        old_values,
        new_values,
        created_by,
        ip_address,
        user_agent
    ) VALUES (
        '00000000-0000-0000-0000-000000000001'::uuid,
        TG_TABLE_NAME,
        COALESCE(NEW.id, OLD.id),
        TG_OP::audit_action,
        old_record,
        new_record,
        COALESCE(NEW.updated_by, OLD.updated_by, auth.uid()),
        inet_client_addr(),
        current_setting('request.headers', true)::json->>'user-agent'
    );

    RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create audit triggers
CREATE TRIGGER audit_organizations AFTER INSERT OR UPDATE OR DELETE ON organizations FOR EACH ROW EXECUTE FUNCTION create_audit_log();
CREATE TRIGGER audit_contacts AFTER INSERT OR UPDATE OR DELETE ON contacts FOR EACH ROW EXECUTE FUNCTION create_audit_log();
CREATE TRIGGER audit_properties AFTER INSERT OR UPDATE OR DELETE ON properties FOR EACH ROW EXECUTE FUNCTION create_audit_log();
CREATE TRIGGER audit_leads AFTER INSERT OR UPDATE OR DELETE ON leads FOR EACH ROW EXECUTE FUNCTION create_audit_log();
CREATE TRIGGER audit_messages AFTER INSERT OR UPDATE OR DELETE ON messages FOR EACH ROW EXECUTE FUNCTION create_audit_log();
CREATE TRIGGER audit_tasks AFTER INSERT OR UPDATE OR DELETE ON tasks FOR EACH ROW EXECUTE FUNCTION create_audit_log();
CREATE TRIGGER audit_memberships AFTER INSERT OR UPDATE OR DELETE ON memberships FOR EACH ROW EXECUTE FUNCTION create_audit_log();

