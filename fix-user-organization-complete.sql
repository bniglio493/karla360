-- Script corrigido para associar usuário a organização
-- Usuário: corretor@karla360.com (27d1b3d4-8647-4d7f-9e3f-460785cc6de3)

-- 1. Criar membership para o usuário na organização existente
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

-- 2. Verificar se foi criado
SELECT 
  m.id,
  u.email,
  o.name as organization_name,
  m.role
FROM memberships m
JOIN auth.users u ON m.user_id = u.id
JOIN organizations o ON m.organization_id = o.id
WHERE u.email = 'corretor@karla360.com';
