-- Migration: 076_fix_lead_trigger_and_disconnect_whatsapp.sql
-- Description: 
-- 1. Corrige trigger de criação de leads para SEMPRE criar se tiver telefone OU email
-- 2. Adiciona trigger para desconectar WhatsApp quando agente é deletado
-- Date: 2025-11-05

-- ✅ 1. RECRIAR FUNÇÃO DE CRIAÇÃO DE LEADS COM LÓGICA CORRIGIDA
DROP TRIGGER IF EXISTS auto_create_lead_from_message_trigger ON messages;
DROP FUNCTION IF EXISTS auto_create_lead_from_message() CASCADE;

CREATE OR REPLACE FUNCTION auto_create_lead_from_message()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_contact contacts%ROWTYPE;
  v_lead_exists BOOLEAN;
  v_agent_is_active BOOLEAN := false;
  v_pipeline_stage TEXT;
  v_lead_source TEXT;
  v_org_id UUID;
  v_user_id UUID;
  v_has_phone BOOLEAN := false;
  v_has_email BOOLEAN := false;
BEGIN
  -- ✅ Log para debug
  RAISE NOTICE '[LEAD_TRIGGER] Iniciado - msg_id=% direction=% channel=% contact_id=%', 
    NEW.id, NEW.direction, NEW.channel, NEW.contact_id;
  
  -- ✅ Só processar mensagens INBOUND
  IF NEW.direction IS NULL OR NEW.direction::text != 'INBOUND' THEN
    RAISE NOTICE '[LEAD_TRIGGER] Ignorado - direction=%', NEW.direction;
    RETURN NEW;
  END IF;
  
  -- ✅ Buscar dados do contato
  BEGIN
    SELECT id, name, phone, email, organization_id, created_by, updated_by
    INTO v_contact
    FROM contacts
    WHERE id = NEW.contact_id;
    
    IF NOT FOUND THEN
      RAISE WARNING '[LEAD_TRIGGER] Contato não encontrado: contact_id=%', NEW.contact_id;
      RETURN NEW;
    END IF;
  EXCEPTION WHEN OTHERS THEN
    RAISE WARNING '[LEAD_TRIGGER] Erro ao buscar contato: %', SQLERRM;
    RETURN NEW;
  END;
  
  -- ✅ VERIFICAR SE TEM TELEFONE OU EMAIL (REGRAS: precisa ter pelo menos um)
  v_has_phone := (v_contact.phone IS NOT NULL AND v_contact.phone != '');
  v_has_email := (v_contact.email IS NOT NULL AND v_contact.email != '');
  
  IF NOT v_has_phone AND NOT v_has_email THEN
    RAISE WARNING '[LEAD_TRIGGER] Contato sem phone E sem email: contact_id=%', v_contact.id;
    RETURN NEW;
  END IF;
  
  RAISE NOTICE '[LEAD_TRIGGER] Contato válido - phone=% email=%', 
    CASE WHEN v_has_phone THEN 'SIM' ELSE 'NÃO' END,
    CASE WHEN v_has_email THEN 'SIM' ELSE 'NÃO' END;
  
  -- ✅ Obter organization_id
  v_org_id := COALESCE(v_contact.organization_id, NEW.organization_id);
  IF v_org_id IS NULL THEN
    RAISE WARNING '[LEAD_TRIGGER] Sem organization_id';
    RETURN NEW;
  END IF;
  
  -- ✅ Verificar se há agente IA ativo
  IF NEW.agent_id IS NOT NULL THEN
    BEGIN
      SELECT COALESCE(is_active, false) INTO v_agent_is_active
      FROM ai_agents
      WHERE id = NEW.agent_id
      LIMIT 1;
    EXCEPTION WHEN OTHERS THEN
      -- Ignorar erro ao verificar agente
      v_agent_is_active := false;
    END;
  END IF;
  
  -- ✅ Determinar pipeline_stage
  v_pipeline_stage := CASE 
    WHEN v_agent_is_active AND NEW.agent_id IS NOT NULL THEN 'new_ai'
    ELSE 'new'
  END;
  
  -- ✅ Determinar lead_source baseado no canal
  v_lead_source := CASE 
    WHEN NEW.channel::text = 'WHATSAPP' THEN 'whatsapp'
    WHEN NEW.channel::text = 'WHATSAPP_WEB' THEN 'whatsapp'
    WHEN NEW.channel::text = 'INSTAGRAM' THEN 'instagram'
    WHEN NEW.channel::text = 'MESSENGER' THEN 'messenger'
    WHEN NEW.channel::text = 'EMAIL' THEN 'email'
    WHEN NEW.channel::text = 'SMS' THEN 'sms'
    ELSE 'inbox'
  END;
  
  -- ✅ Obter user_id para created_by/updated_by
  v_user_id := COALESCE(
    NEW.created_by, 
    v_contact.created_by, 
    '00000000-0000-0000-0000-000000000004'::UUID
  );
  
  -- ✅ Verificar se lead já existe (por phone OU email OU contact_id)
  BEGIN
    SELECT EXISTS(
      SELECT 1 FROM leads
      WHERE (
        -- Verificar por telefone (se contato tem telefone)
        (v_has_phone AND phone_whatsapp IS NOT NULL AND phone_whatsapp = v_contact.phone)
        OR
        -- Verificar por email (se contato tem email)
        (v_has_email AND email IS NOT NULL AND email = v_contact.email)
        OR
        -- Verificar por contact_id
        contact_id = v_contact.id
      )
      AND organization_id = v_org_id
    ) INTO v_lead_exists;
  EXCEPTION WHEN OTHERS THEN
    v_lead_exists := false;
  END;
  
  IF v_lead_exists THEN
    RAISE NOTICE '[LEAD_TRIGGER] Lead já existe - contact_id=% phone=% email=%', 
      v_contact.id, 
      CASE WHEN v_has_phone THEN v_contact.phone ELSE 'N/A' END,
      CASE WHEN v_has_email THEN v_contact.email ELSE 'N/A' END;
    RETURN NEW;
  END IF;
  
  -- ✅ CRIAR LEAD (sempre que tiver telefone OU email)
  BEGIN
    INSERT INTO leads (
      organization_id,
      contact_id,
      source,
      lead_source,
      pipeline_stage,
      phone_whatsapp,
      email,
      full_name,
      created_by,
      updated_by,
      status
    ) VALUES (
      v_org_id,
      v_contact.id,
      'DIRECT',
      v_lead_source,
      v_pipeline_stage,
      CASE WHEN v_has_phone THEN v_contact.phone ELSE NULL END,
      CASE WHEN v_has_email THEN v_contact.email ELSE NULL END,
      COALESCE(v_contact.name, 'Sem nome'),
      v_user_id,
      v_user_id,
      'NEW'
    );
    
    RAISE NOTICE '[LEAD_TRIGGER] ✅ Lead criado! contact_id=% phone=% email=% stage=% source=%', 
      v_contact.id, 
      CASE WHEN v_has_phone THEN v_contact.phone ELSE 'N/A' END,
      CASE WHEN v_has_email THEN v_contact.email ELSE 'N/A' END,
      v_pipeline_stage, 
      v_lead_source;
  EXCEPTION WHEN OTHERS THEN
    RAISE WARNING '[LEAD_TRIGGER] ❌ Erro ao criar lead: % (SQLSTATE: %)', SQLERRM, SQLSTATE;
    RAISE WARNING '[LEAD_TRIGGER] Valores: org=% contact=% phone=% email=%', 
      v_org_id, v_contact.id, 
      CASE WHEN v_has_phone THEN v_contact.phone ELSE 'N/A' END,
      CASE WHEN v_has_email THEN v_contact.email ELSE 'N/A' END;
  END;
  
  RETURN NEW;
