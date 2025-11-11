-- ============================================
-- FIX: Corrigir erro de signup de usuários
-- Problema: Trigger tentando inserir coluna "role" que não existe
-- Solução: Remover coluna role da public.users (role está em memberships)
-- ============================================

-- 1. Remover coluna role se existir (role deve estar em memberships, não em users)
DO $$ 
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.columns 
             WHERE table_schema = 'public' AND table_name = 'users' AND column_name = 'role') THEN
    ALTER TABLE public.users DROP COLUMN role;
  END IF;
END $$;

-- 2. Garantir que a função handle_new_user NÃO tenta inserir role
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
  org_id UUID;
  default_org_id UUID := '00000000-0000-0000-0000-000000000001';
BEGIN
  -- Inserir/atualizar usuário na tabela public.users
  INSERT INTO public.users (
    id, 
    email, 
    full_name, 
    avatar_url,
    phone,
    created_at, 
    updated_at,
    is_active
  )
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email),
    NEW.raw_user_meta_data->>'avatar_url',
    NEW.raw_user_meta_data->>'phone',
    NEW.created_at,
    NEW.updated_at,
    true
  )
  ON CONFLICT (id) DO UPDATE SET
    email = EXCLUDED.email,
    full_name = EXCLUDED.full_name,
    avatar_url = EXCLUDED.avatar_url,
    phone = EXCLUDED.phone,
    updated_at = EXCLUDED.updated_at;
  
  -- Criar membership padrão se não existir
  -- Usar organization_id do metadata ou organização padrão
  org_id := COALESCE(
    (NEW.raw_user_meta_data->>'organization_id')::UUID,
    default_org_id
  );
  
  -- Inserir membership se não existir
  INSERT INTO public.memberships (
    organization_id,
    user_id,
    role,
    created_by,
    updated_by,
    is_active
  )
  VALUES (
    org_id,
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'role', 'CORRETOR')::user_role,
    NEW.id,
    NEW.id,
    true
  )
  ON CONFLICT (organization_id, user_id) DO NOTHING;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 3. Garantir que o trigger existe e está ativo
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT OR UPDATE ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 4. Criar função auxiliar para obter role do usuário
CREATE OR REPLACE FUNCTION public.get_user_role(user_id UUID, org_id UUID DEFAULT NULL)
RETURNS TEXT AS $$
DECLARE
  user_role TEXT;
BEGIN
  -- Se org_id não for fornecido, pegar a primeira organização do usuário
  IF org_id IS NULL THEN
    SELECT organization_id INTO org_id
    FROM public.memberships
    WHERE memberships.user_id = get_user_role.user_id
    AND is_active = true
    LIMIT 1;
  END IF;
  
  -- Buscar role na membership
  SELECT role::TEXT INTO user_role
  FROM public.memberships
  WHERE memberships.user_id = get_user_role.user_id
    AND organization_id = COALESCE(get_user_role.org_id, memberships.organization_id)
    AND is_active = true
  LIMIT 1;
  
  RETURN COALESCE(user_role, 'CORRETOR');
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 5. Comentário para referência
COMMENT ON FUNCTION public.get_user_role IS 'Retorna o role do usuário em uma organização. Se org_id não for fornecido, retorna o role da primeira organização ativa.';

-- 6. Garantir que organization_id padrão existe
INSERT INTO public.organizations (
  id,
  name,
  is_active,
  trial_ends_at,
  subscription_status
)
VALUES (
  '00000000-0000-0000-0000-000000000001',
  'Organização Padrão',
  true,
  NOW() + INTERVAL '30 days',
  'TRIAL'
)
ON CONFLICT (id) DO NOTHING;

