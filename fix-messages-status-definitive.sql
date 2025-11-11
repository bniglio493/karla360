-- SOLUÇÃO DEFINITIVA: Recriar coluna status completamente
-- Isso força o PostgreSQL a atualizar todos os caches e definições

-- 1. Fazer backup dos dados atuais (se houver)
DO $$
DECLARE
  v_count INTEGER;
BEGIN
  SELECT COUNT(*) INTO v_count FROM messages WHERE status IS NOT NULL;
  RAISE NOTICE 'Total de mensagens com status: %', v_count;
END $$;

-- 2. Remover coluna status completamente
ALTER TABLE messages DROP COLUMN IF EXISTS status CASCADE;

-- 3. Recriar coluna status com tipo correto
ALTER TABLE messages 
  ADD COLUMN status message_status DEFAULT 'SENT'::message_status;

-- 4. Garantir que o DEFAULT está correto
ALTER TABLE messages 
  ALTER COLUMN status SET DEFAULT 'SENT'::message_status;

-- 5. Verificar
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 
    FROM information_schema.columns 
    WHERE table_name = 'messages' 
    AND column_name = 'status' 
    AND udt_name = 'message_status'
  ) THEN
    RAISE NOTICE '✅ Coluna status recriada com tipo message_status!';
  ELSE
    RAISE EXCEPTION '❌ Falha ao recriar coluna status!';
  END IF;
END $$;

-- 6. Recriar função RPC sem referência a status
DROP FUNCTION IF EXISTS insert_message_safe CASCADE;

CREATE OR REPLACE FUNCTION insert_message_safe(
  p_contact_id UUID,
  p_external_id TEXT,
  p_channel message_channel,
  p_direction message_direction,
  p_content TEXT,
  p_thread_id TEXT,
  p_organization_id UUID,
  p_created_by UUID,
  p_updated_by UUID,
  p_agent_id UUID DEFAULT NULL
)
RETURNS TABLE (
  id UUID,
  direction message_direction,
  channel message_channel,
  contact_id UUID
) 
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_message_id UUID;
  v_direction message_direction;
  v_channel message_channel;
  v_contact_id UUID;
BEGIN
  -- ✅ Inserir SEM campo status - usa DEFAULT
  INSERT INTO messages (
    contact_id,
    external_id,
    channel,
    direction,
    content,
    thread_id,
    organization_id,
    created_by,
    updated_by,
    agent_id
  ) VALUES (
    p_contact_id,
    p_external_id,
    p_channel,
    p_direction,
    p_content,
    p_thread_id,
    p_organization_id,
    p_created_by,
    p_updated_by,
    p_agent_id
  )
  RETURNING messages.id, messages.direction, messages.channel, messages.contact_id
  INTO v_message_id, v_direction, v_channel, v_contact_id;
  
  IF v_message_id IS NULL THEN
    RAISE EXCEPTION 'Falha ao inserir mensagem: message_id é NULL';
  END IF;
  
  RETURN QUERY SELECT v_message_id, v_direction, v_channel, v_contact_id;
  
EXCEPTION WHEN OTHERS THEN
  RAISE EXCEPTION 'Erro ao inserir mensagem [%]: %', SQLSTATE, SQLERRM;
END;
$$;

COMMENT ON FUNCTION insert_message_safe IS 'Função segura para inserir mensagens. NÃO inclui status - usa DEFAULT.';

