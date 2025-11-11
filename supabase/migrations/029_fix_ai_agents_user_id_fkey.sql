-- Fix ai_agents user_id foreign key to reference auth.users instead of users
-- First, drop the existing foreign key constraint
ALTER TABLE ai_agents DROP CONSTRAINT IF EXISTS ai_agents_user_id_fkey;

-- Add the new foreign key constraint to reference auth.users
ALTER TABLE ai_agents 
ADD CONSTRAINT ai_agents_user_id_fkey 
FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
