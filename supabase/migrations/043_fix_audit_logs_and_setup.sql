-- Migration: Fix audit_logs and setup default organization
-- Fixes the foreign key constraint issue and creates default organization

-- ============================================================================
-- PART 1: Fix audit_logs table
-- ============================================================================

-- Make organization_id nullable (allows system-level actions without org)
ALTER TABLE audit_logs 
  ALTER COLUMN organization_id DROP NOT NULL;

COMMENT ON COLUMN audit_logs.organization_id IS 
  'Organization ID (nullable for system-level actions)';

-- ============================================================================
-- PART 2: Create default organization (if not exists)
-- ============================================================================

INSERT INTO organizations (
  id,
  name,
  slug,
  organization_type,
  subscription_status,
  is_active,
  created_by,
  updated_by
)
VALUES (
  '00000000-0000-0000-0000-000000000001',
  'Fokus360 - Organização Principal',
  'fokus360-principal',
  'CORRETOR_ORG',
  'ACTIVE',
  true,
  '00000000-0000-0000-0000-000000000004',
  '00000000-0000-0000-0000-000000000004'
)
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  is_active = true;

-- ============================================================================
-- PART 3: Create memberships for existing users
-- ============================================================================

-- Link existing users to the default organization
INSERT INTO memberships (user_id, organization_id, role, created_by, updated_by)
SELECT 
  u.id,
  '00000000-0000-0000-0000-000000000001',
  'ADMIN',
  '00000000-0000-0000-0000-000000000004',
  '00000000-0000-0000-0000-000000000004'
FROM auth.users u
WHERE NOT EXISTS (
  SELECT 1 FROM memberships m 
  WHERE m.user_id = u.id 
  AND m.organization_id = '00000000-0000-0000-0000-000000000001'
)
ON CONFLICT (user_id, organization_id) DO NOTHING;

-- ============================================================================
-- MIGRATION COMPLETE
-- ============================================================================

COMMENT ON TABLE audit_logs IS 
  'Audit logs with optional organization_id - Fixed for AI agent creation';

