-- Migration: 073_fix_leads_rls_pipeline_stage.sql
-- Description: Corrige política RLS para permitir atualização de pipeline_stage
-- Date: 2025-11-05

-- Remover políticas conflitantes de UPDATE
DROP POLICY IF EXISTS "Users can update their own leads" ON leads;
DROP POLICY IF EXISTS "Authenticated users can manage leads" ON leads;

-- Criar política mais permissiva que permite UPDATE para usuários autenticados
-- Esta política permite que qualquer usuário autenticado atualize leads da sua organização
CREATE POLICY "Authenticated users can update leads in their organization" ON leads
  FOR UPDATE USING (
    auth.role() = 'authenticated' AND
    (
      -- Usuário pode atualizar leads atribuídos a ele
      assigned_agent = auth.uid() OR
      -- Usuário pode atualizar leads da sua organização
      organization_id IN (
        SELECT organization_id 
        FROM memberships 
        WHERE user_id = auth.uid() AND is_active = true
      ) OR
      -- Usuário pode atualizar leads se for ADMIN, BROKER ou IMOBILIARIA_OWNER
      auth.uid() IN (
        SELECT user_id FROM memberships 
        WHERE role IN ('ADMIN', 'BROKER', 'IMOBILIARIA_OWNER') AND is_active = true
      )
    )
  );

-- Log para confirmar
DO $$
BEGIN
  RAISE NOTICE 'Política RLS de UPDATE para leads atualizada com sucesso';
END $$;

