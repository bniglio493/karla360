-- Migration: Criar membership automaticamente quando uma organização for criada
-- Data: 22/10/2025
-- Descrição: Quando um usuário cria uma organização, automaticamente cria-se um membership com role OWNER

-- Função para criar membership automático
CREATE OR REPLACE FUNCTION auto_create_membership_on_org_creation()
RETURNS TRIGGER AS $$
BEGIN
  -- Inserir membership com role OWNER para o criador da organização
  INSERT INTO memberships (
    user_id,
    organization_id,
    role,
    created_by,
    updated_by,
    created_at,
    updated_at
  ) VALUES (
    NEW.created_by,
    NEW.id,
    'OWNER',
    NEW.created_by,
    NEW.created_by,
    NOW(),
    NOW()
  )
  ON CONFLICT (user_id, organization_id) DO NOTHING;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Remover trigger antigo se existir
DROP TRIGGER IF EXISTS trigger_auto_create_membership ON organizations;

-- Criar trigger
CREATE TRIGGER trigger_auto_create_membership
  AFTER INSERT ON organizations
  FOR EACH ROW
  EXECUTE FUNCTION auto_create_membership_on_org_creation();

-- Log de sucesso
DO $$
BEGIN
  RAISE NOTICE 'Trigger de criação automática de membership criado com sucesso!';
END $$;

