-- =============================================
-- MIGRATION: Sistema de Compartilhamento de Propriedades
-- Data: 2025-01-XX
-- Descrição: Adiciona suporte para rastrear corretor original e compartilhar propriedades
-- =============================================

-- =============================================
-- PASSO 1: Adicionar campos na tabela properties
-- =============================================

-- Adicionar campos para rastrear corretor e organização original
ALTER TABLE properties 
ADD COLUMN IF NOT EXISTS original_agent_id UUID REFERENCES users(id) ON DELETE SET NULL,
ADD COLUMN IF NOT EXISTS original_organization_id UUID REFERENCES organizations(id) ON DELETE SET NULL,
ADD COLUMN IF NOT EXISTS is_shared BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS sharing_enabled BOOLEAN DEFAULT false;

-- Comentários para documentação
COMMENT ON COLUMN properties.original_agent_id IS 'ID do corretor que criou a propriedade originalmente';
COMMENT ON COLUMN properties.original_organization_id IS 'ID da organização onde a propriedade foi criada';
COMMENT ON COLUMN properties.is_shared IS 'Indica se a propriedade está compartilhada com outras organizações';
COMMENT ON COLUMN properties.sharing_enabled IS 'Permite que a propriedade seja compartilhada';

-- Índices para performance
CREATE INDEX IF NOT EXISTS idx_properties_original_agent ON properties(original_agent_id);
CREATE INDEX IF NOT EXISTS idx_properties_original_org ON properties(original_organization_id);
CREATE INDEX IF NOT EXISTS idx_properties_is_shared ON properties(is_shared);

-- =============================================
-- PASSO 2: Criar tabela de compartilhamentos
-- =============================================

CREATE TABLE IF NOT EXISTS property_shares (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id UUID NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
  
  -- Para onde está sendo compartilhado
  shared_with_organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  shared_with_user_id UUID REFERENCES users(id) ON DELETE SET NULL, -- Opcional: compartilhar com corretor específico
  
  -- Quem compartilhou
  shared_by_user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  shared_by_organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  
  -- Status e permissões
  status VARCHAR(50) DEFAULT 'active' CHECK (status IN ('active', 'pending', 'rejected', 'revoked')),
  permissions JSONB DEFAULT '{"view": true, "edit": false, "delete": false}'::jsonb,
  
  -- Metadata
  notes TEXT,
  expires_at TIMESTAMP WITH TIME ZONE,
  
  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  
  -- Constraints
  UNIQUE(property_id, shared_with_organization_id, shared_with_user_id)
);

-- Índices para performance
CREATE INDEX IF NOT EXISTS idx_property_shares_property ON property_shares(property_id);
CREATE INDEX IF NOT EXISTS idx_property_shares_shared_with_org ON property_shares(shared_with_organization_id);
CREATE INDEX IF NOT EXISTS idx_property_shares_shared_with_user ON property_shares(shared_with_user_id);
CREATE INDEX IF NOT EXISTS idx_property_shares_status ON property_shares(status);

-- Trigger para atualizar updated_at
CREATE OR REPLACE FUNCTION update_property_shares_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_property_shares_updated_at
  BEFORE UPDATE ON property_shares
  FOR EACH ROW
  EXECUTE FUNCTION update_property_shares_updated_at();

-- =============================================
-- PASSO 3: Atualizar propriedades existentes
-- =============================================

-- Para propriedades existentes, definir original_agent_id e original_organization_id
-- baseado em created_by e organization_id
UPDATE properties 
SET 
  original_agent_id = created_by,
  original_organization_id = organization_id
WHERE original_agent_id IS NULL;

-- =============================================
-- PASSO 4: RLS Policies para property_shares
-- =============================================

ALTER TABLE property_shares ENABLE ROW LEVEL SECURITY;

-- Policy: Usuários podem ver compartilhamentos de propriedades de suas organizações
CREATE POLICY "Users can view property shares in their organizations" ON property_shares
  FOR SELECT USING (
    shared_by_organization_id IN (
      SELECT organization_id FROM memberships 
      WHERE user_id = auth.uid() AND is_active = true
    )
    OR
    shared_with_organization_id IN (
      SELECT organization_id FROM memberships 
      WHERE user_id = auth.uid() AND is_active = true
    )
  );

-- Policy: Agentes podem criar compartilhamentos
CREATE POLICY "Agents can create property shares" ON property_shares
  FOR INSERT WITH CHECK (
    shared_by_user_id = auth.uid()
    AND shared_by_organization_id IN (
      SELECT organization_id FROM memberships 
      WHERE user_id = auth.uid() 
      AND role IN ('OWNER', 'ADMIN', 'AGENT')
      AND is_active = true
    )
  );

-- Policy: Agentes podem atualizar seus próprios compartilhamentos
CREATE POLICY "Agents can update their property shares" ON property_shares
  FOR UPDATE USING (
    shared_by_user_id = auth.uid()
    AND shared_by_organization_id IN (
      SELECT organization_id FROM memberships 
      WHERE user_id = auth.uid() 
      AND role IN ('OWNER', 'ADMIN', 'AGENT')
      AND is_active = true
    )
  );

-- Policy: Agentes podem revogar seus próprios compartilhamentos
CREATE POLICY "Agents can revoke their property shares" ON property_shares
  FOR DELETE USING (
    shared_by_user_id = auth.uid()
    AND shared_by_organization_id IN (
      SELECT organization_id FROM memberships 
      WHERE user_id = auth.uid() 
      AND role IN ('OWNER', 'ADMIN', 'AGENT')
      AND is_active = true
    )
  );

-- =============================================
-- PASSO 5: Função helper para verificar compartilhamento
-- =============================================

CREATE OR REPLACE FUNCTION property_is_shared_with_org(
  p_property_id UUID,
  p_organization_id UUID
)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM property_shares
    WHERE property_id = p_property_id
    AND shared_with_organization_id = p_organization_id
    AND status = 'active'
    AND (expires_at IS NULL OR expires_at > NOW())
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

COMMENT ON FUNCTION property_is_shared_with_org IS 'Verifica se uma propriedade está compartilhada com uma organização específica';

