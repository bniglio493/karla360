-- Migration: Add AI action tracking
-- This migration adds fields to track AI actions on leads

-- Add AI action tracking fields to leads table
ALTER TABLE leads 
ADD COLUMN IF NOT EXISTS last_ai_action VARCHAR(50),
ADD COLUMN IF NOT EXISTS last_ai_action_date TIMESTAMP WITH TIME ZONE,
ADD COLUMN IF NOT EXISTS ai_action_count INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS ai_action_history JSONB DEFAULT '[]'::jsonb;

-- Create function to log AI actions
CREATE OR REPLACE FUNCTION log_ai_action()
RETURNS TRIGGER AS $$
BEGIN
  -- Check if this is an AI action (based on source or other indicators)
  IF NEW.lead_source ILIKE '%ia%' OR NEW.lead_source ILIKE '%ai%' OR NEW.lead_source ILIKE '%chatbot%' OR NEW.lead_source ILIKE '%automático%' THEN
    -- Update AI action tracking
    NEW.last_ai_action := 'created';
    NEW.last_ai_action_date := NOW();
    NEW.ai_action_count := COALESCE(OLD.ai_action_count, 0) + 1;
    
    -- Add to AI action history
    NEW.ai_action_history := COALESCE(OLD.ai_action_history, '[]'::jsonb) || 
      jsonb_build_object(
        'action', 'created',
        'timestamp', NOW(),
        'details', 'Lead criado pela IA'
      );
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for AI action logging
DROP TRIGGER IF EXISTS trigger_log_ai_action ON leads;
CREATE TRIGGER trigger_log_ai_action
  BEFORE INSERT OR UPDATE ON leads
  FOR EACH ROW
  EXECUTE FUNCTION log_ai_action();

-- Create function to log AI status changes
CREATE OR REPLACE FUNCTION log_ai_status_change()
RETURNS TRIGGER AS $$
BEGIN
  -- Check if status changed and if it's an AI action
  IF OLD.status IS DISTINCT FROM NEW.status AND 
     (NEW.lead_source ILIKE '%ia%' OR NEW.lead_source ILIKE '%ai%' OR NEW.lead_source ILIKE '%chatbot%' OR NEW.lead_source ILIKE '%automático%') THEN
    
    -- Update AI action tracking
    NEW.last_ai_action := 'status_changed';
    NEW.last_ai_action_date := NOW();
    NEW.ai_action_count := COALESCE(OLD.ai_action_count, 0) + 1;
    
    -- Add to AI action history
    NEW.ai_action_history := COALESCE(OLD.ai_action_history, '[]'::jsonb) || 
      jsonb_build_object(
        'action', 'status_changed',
        'timestamp', NOW(),
        'details', 'Status alterado pela IA de ' || OLD.status || ' para ' || NEW.status
      );
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for AI status change logging
DROP TRIGGER IF EXISTS trigger_log_ai_status_change ON leads;
CREATE TRIGGER trigger_log_ai_status_change
  BEFORE UPDATE ON leads
  FOR EACH ROW
  EXECUTE FUNCTION log_ai_status_change();
