-- Criar usuário de teste
INSERT INTO auth.users (
  instance_id,
  id,
  aud,
  role,
  email,
  encrypted_password,
  email_confirmed_at,
  recovery_sent_at,
  last_sign_in_at,
  raw_app_meta_data,
  raw_user_meta_data,
  created_at,
  updated_at,
  confirmation_token,
  email_change,
  email_change_token_new,
  recovery_token
) VALUES (
  '00000000-0000-0000-0000-000000000000',
  gen_random_uuid(),
  'authenticated',
  'authenticated',
  'test@fokus360.com',
  crypt('123456', gen_salt('bf')),
  NOW(),
  NULL,
  NOW(),
  '{"provider": "email", "providers": ["email"]}',
  '{"name": "Usuário Teste", "subscription_type": "CORRETOR"}',
  NOW(),
  NOW(),
  '',
  '',
  '',
  ''
);

-- Inserir na tabela users
INSERT INTO public.users (
  id,
  email,
  full_name,
  avatar_url,
  subscription_type_id,
  subscription_status,
  primary_organization_id,
  created_at,
  updated_at
) VALUES (
  (SELECT id FROM auth.users WHERE email = 'test@fokus360.com'),
  'test@fokus360.com',
  'Usuário Teste',
  NULL,
  (SELECT id FROM subscription_types WHERE type = 'CORRETOR'),
  'ACTIVE',
  NULL,
  NOW(),
  NOW()
);