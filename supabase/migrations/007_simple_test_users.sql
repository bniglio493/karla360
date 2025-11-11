-- Migration: 007_simple_test_users.sql
-- Description: Cria usuários de teste de forma simples
-- Date: 2025-01-13

-- Limpar usuários existentes
DELETE FROM public.users WHERE email LIKE '%@fokus360.com';
DELETE FROM auth.users WHERE email LIKE '%@fokus360.com';

-- 1. BROKER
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
  '00000000-0000-0000-0000-000000000001',
  'authenticated',
  'authenticated',
  'broker@fokus360.com',
  crypt('123456', gen_salt('bf')),
  NOW(),
  NOW(),
  NOW()
);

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
);

-- 2. IMOBILIÁRIA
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
  '00000000-0000-0000-0000-000000000002',
  'authenticated',
  'authenticated',
  'imobiliaria@fokus360.com',
  crypt('123456', gen_salt('bf')),
  NOW(),
  NOW(),
  NOW()
);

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
);

-- 3. CORRETOR (atualizar o existente)
UPDATE public.users
SET 
  email = 'corretor@fokus360.com',
  full_name = 'Carlos Corretor Costa',
  subscription_type_id = (SELECT id FROM subscription_types WHERE type = 'CORRETOR'),
  subscription_status = 'ACTIVE'
WHERE email = 'test@fokus360.com';

UPDATE auth.users
SET 
  email = 'corretor@fokus360.com'
WHERE email = 'test@fokus360.com';
