-- Migration: 074_fix_lead_trigger_security.sql
-- Description: Corrige trigger de criação automática de leads para usar SECURITY DEFINER e garantir que funcione com RLS
-- Date: 2025-11-05

-- ✅ 1. Remover trigger e função antiga
DROP TRIGGER IF EXISTS auto_create_lead_from_message_trigger ON messages;
DROP FUNCTION IF EXISTS auto_create_lead_from_message() CASCADE;

-- ✅ 2. Criar função com SECURITY DEFINER para contornar RLS
CREATE OR REPLACE FUNCTION auto_create_lead_from_message()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER  -- ✅ CRÍTICO: Permite que o trigger funcione mesmo com RLS habilitado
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
  
  -- ✅ Verificar se contato tem phone ou email
  IF (v_contact.phone IS NULL OR v_contact.phone = '') 
     AND (v_contact.email IS NULL OR v_contact.email = '') THEN
    RAISE WARNING '[LEAD_TRIGGER] Contato sem phone/email: contact_id=%', v_contact.id;
    RETURN NEW;
  END IF;
  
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
  
  -- ✅ Verificar se lead já existe
  BEGIN
    SELECT EXISTS(
      SELECT 1 FROM leads
      WHERE (
        (phone_whatsapp IS NOT NULL AND phone_whatsapp = v_contact.phone)
        OR (email IS NOT NULL AND email = v_contact.email)
        OR contact_id = v_contact.id
      )
      AND organization_id = v_org_id
    ) INTO v_lead_exists;
  EXCEPTION WHEN OTHERS THEN
    v_lead_exists := false;
  END;
  
  IF v_lead_exists THEN
    RAISE NOTICE '[LEAD_TRIGGER] Lead já existe - contact_id=% phone=%', v_contact.id, v_contact.phone;
    RETURN NEW;
  END IF;
  
  -- ✅ Criar lead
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
      v_contact.phone,
      v_contact.email,
      v_contact.name,
      v_user_id,
      v_user_id,
      'NEW'  -- ✅ Status inicial
    );
    
    RAISE NOTICE '[LEAD_TRIGGER] ✅ Lead criado! contact_id=% phone=% email=% stage=% source=%', 
      v_contact.id, v_contact.phone, v_contact.email, v_pipeline_stage, v_lead_source;
  EXCEPTION WHEN OTHERS THEN
    RAISE WARNING '[LEAD_TRIGGER] ❌ Erro ao criar lead: % (SQLSTATE: %)', SQLERRM, SQLSTATE;
    RAISE WARNING '[LEAD_TRIGGER] Valores: org=% contact=% phone=% email=%', 
      v_org_id, v_contact.id, v_contact.phone, v_contact.email;
  END;
  
  RETURN NEW;
EXCEPTION WHEN OTHERS THEN
  RAISE WARNING '[LEAD_TRIGGER] ❌ Erro geral: %', SQLERRM;
  RETURN NEW;
END;
$$;

-- ✅ 3. Criar trigger
CREATE TRIGGER auto_create_lead_from_message_trigger
  AFTER INSERT ON messages
  FOR EACH ROW
  WHEN (NEW.direction = 'INBOUND' OR NEW.direction IS NULL)
  EXECUTE FUNCTION auto_create_lead_from_message();

-- ✅ 4. Comentários
COMMENT ON FUNCTION auto_create_lead_from_message() IS 'Cria automaticamente um lead quando uma nova mensagem INBOUND é recebida. Usa SECURITY DEFINER para contornar RLS. Se a mensagem tem agent_id ativo, cria lead em "new_ai", senão cria em "new".';
COMMENT ON TRIGGER auto_create_lead_from_message_trigger ON messages IS 'Trigger que executa auto_create_lead_from_message() após inserção de mensagens INBOUND. Cria leads automaticamente no CRM.';

-- ✅ 5. Verificar se foi criado
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'auto_create_lead_from_message_trigger') THEN
    RAISE NOTICE '✅ Trigger auto_create_lead_from_message_trigger instalado com sucesso!';
  ELSE
    RAISE WARNING '⚠️ Trigger não foi criado!';
  END IF;
  
  IF EXISTS (SELECT 1 FROM pg_proc WHERE proname = 'auto_create_lead_from_message' AND prosecdef = true) THEN
    RAISE NOTICE '✅ Função auto_create_lead_from_message criada com SECURITY DEFINER!';
  ELSE
    RAISE WARNING '⚠️ Função não tem SECURITY DEFINER!';
  END IF;
END $$;