EXCEPTION WHEN OTHERS THEN
  RAISE WARNING '[LEAD_TRIGGER] ❌ Erro geral: %', SQLERRM;
  RETURN NEW;
END;
$$;

-- ✅ 2. RECRIAR TRIGGER DE CRIAÇÃO DE LEADS
CREATE TRIGGER auto_create_lead_from_message_trigger
  AFTER INSERT ON messages
  FOR EACH ROW
  WHEN (NEW.direction = 'INBOUND' OR NEW.direction IS NULL)
  EXECUTE FUNCTION auto_create_lead_from_message();

-- ✅ 3. CRIAR FUNÇÃO PARA DESCONECTAR WHATSAPP QUANDO AGENTE É DELETADO
CREATE OR REPLACE FUNCTION disconnect_whatsapp_on_agent_delete()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- ✅ Quando um agente é deletado, desativar todos os canais WhatsApp Web
  UPDATE ai_agent_channels
  SET 
    is_active = false,
    config = jsonb_set(
      COALESCE(config, '{}'::jsonb),
      '{isConnected}',
      'false'::jsonb
    ),
    updated_at = NOW(),
    updated_by = COALESCE(OLD.updated_by, '00000000-0000-0000-0000-000000000004'::UUID)
  WHERE agent_id = OLD.id
    AND channel_type = 'WHATSAPP_WEB';
  
  RAISE NOTICE '[AGENT_DELETE] ✅ Canais WhatsApp Web desativados para agente deletado: %', OLD.id;
  
  RETURN OLD;
