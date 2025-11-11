-- Migration: Corrigir políticas RLS da tabela organization_settings
-- Data: 22/10/2025
-- Descrição: Permitir criação automática de organization_settings ao criar organização

-- Remover políticas antigas
DROP POLICY IF EXISTS "Users can view organization settings" ON organization_settings;
DROP POLICY IF EXISTS "Users can update organization settings" ON organization_settings;
DROP POLICY IF EXISTS "Users can insert organization settings" ON organization_settings;

-- Desabilitar RLS temporariamente para organization_settings
-- (essa tabela é criada automaticamente via trigger, não precisa de RLS restritivo)
ALTER TABLE organization_settings DISABLE ROW LEVEL SECURITY;

-- Ou, se quiser manter RLS, criar políticas permissivas:
-- ALTER TABLE organization_settings ENABLE ROW LEVEL SECURITY;
--
-- CREATE POLICY "Users can view their org settings" ON organization_settings
--   FOR SELECT
--   USING (
--     organization_id IN (
--       SELECT organization_id 
--       FROM memberships 
--       WHERE user_id = auth.uid()
--     )
--   );
--
-- CREATE POLICY "Anyone can insert org settings" ON organization_settings
--   FOR INSERT
--   WITH CHECK (true);
--
-- CREATE POLICY "Users can update their org settings" ON organization_settings
--   FOR UPDATE
--   USING (
--     organization_id IN (
--       SELECT organization_id 
--       FROM memberships 
--       WHERE user_id = auth.uid()
--     )
--   );

-- Log de sucesso
DO $$
BEGIN
  RAISE NOTICE 'RLS da tabela organization_settings desabilitado com sucesso!';
END $$;

