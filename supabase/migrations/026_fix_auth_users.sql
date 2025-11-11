-- Migration: 026_fix_auth_users.sql
-- Description: Corrige usuários de teste no auth.users
-- Date: 2025-01-13

-- Limpar usuários existentes primeiro
DELETE FROM auth.users WHERE email IN ('broker@fokus360.com', 'imobiliaria@fokus360.com', 'corretor@fokus360.com', 'teste@fokus360.com');

-- 1. BROKER
INSERT INTO auth.users (
  id,
  aud,
  role,
  email,
  encrypted_password,
  email_confirmed_at,
  created_at,
  updated_at,
  raw_app_meta_data,
  raw_user_meta_data,
  is_super_admin
) VALUES (
  '00000000-0000-0000-0000-000000000001',
  'authenticated',
  'authenticated',
  'broker@fokus360.com',
  crypt('123456', gen_salt('bf')),
  NOW(),
  NOW(),
  NOW(),
  '{"provider": "email", "providers": ["email"]}',
  '{"full_name": "João Broker Silva"}',
  false
);

-- 2. IMOBILIÁRIA
INSERT INTO auth.users (
  id,
  aud,
  role,
  email,
  encrypted_password,
  email_confirmed_at,
  created_at,
  updated_at,
  raw_app_meta_data,
  raw_user_meta_data,
  is_super_admin
) VALUES (
  '00000000-0000-0000-0000-000000000002',
  'authenticated',
  'authenticated',
  'imobiliaria@fokus360.com',
  crypt('123456', gen_salt('bf')),
  NOW(),
  NOW(),
  NOW(),
  '{"provider": "email", "providers": ["email"]}',
  '{"full_name": "Maria Imobiliária Santos"}',
  false
);

-- 3. CORRETOR
INSERT INTO auth.users (
  id,
  aud,
  role,
  email,
  encrypted_password,
  email_confirmed_at,
  created_at,
  updated_at,
  raw_app_meta_data,
  raw_user_meta_data,
  is_super_admin
) VALUES (
  '00000000-0000-0000-0000-000000000003',
  'authenticated',
  'authenticated',
  'corretor@fokus360.com',
  crypt('123456', gen_salt('bf')),
  NOW(),
  NOW(),
  NOW(),
  '{"provider": "email", "providers": ["email"]}',
  '{"full_name": "Carlos Corretor Costa"}',
  false
);

-- 4. USUÁRIO TESTE
INSERT INTO auth.users (
  id,
  aud,
  role,
  email,
  encrypted_password,
  email_confirmed_at,
  created_at,
  updated_at,
  raw_app_meta_data,
  raw_user_meta_data,
  is_super_admin
) VALUES (
  '00000000-0000-0000-0000-000000000004',
  'authenticated',
  'authenticated',
  'teste@fokus360.com',
  crypt('123456', gen_salt('bf')),
  NOW(),
  NOW(),
  NOW(),
  '{"provider": "email", "providers": ["email"]}',
  '{"full_name": "Usuário Teste"}',
  false
);