EXCEPTION WHEN OTHERS THEN
  RAISE WARNING '[AGENT_DELETE] ❌ Erro ao desativar canais WhatsApp: %', SQLERRM;
  RETURN OLD;
END;
$$;

-- ✅ 4. CRIAR TRIGGER PARA DESCONECTAR WHATSAPP QUANDO AGENTE É DELETADO
DROP TRIGGER IF EXISTS trigger_disconnect_whatsapp_on_agent_delete ON ai_agents;
CREATE TRIGGER trigger_disconnect_whatsapp_on_agent_delete
  BEFORE DELETE ON ai_agents
  FOR EACH ROW
  EXECUTE FUNCTION disconnect_whatsapp_on_agent_delete();

-- ✅ 5. COMENTÁRIOS
COMMENT ON FUNCTION auto_create_lead_from_message() IS 'Cria automaticamente um lead quando uma nova mensagem INBOUND é recebida. REGRA: Precisa ter telefone OU email. Usa SECURITY DEFINER para contornar RLS.';
COMMENT ON FUNCTION disconnect_whatsapp_on_agent_delete() IS 'Desconecta automaticamente WhatsApp Web quando um agente IA é deletado, desativando todos os canais WhatsApp Web associados.';
COMMENT ON TRIGGER auto_create_lead_from_message_trigger ON messages IS 'Trigger que cria leads automaticamente no CRM quando mensagens INBOUND chegam no inbox.';
COMMENT ON TRIGGER trigger_disconnect_whatsapp_on_agent_delete ON ai_agents IS 'Trigger que desconecta WhatsApp Web automaticamente quando um agente é deletado.';

-- ✅ 6. VERIFICAR SE FOI CRIADO
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'auto_create_lead_from_message_trigger') THEN
    RAISE NOTICE '✅ Trigger auto_create_lead_from_message_trigger instalado!';
  ELSE
    RAISE WARNING '⚠️ Trigger não foi criado!';
  END IF;
  
  IF EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'trigger_disconnect_whatsapp_on_agent_delete') THEN
    RAISE NOTICE '✅ Trigger trigger_disconnect_whatsapp_on_agent_delete instalado!';
  ELSE
    RAISE WARNING '⚠️ Trigger de desconexão não foi criado!';
  END IF;
  
  IF EXISTS (SELECT 1 FROM pg_proc WHERE proname = 'auto_create_lead_from_message' AND prosecdef = true) THEN
    RAISE NOTICE '✅ Função auto_create_lead_from_message criada com SECURITY DEFINER!';
  ELSE
    RAISE WARNING '⚠️ Função não tem SECURITY DEFINER!';
  END IF;
END $$;

