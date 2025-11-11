-- Migration: Corrigir políticas RLS da tabela organizations
-- Data: 22/10/2025
-- Descrição: Permitir que usuários autenticados criem suas próprias organizações

-- Remover políticas antigas que podem estar bloqueando
DROP POLICY IF EXISTS "Users can view their organization" ON organizations;
DROP POLICY IF EXISTS "Users can update their organization" ON organizations;
DROP POLICY IF EXISTS "Users can insert their organization" ON organizations;
DROP POLICY IF EXISTS "Admins can do anything" ON organizations;

-- Recriar políticas RLS corretas

-- Política para SELECT: usuários podem ver organizações onde são membros
CREATE POLICY "Users can view their organizations" ON organizations
  FOR SELECT
  USING (
    id IN (
      SELECT organization_id 
      FROM memberships 
      WHERE user_id = auth.uid()
    )
    OR created_by = auth.uid()
  );

-- Política para INSERT: qualquer usuário autenticado pode criar uma organização
CREATE POLICY "Authenticated users can create organizations" ON organizations
  FOR INSERT
  WITH CHECK (
    auth.uid() IS NOT NULL
    AND created_by = auth.uid()
  );

-- Política para UPDATE: usuários podem atualizar organizações que criaram ou onde são membros
CREATE POLICY "Users can update their organizations" ON organizations
  FOR UPDATE
  USING (
    created_by = auth.uid()
    OR id IN (
      SELECT organization_id 
      FROM memberships 
      WHERE user_id = auth.uid()
    )
  )
  WITH CHECK (
    created_by = auth.uid()
    OR id IN (
      SELECT organization_id 
      FROM memberships 
      WHERE user_id = auth.uid()
    )
  );

-- Política para DELETE: apenas o criador pode deletar
CREATE POLICY "Users can delete their own organizations" ON organizations
  FOR DELETE
  USING (created_by = auth.uid());

-- Garantir que RLS está habilitado
ALTER TABLE organizations ENABLE ROW LEVEL SECURITY;

-- Log de sucesso
DO $$
BEGIN
  RAISE NOTICE 'Políticas RLS da tabela organizations atualizadas com sucesso!';
END $$;

