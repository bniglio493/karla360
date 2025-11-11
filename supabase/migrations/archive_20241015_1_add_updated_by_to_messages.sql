-- Add updated_by column to messages table
ALTER TABLE messages 
ADD COLUMN IF NOT EXISTS updated_by UUID;

-- Update existing records to use created_by as updated_by
UPDATE messages 
SET updated_by = created_by 
WHERE updated_by IS NULL;

-- Make updated_by NOT NULL
ALTER TABLE messages 
ALTER COLUMN updated_by SET NOT NULL;
