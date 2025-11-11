-- ✅ Migration: Fix message insert and create lead
-- Execute este script no Supabase SQL Editor

-- ✅ 1. CRIAR função segura para inserir mensagens (evita problemas de tipo)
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
    -- status não é incluído - usa DEFAULT 'SENT'::message_status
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
  
  RETURN QUERY SELECT v_message_id, v_direction, v_channel, v_contact_id;
END;
$$;

COMMENT ON FUNCTION insert_message_safe IS 'Função segura para inserir mensagens sem problemas de tipo com status. Usa DEFAULT para status.';

