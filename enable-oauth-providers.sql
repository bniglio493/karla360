-- Habilitar provedores OAuth no Supabase local
-- Este script configura Google e Facebook OAuth para desenvolvimento

-- Habilitar Google OAuth
UPDATE auth.config 
SET raw_app_meta_data = jsonb_set(
  COALESCE(raw_app_meta_data, '{}'::jsonb), 
  '{external,google,enabled}', 
  'true'::jsonb
);

UPDATE auth.config 
SET raw_app_meta_data = jsonb_set(
  COALESCE(raw_app_meta_data, '{}'::jsonb), 
  '{external,google,client_id}', 
  '"demo-google-client-id"'::jsonb
);

UPDATE auth.config 
SET raw_app_meta_data = jsonb_set(
  COALESCE(raw_app_meta_data, '{}'::jsonb), 
  '{external,google,secret}', 
  '"demo-google-secret"'::jsonb
);

-- Habilitar Facebook OAuth
UPDATE auth.config 
SET raw_app_meta_data = jsonb_set(
  COALESCE(raw_app_meta_data, '{}'::jsonb), 
  '{external,facebook,enabled}', 
  'true'::jsonb
);

UPDATE auth.config 
SET raw_app_meta_data = jsonb_set(
  COALESCE(raw_app_meta_data, '{}'::jsonb), 
  '{external,facebook,client_id}', 
  '"demo-facebook-client-id"'::jsonb
);

UPDATE auth.config 
SET raw_app_meta_data = jsonb_set(
  COALESCE(raw_app_meta_data, '{}'::jsonb), 
  '{external,facebook,secret}', 
  '"demo-facebook-secret"'::jsonb
);

-- Verificar configuração
SELECT raw_app_meta_data->'external' as oauth_config 
FROM auth.config;
