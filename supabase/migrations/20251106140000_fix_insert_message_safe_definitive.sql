-- ✅ MIGRATION: Fix insert_message_safe - Resolve erro de tipo conversation_status
-- Data: 2025-11-06
-- Problema: Erro "column "status" is of type conversation_status but expression is of type text"
-- Solução: Garantir que a função não tenta inserir status e que a coluna está com o tipo correto

-- ✅ 1. VERIFICAR e CORRIGIR tipo da coluna status (deve ser message_status, NÃO conversation_status)
DO $$
DECLARE
  current_type TEXT;
BEGIN
  -- Obter tipo atual da coluna
  SELECT udt_name INTO current_type
  FROM information_schema.columns
  WHERE table_name = 'messages'
    AND column_name = 'status';
  
  -- Se não for message_status, corrigir
  IF current_type != 'message_status' THEN
    RAISE NOTICE '⚠️ Tipo incorreto detectado: %. Corrigindo para message_status...', current_type;
    
    -- Remover DEFAULT temporariamente
    ALTER TABLE messages ALTER COLUMN status DROP DEFAULT;
    
    -- Converter tipo
    ALTER TABLE messages 
      ALTER COLUMN status TYPE message_status 
      USING (
        CASE 
          WHEN status::text IN ('SENT', 'DELIVERED', 'READ', 'FAILED') THEN status::text::message_status
          ELSE 'SENT'::message_status
        END
      );
    
    -- Restaurar DEFAULT
    ALTER TABLE messages 
      ALTER COLUMN status SET DEFAULT 'SENT'::message_status;
    
    RAISE NOTICE '✅ Tipo da coluna status corrigido para message_status!';
  ELSE
    RAISE NOTICE '✅ Tipo da coluna status já está correto (message_status)!';
  END IF;
END $$;

-- ✅ 2. RECRIAR função insert_message_safe garantindo que NÃO tenta inserir status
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
  RETURNING messages.id, messages.direction, messages.channel, messages.contact_id
  INTO v_message_id, v_direction, v_channel, v_contact_id;
  
  RETURN QUERY SELECT v_message_id, v_direction, v_channel, v_contact_id;
  
EXCEPTION WHEN OTHERS THEN
  -- Log do erro para debug
  RAISE WARNING 'Erro ao inserir mensagem: %', SQLERRM;
  -- Retornar valores vazios em caso de erro
  RETURN;
END;
$$;

COMMENT ON FUNCTION insert_message_safe IS 'Função segura para inserir mensagens. NÃO inclui coluna status - usa DEFAULT da tabela. Resolve erro de tipo conversation_status.';

-- ✅ 3. VERIFICAR se trigger de lead está ativo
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

