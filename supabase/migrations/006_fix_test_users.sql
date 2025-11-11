-- Migration: 006_fix_test_users.sql
-- Description: Corrige usuários de teste
-- Date: 2025-01-13

-- Deletar usuários existentes se houver
DELETE FROM public.users WHERE email IN ('broker@fokus360.com', 'imobiliaria@fokus360.com', 'corretor@fokus360.com');
DELETE FROM auth.users WHERE email IN ('broker@fokus360.com', 'imobiliaria@fokus360.com', 'corretor@fokus360.com');

-- 1. USUÁRIO BROKER
INSERT INTO auth.users (
  id,
  aud,
  role,
  email,
  encrypted_password,
  confirmation_sent_at,
  created_at,
  updated_at
) VALUES (
  gen_random_uuid(),
  'authenticated',
  'authenticated',
  'broker@fokus360.com',
  crypt('123456', gen_salt('bf')),
  NOW(),
  NOW(),
  NOW()
);

-- Inserir na tabela public.users para BROKER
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
  (SELECT id FROM auth.users WHERE email = 'broker@fokus360.com'),
  'broker@fokus360.com',
  'João Broker Silva',
  NULL,
  (SELECT id FROM subscription_types WHERE type = 'BROKER'),
  'ACTIVE',
  NULL,
  NOW(),
  NOW()
);

-- 2. USUÁRIO IMOBILIÁRIA
INSERT INTO auth.users (
  id,
  aud,
  role,
  email,
  encrypted_password,
  confirmation_sent_at,
  created_at,
  updated_at
) VALUES (
  gen_random_uuid(),
  'authenticated',
  'authenticated',
  'imobiliaria@fokus360.com',
  crypt('123456', gen_salt('bf')),
  NOW(),
  NOW(),
  NOW()
);

-- Inserir na tabela public.users para IMOBILIÁRIA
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
  (SELECT id FROM auth.users WHERE email = 'imobiliaria@fokus360.com'),
  'imobiliaria@fokus360.com',
  'Maria Imobiliária Santos',
  NULL,
  (SELECT id FROM subscription_types WHERE type = 'IMOBILIARIA'),
  'ACTIVE',
  NULL,
  NOW(),
  NOW()
);

-- 3. USUÁRIO CORRETOR (atualizar o existente)
UPDATE public.users
SET 
  email = 'corretor@fokus360.com',
  full_name = 'Carlos Corretor Costa',
  subscription_type_id = (SELECT id FROM subscription_types WHERE type = 'CORRETOR'),
  subscription_status = 'ACTIVE'
WHERE email = 'test@fokus360.com';

-- Atualizar também no auth.users
UPDATE auth.users
SET 
  email = 'corretor@fokus360.com'
WHERE email = 'test@fokus360.com';
