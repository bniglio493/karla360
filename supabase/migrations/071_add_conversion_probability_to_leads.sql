-- Migration: Add conversion_probability column to leads table
-- This allows persisting the AI-calculated conversion probability

-- Add conversion_probability column to leads table
ALTER TABLE leads 
ADD COLUMN IF NOT EXISTS conversion_probability INTEGER 
CHECK (conversion_probability >= 0 AND conversion_probability <= 100);

-- Create index for performance (optional, but useful for filtering)
CREATE INDEX IF NOT EXISTS idx_leads_conversion_probability 
ON leads(conversion_probability) 
WHERE conversion_probability IS NOT NULL;

-- Add comment for documentation
COMMENT ON COLUMN leads.conversion_probability IS 'Probability of conversion (0-100) calculated by AI during lead qualification';

