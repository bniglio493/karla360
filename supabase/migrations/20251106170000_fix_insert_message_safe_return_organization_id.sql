-- ✅ MIGRATION: Fix insert_message_safe para retornar organization_id
-- Data: 2025-11-06
-- Problema: RPC não retorna organization_id, causando erro "Mensagem inserida SEM organization_id!"
-- Solução: Adicionar organization_id ao RETURNS TABLE e ao RETURN QUERY

-- ✅ DROPAR função existente primeiro (não pode mudar tipo de retorno)
DROP FUNCTION IF EXISTS insert_message_safe(UUID, TEXT, message_channel, message_direction, TEXT, TEXT, UUID, UUID, UUID, UUID);

-- ✅ RECRIAR função insert_message_safe para retornar organization_id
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
  contact_id UUID,
  organization_id UUID  -- ✅ ADICIONAR organization_id ao retorno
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
  v_organization_id UUID;  -- ✅ ADICIONAR variável para organization_id
BEGIN
  -- ✅ CRÍTICO: NÃO incluir coluna status no INSERT
  -- A coluna status tem DEFAULT 'SENT'::message_status e será preenchida automaticamente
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
    -- ✅ status NÃO é incluído - usa DEFAULT 'SENT'::message_status da tabela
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
  RETURNING messages.id, messages.direction, messages.channel, messages.contact_id, messages.organization_id  -- ✅ ADICIONAR organization_id
  INTO v_message_id, v_direction, v_channel, v_contact_id, v_organization_id;  -- ✅ ADICIONAR v_organization_id
  
  RETURN QUERY SELECT v_message_id, v_direction, v_channel, v_contact_id, v_organization_id;  -- ✅ ADICIONAR v_organization_id
  
EXCEPTION WHEN OTHERS THEN
  -- Log do erro para debug
  RAISE WARNING 'Erro ao inserir mensagem: %', SQLERRM;
  -- Retornar valores vazios em caso de erro
  RETURN;
END;
$$;

COMMENT ON FUNCTION insert_message_safe IS 'Função segura para inserir mensagens. Retorna id, direction, channel, contact_id E organization_id. NÃO inclui coluna status - usa DEFAULT da tabela.';

