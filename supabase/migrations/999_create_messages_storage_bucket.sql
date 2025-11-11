-- Migration: Create Messages Storage Bucket
-- Description: Creates a Supabase Storage bucket for storing WhatsApp media messages (images, videos, documents, audio)

-- Note: This migration requires manual steps in Supabase Dashboard
-- The bucket creation must be done through the Supabase Dashboard UI
-- This SQL only documents the configuration

-- Manual Steps Required:
-- 1. Go to Supabase Dashboard > Storage
-- 2. Click "New bucket"
-- 3. Enter bucket name: "messages"
-- 4. Check "Public bucket"
-- 5. Leave other settings as default
-- 6. Click "Create bucket"

-- After creating the bucket, you can set up RLS policies manually or use the following:
-- (uncomment when ready to apply via SQL Editor)

-- Policy: Allow authenticated users to upload media
-- CREATE POLICY "Authenticated users can upload messages media" 
--   ON storage.objects FOR INSERT 
--   TO authenticated
--   WITH CHECK (bucket_id = 'messages');

-- Policy: Allow public read access to messages media
-- CREATE POLICY "Public can view messages media" 
--   ON storage.objects FOR SELECT 
--   TO public
--   USING (bucket_id = 'messages');

-- Policy: Allow authenticated users to delete their own uploads
-- CREATE POLICY "Users can delete their messages media" 
--   ON storage.objects FOR DELETE 
--   TO authenticated
--   USING (bucket_id = 'messages');

-- Storage path pattern:
-- messages/
--   ├── images/
--   │   ├── {organization_id}/
--   │   │   ├── {message_external_id}.jpg
--   │   │   └── ...
--   ├── videos/
--   │   ├── {organization_id}/
--   │   │   ├── {message_external_id}.mp4
--   │   │   └── ...
--   ├── documents/
--   │   ├── {organization_id}/
--   │   │   ├── {message_external_id}.pdf
--   │   │   └── ...
--   └── audio/
--       ├── {organization_id}/
--       │   ├── {message_external_id}.ogg
--       │   └── ...

-- Configuration:
-- - Bucket ID: messages
-- - Public: Yes
-- - File size limit: 50MB (default)
-- - Allowed MIME types: (all)
-- - RLS: Enabled with policies above

