-- Add updated_by column to ai_agent_channels table
ALTER TABLE ai_agent_channels 
ADD COLUMN updated_by UUID NOT NULL DEFAULT '00000000-0000-0000-0000-000000000000';

-- Update existing records to use created_by as updated_by
UPDATE ai_agent_channels 
SET updated_by = created_by 
WHERE updated_by = '00000000-0000-0000-0000-000000000000';

-- Make updated_by NOT NULL without default
ALTER TABLE ai_agent_channels 
ALTER COLUMN updated_by SET NOT NULL,
ALTER COLUMN updated_by DROP DEFAULT;
