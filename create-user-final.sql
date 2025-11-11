-- Script para criar usuário e associar a organização
-- Usuário: corretor@karla360.com (27d1b3d4-8647-4d7f-9e3f-460785cc6de3)

-- 1. Criar registro na tabela users
INSERT INTO users (id, email, full_name, phone, is_active, primary_organization_id)
VALUES (
  '27d1b3d4-8647-4d7f-9e3f-460785cc6de3',
  'corretor@karla360.com',
  'Corretor Karla 360',
  NULL,
  true,
  '00000000-0000-0000-0000-000000000001'
)
ON CONFLICT (id) DO UPDATE 
SET full_name = EXCLUDED.full_name,
    primary_organization_id = EXCLUDED.primary_organization_id;

-- 2. Criar membership para o usuário na organização existente
INSERT INTO memberships (user_id, organization_id, role, created_by, updated_by)
VALUES (
  '27d1b3d4-8647-4d7f-9e3f-460785cc6de3',
  '00000000-0000-0000-0000-000000000001',
  'OWNER',
  '27d1b3d4-8647-4d7f-9e3f-460785cc6de3',
  '27d1b3d4-8647-4d7f-9e3f-460785cc6de3'
)
ON CONFLICT (user_id, organization_id) DO UPDATE 
SET role = EXCLUDED.role,
    updated_by = EXCLUDED.updated_by;

-- 3. Verificar se foi criado
SELECT 
  m.id,
  u.email,
  u.full_name,
  o.name as organization_name,
  m.role
FROM memberships m
JOIN users u ON m.user_id = u.id
JOIN organizations o ON m.organization_id = o.id
WHERE u.email = 'corretor@karla360.com';
