-- Migration: Fix message insert and ensure lead creation
-- Description: Cria função segura para inserir mensagens e garante que trigger crie leads
-- Date: 2025-11-06

-- ✅ 1. GARANTIR que coluna status está como message_status (não conversation_status)
DO $$
BEGIN
  -- Verificar e corrigir tipo se necessário
  IF EXISTS (
    SELECT 1 
    FROM information_schema.columns 
    WHERE table_name = 'messages' 
    AND column_name = 'status' 
    AND udt_name != 'message_status'
  ) THEN
    -- Alterar tipo para message_status
    ALTER TABLE messages 
      ALTER COLUMN status TYPE message_status 
      USING (
        CASE 
          WHEN status::text IN ('SENT', 'DELIVERED', 'READ', 'FAILED') THEN status::text::message_status
          ELSE 'SENT'::message_status
        END
      );
    
    -- Garantir default
    ALTER TABLE messages 
      ALTER COLUMN status SET DEFAULT 'SENT'::message_status;
    
    RAISE NOTICE '✅ Tipo da coluna status corrigido para message_status!';
  ELSE
    RAISE NOTICE '✅ Tipo da coluna status já está correto (message_status)!';
  END IF;
END $$;

-- ✅ 2. CRIAR função segura para inserir mensagens (evita problemas de tipo)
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

-- ✅ 3. VERIFICAR se trigger está ativo e funcionando
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_trigger 
    WHERE tgname = 'auto_create_lead_from_message_trigger'
    AND tgenabled = 'O'
  ) THEN
    RAISE NOTICE '✅ Trigger auto_create_lead_from_message_trigger está ATIVO!';
  ELSE
    RAISE WARNING '⚠️ Trigger auto_create_lead_from_message_trigger NÃO está ativo!';
  END IF;
END $$;

-- ✅ 4. VERIFICAR se função do trigger tem SECURITY DEFINER
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_proc 
    WHERE proname = 'auto_create_lead_from_message' 
    AND prosecdef = true
  ) THEN
    RAISE NOTICE '✅ Função auto_create_lead_from_message tem SECURITY DEFINER!';
  ELSE
    RAISE WARNING '⚠️ Função auto_create_lead_from_message NÃO tem SECURITY DEFINER!';
  END IF;
END $$;

