-- Migration: 015_ensure_test_users.sql
-- Description: Garante que todos os usuários de teste existam
-- Date: 2025-01-13

-- Limpar usuários existentes primeiro (se existirem)
DELETE FROM public.users WHERE email IN ('broker@fokus360.com', 'imobiliaria@fokus360.com', 'corretor@fokus360.com', 'teste@fokus360.com');
DELETE FROM auth.users WHERE email IN ('broker@fokus360.com', 'imobiliaria@fokus360.com', 'corretor@fokus360.com', 'teste@fokus360.com');

-- 1. BROKER
INSERT INTO auth.users (
  id,
  aud,
  role,
  email,
  encrypted_password,
  confirmation_sent_at,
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
) ON CONFLICT (id) DO NOTHING;

INSERT INTO public.users (
  id,
  email,
  full_name,
  subscription_type_id,
  subscription_status,
  created_at,
  updated_at
) VALUES (
  '00000000-0000-0000-0000-000000000001',
  'broker@fokus360.com',
  'João Broker Silva',
  (SELECT id FROM subscription_types WHERE type = 'BROKER'),
  'ACTIVE',
  NOW(),
  NOW()
) ON CONFLICT (id) DO NOTHING;

-- 2. IMOBILIÁRIA
INSERT INTO auth.users (
  id,
  aud,
  role,
  email,
  encrypted_password,
  confirmation_sent_at,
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
) ON CONFLICT (id) DO NOTHING;

INSERT INTO public.users (
  id,
  email,
  full_name,
  subscription_type_id,
  subscription_status,
  created_at,
  updated_at
) VALUES (
  '00000000-0000-0000-0000-000000000002',
  'imobiliaria@fokus360.com',
  'Maria Imobiliária Santos',
  (SELECT id FROM subscription_types WHERE type = 'IMOBILIARIA'),
  'ACTIVE',
  NOW(),
  NOW()
) ON CONFLICT (id) DO NOTHING;

-- 3. CORRETOR
INSERT INTO auth.users (
  id,
  aud,
  role,
  email,
  encrypted_password,
  confirmation_sent_at,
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
) ON CONFLICT (id) DO NOTHING;

INSERT INTO public.users (
  id,
  email,
  full_name,
  subscription_type_id,
  subscription_status,
  created_at,
  updated_at
) VALUES (
  '00000000-0000-0000-0000-000000000003',
  'corretor@fokus360.com',
  'Carlos Corretor Costa',
  (SELECT id FROM subscription_types WHERE type = 'CORRETOR'),
  'ACTIVE',
  NOW(),
  NOW()
) ON CONFLICT (id) DO NOTHING;

-- 4. USUÁRIO BÁSICO (teste@fokus360.com)
INSERT INTO auth.users (
  id,
  aud,
  role,
  email,
  encrypted_password,
  confirmation_sent_at,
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
) ON CONFLICT (id) DO NOTHING;

INSERT INTO public.users (
  id,
  email,
  full_name,
  subscription_type_id,
  subscription_status,
  created_at,
  updated_at
) VALUES (
  '00000000-0000-0000-0000-000000000004',
  'teste@fokus360.com',
  'Usuário Teste',
  (SELECT id FROM subscription_types WHERE type = 'CORRETOR'),
  'ACTIVE',
  NOW(),
  NOW()
) ON CONFLICT (id) DO NOTHING;
