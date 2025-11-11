-- Script para associar usuário a organização
-- Usuário: corretor@karla360.com (27d1b3d4-8647-4d7f-9e3f-460785cc6de3)

-- 1. Verificar se organizações existem
SELECT id, name, slug FROM organizations LIMIT 5;

-- 2. Criar organização se não existir
INSERT INTO organizations (id, name, slug, owner_id, status)
VALUES (
  '00000000-0000-0000-0000-000000000001',
  'Karla 360',
  'karla360',
  '27d1b3d4-8647-4d7f-9e3f-460785cc6de3',
  'active'
)
ON CONFLICT (id) DO NOTHING;

-- 3. Criar membership para o usuário
INSERT INTO memberships (id, user_id, organization_id, role, status)
VALUES (
  '00000000-0000-0000-0000-000000000001',
  '27d1b3d4-8647-4d7f-9e3f-460785cc6de3',
  '00000000-0000-0000-0000-000000000001',
  'owner',
  'active'
)
ON CONFLICT (id) DO UPDATE 
SET role = EXCLUDED.role, 
    status = EXCLUDED.status;

-- 4. Verificar se foi criado
SELECT 
  m.id,
  u.email,
  o.name as organization_name,
  m.role,
  m.status
FROM memberships m
JOIN auth.users u ON m.user_id = u.id
JOIN organizations o ON m.organization_id = o.id
WHERE u.email = 'corretor@karla360.com';
