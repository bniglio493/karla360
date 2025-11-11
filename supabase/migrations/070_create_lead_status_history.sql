-- Migration: Create lead_status_history table
-- This migration creates a table to track all status and pipeline_stage changes for leads
-- This enables real analytics calculation instead of using mocked values

-- Create lead_status_history table
CREATE TABLE IF NOT EXISTS lead_status_history (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  lead_id UUID NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
  from_status lead_status,
  to_status lead_status,
  from_stage TEXT,
  to_stage TEXT NOT NULL,
  changed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  changed_by UUID REFERENCES auth.users(id),
  notes TEXT,
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_lead_status_history_lead_id ON lead_status_history(lead_id);
CREATE INDEX IF NOT EXISTS idx_lead_status_history_organization_id ON lead_status_history(organization_id);
CREATE INDEX IF NOT EXISTS idx_lead_status_history_changed_at ON lead_status_history(changed_at);
CREATE INDEX IF NOT EXISTS idx_lead_status_history_to_stage ON lead_status_history(to_stage);
CREATE INDEX IF NOT EXISTS idx_lead_status_history_from_stage ON lead_status_history(from_stage);

-- Enable Row Level Security
ALTER TABLE lead_status_history ENABLE ROW LEVEL SECURITY;

-- Create RLS policies following the same pattern as leads table
CREATE POLICY "Users can view lead history in their organizations" ON lead_status_history
  FOR SELECT USING (
    organization_id IN (SELECT get_user_organization_ids(auth.uid()))
  );

CREATE POLICY "System can insert lead history" ON lead_status_history
  FOR INSERT WITH CHECK (
    organization_id IN (SELECT get_user_organization_ids(auth.uid()))
  );

-- Only system/admins can delete history (audit trail protection)
CREATE POLICY "Admins can delete lead history" ON lead_status_history
  FOR DELETE USING (
    user_has_role_in_org(auth.uid(), organization_id, 'ADMIN')
  );

-- Create function to automatically log status changes
CREATE OR REPLACE FUNCTION log_lead_status_change()
RETURNS TRIGGER AS $$
BEGIN
  -- Only log if status OR pipeline_stage actually changed
  IF (OLD.status IS DISTINCT FROM NEW.status) OR 
     (OLD.pipeline_stage IS DISTINCT FROM NEW.pipeline_stage) THEN
    
    INSERT INTO lead_status_history (
      lead_id,
      from_status,
      to_status,
      from_stage,
      to_stage,
      changed_by,
      organization_id,
      notes
    ) VALUES (
      NEW.id,
      OLD.status,
      NEW.status,
      OLD.pipeline_stage,
      COALESCE(NEW.pipeline_stage, 'new'),
      NEW.updated_by,
      NEW.organization_id,
      CASE 
        WHEN OLD.status IS DISTINCT FROM NEW.status AND OLD.pipeline_stage IS DISTINCT FROM NEW.pipeline_stage THEN
          'Status: ' || OLD.status || ' → ' || NEW.status || 
          ', Stage: ' || COALESCE(OLD.pipeline_stage, 'null') || ' → ' || COALESCE(NEW.pipeline_stage, 'new')
        WHEN OLD.status IS DISTINCT FROM NEW.status THEN
          'Status: ' || OLD.status || ' → ' || NEW.status
        WHEN OLD.pipeline_stage IS DISTINCT FROM NEW.pipeline_stage THEN
          'Stage: ' || COALESCE(OLD.pipeline_stage, 'null') || ' → ' || COALESCE(NEW.pipeline_stage, 'new')
        ELSE NULL
      END
    );
    
    -- Log to console for debugging (only in development)
    RAISE NOTICE 'Lead % status changed: % -> %, stage: % -> %', 
      NEW.id, OLD.status, NEW.status, OLD.pipeline_stage, NEW.pipeline_stage;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Drop trigger if exists to avoid conflicts
DROP TRIGGER IF EXISTS trigger_log_lead_status_change ON leads;

-- Create trigger to automatically log status changes
CREATE TRIGGER trigger_log_lead_status_change
  AFTER UPDATE ON leads
  FOR EACH ROW
  EXECUTE FUNCTION log_lead_status_change();

-- Add comment for documentation
COMMENT ON TABLE lead_status_history IS 'Tracks all status and pipeline_stage changes for leads to enable analytics calculations';
COMMENT ON COLUMN lead_status_history.from_stage IS 'Previous pipeline_stage (can be NULL for first entry)';
COMMENT ON COLUMN lead_status_history.to_stage IS 'New pipeline_stage (required)';
COMMENT ON COLUMN lead_status_history.changed_by IS 'User ID who made the change (from leads.updated_by)';

