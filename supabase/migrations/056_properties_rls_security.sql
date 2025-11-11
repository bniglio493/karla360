-- =============================================
-- MIGRATION: Row Level Security (RLS) para Properties
-- Data: 2025-01-29
-- Descrição: Habilita RLS e cria políticas de segurança para tabela properties
-- =============================================

-- =============================================
-- PASSO 1: Habilitar RLS na tabela properties
-- =============================================

-- Verificar se RLS já está habilitado
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_tables 
    WHERE schemaname = 'public' 
    AND tablename = 'properties'
    AND rowsecurity = true
  ) THEN
    ALTER TABLE properties ENABLE ROW LEVEL SECURITY;
    RAISE NOTICE '✅ RLS habilitado na tabela properties';
  ELSE
    RAISE NOTICE 'ℹ️ RLS já está habilitado na tabela properties';
  END IF;
END $$;

-- =============================================
-- PASSO 2: Remover políticas antigas (se existirem)
-- =============================================

DROP POLICY IF EXISTS "Users can view properties in their organizations" ON properties;
DROP POLICY IF EXISTS "Users can insert properties in their organizations" ON properties;
DROP POLICY IF EXISTS "Users can update properties in their organizations" ON properties;
DROP POLICY IF EXISTS "Users can delete properties in their organizations" ON properties;
DROP POLICY IF EXISTS "Service role can manage all properties" ON properties;

-- =============================================
-- PASSO 3: Criar políticas RLS
-- =============================================

-- Policy: Usuários podem visualizar propriedades de suas organizações
-- Inclui propriedades próprias e compartilhadas
CREATE POLICY "Users can view properties in their organizations" 
ON properties FOR SELECT 
USING (
  -- Propriedade pertence à organização do usuário
  organization_id IN (
    SELECT organization_id 
    FROM memberships 
    WHERE user_id = auth.uid() 
    AND is_active = true
  )
  OR
  -- Propriedade compartilhada com a organização do usuário
  id IN (
    SELECT property_id 
    FROM property_shares 
    WHERE shared_with_organization_id IN (
      SELECT organization_id 
      FROM memberships 
      WHERE user_id = auth.uid() 
      AND is_active = true
    )
    AND status = 'active'
  )
);

-- Policy: Usuários podem inserir propriedades em suas organizações
CREATE POLICY "Users can insert properties in their organizations" 
ON properties FOR INSERT 
WITH CHECK (
  organization_id IN (
    SELECT organization_id 
    FROM memberships 
    WHERE user_id = auth.uid() 
    AND is_active = true
  )
  AND
  created_by = auth.uid()
);

-- Policy: Usuários podem atualizar propriedades de suas organizações
-- OU propriedades compartilhadas com permissão de edição
CREATE POLICY "Users can update properties in their organizations" 
ON properties FOR UPDATE 
USING (
  -- Propriedade pertence à organização do usuário
  (
    organization_id IN (
      SELECT organization_id 
      FROM memberships 
      WHERE user_id = auth.uid() 
      AND is_active = true
    )
  )
  OR
  -- Propriedade compartilhada com permissão de edição
  (
    id IN (
      SELECT property_id 
      FROM property_shares 
      WHERE shared_with_organization_id IN (
        SELECT organization_id 
        FROM memberships 
        WHERE user_id = auth.uid() 
        AND is_active = true
      )
      AND status = 'active'
      AND (permissions->>'edit')::boolean = true
    )
  )
)
WITH CHECK (
  -- Garantir que não pode mudar organization_id
  organization_id = (
    SELECT organization_id 
    FROM properties 
    WHERE id = properties.id
  )
);

-- Policy: Usuários podem deletar propriedades de suas organizações
-- Apenas propriedades próprias (não compartilhadas)
CREATE POLICY "Users can delete properties in their organizations" 
ON properties FOR DELETE 
USING (
  organization_id IN (
    SELECT organization_id 
    FROM memberships 
    WHERE user_id = auth.uid() 
    AND is_active = true
  )
  AND
  -- Apenas se não estiver compartilhada (ou se for o dono original)
  (
    NOT is_shared 
    OR 
    original_organization_id IN (
      SELECT organization_id 
      FROM memberships 
      WHERE user_id = auth.uid() 
      AND is_active = true
    )
  )
);

-- =============================================
-- PASSO 4: Política para service role (para uso em APIs server-side)
-- =============================================

-- Permitir que service role gerencie todas as propriedades
-- Isso é necessário para APIs que usam createServiceClient()
-- IMPORTANTE: As APIs devem validar autenticação antes de usar service role
CREATE POLICY "Service role can manage all properties" 
ON properties 
FOR ALL 
TO service_role
USING (true)
WITH CHECK (true);

-- =============================================
-- PASSO 5: Índices para performance
-- =============================================

-- Criar índices para melhorar performance das queries RLS
CREATE INDEX IF NOT EXISTS idx_properties_org_active 
ON properties(organization_id, is_active) 
WHERE is_active = true;

CREATE INDEX IF NOT EXISTS idx_properties_shared 
ON properties(is_shared) 
WHERE is_shared = true;

-- =============================================
-- PASSO 6: Comentários para documentação
-- =============================================

COMMENT ON POLICY "Users can view properties in their organizations" ON properties IS 
'Permite que usuários vejam propriedades de suas organizações e propriedades compartilhadas';

COMMENT ON POLICY "Users can insert properties in their organizations" ON properties IS 
'Permite que usuários criem propriedades em suas organizações';

COMMENT ON POLICY "Users can update properties in their organizations" ON properties IS 
'Permite que usuários atualizem propriedades de suas organizações ou propriedades compartilhadas com permissão de edição';

COMMENT ON POLICY "Users can delete properties in their organizations" ON properties IS 
'Permite que usuários deletem propriedades de suas organizações (apenas não compartilhadas ou se for o dono original)';

-- =============================================
-- FIM DA MIGRATION
-- =============================================

DO $$
BEGIN
  RAISE NOTICE '✅ RLS configurado com sucesso para tabela properties!';
  RAISE NOTICE '📋 Políticas criadas:';
  RAISE NOTICE '   - SELECT: Usuários podem ver propriedades de suas organizações';
  RAISE NOTICE '   - INSERT: Usuários podem criar propriedades em suas organizações';
  RAISE NOTICE '   - UPDATE: Usuários podem atualizar propriedades de suas organizações';
  RAISE NOTICE '   - DELETE: Usuários podem deletar propriedades de suas organizações';
END $$;

