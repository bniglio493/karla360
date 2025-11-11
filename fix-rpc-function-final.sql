-- SOLUÇÃO DEFINITIVA: Remover completamente a variável status e usar DEFAULT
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
  -- ✅ CRÍTICO: NÃO incluir campo status na lista de colunas
  -- Deixar o DEFAULT do banco fazer o trabalho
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
    -- NÃO incluir status - usa DEFAULT 'SENT'::message_status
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
    -- NÃO incluir status - usa DEFAULT
  )
  RETURNING messages.id, messages.direction, messages.channel, messages.contact_id
  INTO v_message_id, v_direction, v_channel, v_contact_id;
  
  -- ✅ Verificar se inseriu corretamente
  IF v_message_id IS NULL THEN
    RAISE EXCEPTION 'Falha ao inserir mensagem: message_id é NULL';
  END IF;
  
  -- ✅ Retornar dados da mensagem inserida
  RETURN QUERY SELECT v_message_id, v_direction, v_channel, v_contact_id;
  
EXCEPTION WHEN OTHERS THEN
  -- ✅ Lançar erro detalhado com contexto
  RAISE EXCEPTION 'Erro ao inserir mensagem [%]: %. SQLSTATE: %, SQLERRM: %', 
    SQLSTATE, SQLERRM, SQLSTATE, SQLERRM;
END;
$$;

COMMENT ON FUNCTION insert_message_safe IS 'Função segura para inserir mensagens. NÃO inclui campo status - deixa DEFAULT do banco fazer.';

