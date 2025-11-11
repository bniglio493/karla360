-- Migration: 077_fix_contact_creation_logic.sql
-- Description: Ajusta trigger de criação de leads para funcionar mesmo quando mensagem não tem contact_id
--              (para casos onde contato não pode ser criado por falta de nome + email + telefone)
-- Date: 2025-11-05

-- ✅ 1. ATUALIZAR FUNÇÃO DE CRIAÇÃO DE LEADS PARA FUNCIONAR SEM CONTATO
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
  v_phone TEXT := NULL;
  v_email TEXT := NULL;
  v_name TEXT := NULL;
  v_contact_id UUID := NULL;
BEGIN
  -- ✅ Log para debug
  RAISE NOTICE '[LEAD_TRIGGER] Iniciado - msg_id=% direction=% channel=% contact_id=%', 
    NEW.id, NEW.direction, NEW.channel, NEW.contact_id;
  
  -- ✅ Só processar mensagens INBOUND
  IF NEW.direction IS NULL OR NEW.direction::text != 'INBOUND' THEN
    RAISE NOTICE '[LEAD_TRIGGER] Ignorado - direction=%', NEW.direction;
    RETURN NEW;
  END IF;
  
  -- ✅ Tentar buscar dados do contato (se existir)
  IF NEW.contact_id IS NOT NULL THEN
    BEGIN
      SELECT id, name, phone, email, organization_id, created_by, updated_by
      INTO v_contact
      FROM contacts
      WHERE id = NEW.contact_id;
      
      IF FOUND THEN
        v_phone := v_contact.phone;
        v_email := v_contact.email;
        v_name := v_contact.name;
        v_contact_id := v_contact.id;
        v_org_id := COALESCE(v_contact.organization_id, NEW.organization_id);
        v_user_id := COALESCE(NEW.created_by, v_contact.created_by, '00000000-0000-0000-0000-000000000004'::UUID);
      ELSE
        RAISE WARNING '[LEAD_TRIGGER] Contato não encontrado: contact_id=%', NEW.contact_id;
        -- Continuar sem contato, tentar extrair dados da mensagem
        v_org_id := NEW.organization_id;
        v_user_id := COALESCE(NEW.created_by, '00000000-0000-0000-0000-000000000004'::UUID);
      END IF;
    EXCEPTION WHEN OTHERS THEN
      RAISE WARNING '[LEAD_TRIGGER] Erro ao buscar contato: %', SQLERRM;
      -- Continuar sem contato
      v_org_id := NEW.organization_id;
      v_user_id := COALESCE(NEW.created_by, '00000000-0000-0000-0000-000000000004'::UUID);
    END;
  ELSE
    -- Mensagem sem contact_id, tentar extrair dados do thread_id ou outras fontes
    v_org_id := NEW.organization_id;
    v_user_id := COALESCE(NEW.created_by, '00000000-0000-0000-0000-000000000004'::UUID);
    
    -- Tentar extrair telefone do thread_id se parecer um número
    IF NEW.thread_id IS NOT NULL AND NEW.thread_id ~ '^[+]?[0-9]{10,15}$' THEN
      v_phone := NEW.thread_id;
    END IF;
  END IF;
  
  -- ✅ VERIFICAR SE TEM TELEFONE OU EMAIL (REGRAS: precisa ter pelo menos um)
  v_has_phone := (v_phone IS NOT NULL AND v_phone != '');
  v_has_email := (v_email IS NOT NULL AND v_email != '');
  
  IF NOT v_has_phone AND NOT v_has_email THEN
    RAISE WARNING '[LEAD_TRIGGER] Sem phone E sem email - não pode criar lead';
    RETURN NEW;
  END IF;
  
  RAISE NOTICE '[LEAD_TRIGGER] Dados válidos - phone=% email=% name=%', 
    CASE WHEN v_has_phone THEN v_phone ELSE 'N/A' END,
    CASE WHEN v_has_email THEN v_email ELSE 'N/A' END,
    COALESCE(v_name, 'Sem nome');
  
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
  
  -- ✅ Verificar se lead já existe (por telefone OU email OU contact_id)
  BEGIN
    SELECT EXISTS(
      SELECT 1 FROM leads
      WHERE (
        -- Verificar por telefone (se temos telefone)
        (v_has_phone AND phone_whatsapp IS NOT NULL AND phone_whatsapp = v_phone)
        OR
        -- Verificar por email (se temos email)
        (v_has_email AND email IS NOT NULL AND email = v_email)
        OR
        -- Verificar por contact_id (se temos contact_id)
        (v_contact_id IS NOT NULL AND contact_id = v_contact_id)
      )
      AND organization_id = v_org_id
    ) INTO v_lead_exists;
  EXCEPTION WHEN OTHERS THEN
    v_lead_exists := false;
  END;
  
  IF v_lead_exists THEN
    RAISE NOTICE '[LEAD_TRIGGER] Lead já existe - phone=% email=%', 
      CASE WHEN v_has_phone THEN v_phone ELSE 'N/A' END,
      CASE WHEN v_has_email THEN v_email ELSE 'N/A' END;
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
      v_contact_id,  -- Pode ser NULL se não tiver contato completo
      'DIRECT',
      v_lead_source,
      v_pipeline_stage,
      CASE WHEN v_has_phone THEN v_phone ELSE NULL END,
      CASE WHEN v_has_email THEN v_email ELSE NULL END,
      COALESCE(v_name, 'Sem nome'),
      v_user_id,
      v_user_id,
      'NEW'
    );
    
    RAISE NOTICE '[LEAD_TRIGGER] ✅ Lead criado! phone=% email=% stage=% source=%', 
      CASE WHEN v_has_phone THEN v_phone ELSE 'N/A' END,
      CASE WHEN v_has_email THEN v_email ELSE 'N/A' END,
      v_pipeline_stage, 
      v_lead_source;
  EXCEPTION WHEN OTHERS THEN
    RAISE WARNING '[LEAD_TRIGGER] ❌ Erro ao criar lead: % (SQLSTATE: %)', SQLERRM, SQLSTATE;
    RAISE WARNING '[LEAD_TRIGGER] Valores: org=% phone=% email=%', 
      v_org_id, 
      CASE WHEN v_has_phone THEN v_phone ELSE 'N/A' END,
      CASE WHEN v_has_email THEN v_email ELSE 'N/A' END;
  END;
  
  RETURN NEW;
