-- Fix the create_audit_log function to use the correct organization_id
CREATE OR REPLACE FUNCTION public.create_audit_log()
RETURNS TRIGGER AS $$
DECLARE
    old_record JSONB;
    new_record JSONB;
    org_id UUID;
BEGIN
    -- Convert OLD and NEW to JSONB
    IF TG_OP = 'DELETE' THEN
        old_record = to_jsonb(OLD);
        new_record = NULL;
        org_id = OLD.id; -- Use the organization's own ID
    ELSIF TG_OP = 'INSERT' THEN
        old_record = NULL;
        new_record = to_jsonb(NEW);
        org_id = NEW.id; -- Use the organization's own ID
    ELSIF TG_OP = 'UPDATE' THEN
        old_record = to_jsonb(OLD);
        new_record = to_jsonb(NEW);
        org_id = NEW.id; -- Use the organization's own ID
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
        org_id, -- Use the actual organization ID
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
