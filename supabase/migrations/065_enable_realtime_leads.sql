-- Enable Realtime for leads table
-- Realtime needs REPLICA IDENTITY FULL and publication to work properly

-- 1. Configure REPLICA IDENTITY FULL (allows Realtime to track changes)
ALTER TABLE leads REPLICA IDENTITY FULL;

-- 2. Add table to supabase_realtime publication
ALTER PUBLICATION supabase_realtime ADD TABLE leads;

-- Comments
COMMENT ON TABLE leads IS 'REPLICA IDENTITY FULL enables Supabase Realtime to track INSERT/UPDATE/DELETE events';