EXCEPTION WHEN OTHERS THEN
  RAISE WARNING '[LEAD_TRIGGER] ❌ Erro geral: %', SQLERRM;
  RETURN NEW;
END;
$$;

-- ✅ 2. RECRIAR TRIGGER
CREATE TRIGGER auto_create_lead_from_message_trigger
  AFTER INSERT ON messages
  FOR EACH ROW
  WHEN (NEW.direction = 'INBOUND' OR NEW.direction IS NULL)
  EXECUTE FUNCTION auto_create_lead_from_message();

-- ✅ 3. COMENTÁRIOS
COMMENT ON FUNCTION auto_create_lead_from_message() IS 'Cria automaticamente um lead quando uma nova mensagem INBOUND é recebida. REGRA: Precisa ter telefone OU email. Funciona mesmo sem contato completo (nome + email + telefone).';
COMMENT ON TRIGGER auto_create_lead_from_message_trigger ON messages IS 'Trigger que cria leads automaticamente no CRM quando mensagens INBOUND chegam no inbox.';

-- ✅ 4. VERIFICAR SE FOI CRIADO
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'auto_create_lead_from_message_trigger') THEN
    RAISE NOTICE '✅ Trigger auto_create_lead_from_message_trigger instalado!';
  ELSE
    RAISE WARNING '⚠️ Trigger não foi criado!';
  END IF;
END $$;

