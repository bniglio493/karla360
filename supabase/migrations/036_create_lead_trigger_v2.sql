-- ============================================
-- Migration: 036_create_lead_trigger_v2.sql
-- Data: 2025-11-05
-- Descrição: Cria trigger NOVO do zero para criar leads automaticamente
-- ============================================
-- Este trigger foi criado do zero para resolver problemas de execução
-- Mantém a função antiga intacta para não quebrar o sistema existente
-- ============================================

-- Remover trigger antigo se existir (só para limpeza, mas mantemos função antiga)
DROP TRIGGER IF EXISTS auto_create_lead_from_message_trigger ON messages;

-- Criar função NOVA do zero
CREATE OR REPLACE FUNCTION auto_create_lead_from_message_v2()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_contact RECORD;
  v_lead_exists BOOLEAN;
  v_agent_is_active BOOLEAN := false;
  v_pipeline_stage TEXT;
  v_lead_source TEXT;
  v_organization_id UUID;
  v_created_by UUID;
  v_updated_by UUID;
BEGIN
  -- Log início
  RAISE NOTICE '[LEAD_TRIGGER_V2] ✅ Iniciado para message_id=% direction=% channel=%', 
    NEW.id, NEW.direction, NEW.channel;
  
  -- 1. VALIDAÇÃO: Só processar mensagens INBOUND
  IF NEW.direction IS NULL OR NEW.direction::text != 'INBOUND' THEN
    RAISE NOTICE '[LEAD_TRIGGER_V2] ⏭️ Ignorado - direction não é INBOUND: %', NEW.direction;
    RETURN NEW;
  END IF;
  
  -- 2. BUSCAR CONTATO
  BEGIN
    SELECT 
      id, name, phone, email, organization_id, created_by, updated_by
    INTO v_contact
    FROM contacts
    WHERE id = NEW.contact_id;
    
    IF NOT FOUND THEN
      RAISE WARNING '[LEAD_TRIGGER_V2] ❌ Contato não encontrado: contact_id=%', NEW.contact_id;
      RETURN NEW;
    END IF;
    
    RAISE NOTICE '[LEAD_TRIGGER_V2] ✅ Contato encontrado: id=% name=% phone=% email=%', 
      v_contact.id, v_contact.name, v_contact.phone, v_contact.email;
      
  EXCEPTION WHEN OTHERS THEN
    RAISE WARNING '[LEAD_TRIGGER_V2] ❌ Erro ao buscar contato: % (SQLSTATE: %)', SQLERRM, SQLSTATE;
    RETURN NEW;
  END;
  
  -- 3. VALIDAÇÃO: Contato precisa ter phone ou email
  IF (v_contact.phone IS NULL OR v_contact.phone = '') 
     AND (v_contact.email IS NULL OR v_contact.email = '') THEN
    RAISE WARNING '[LEAD_TRIGGER_V2] ❌ Contato sem phone e sem email, não criando lead';
    RETURN NEW;
  END IF;
  
  -- 4. DETERMINAR organization_id
  v_organization_id := COALESCE(v_contact.organization_id, NEW.organization_id);
  
  IF v_organization_id IS NULL THEN
    RAISE WARNING '[LEAD_TRIGGER_V2] ❌ organization_id não encontrado, não criando lead';
    RETURN NEW;
  END IF;
  
  RAISE NOTICE '[LEAD_TRIGGER_V2] ✅ Organization_id: %', v_organization_id;
  
  -- 5. VERIFICAR SE AGENTE ESTÁ ATIVO
  IF NEW.agent_id IS NOT NULL THEN
    BEGIN
      SELECT COALESCE(is_active, false) INTO v_agent_is_active
      FROM ai_agents
      WHERE id = NEW.agent_id;
      
      IF FOUND THEN
        RAISE NOTICE '[LEAD_TRIGGER_V2] ✅ Agente encontrado: id=% is_active=%', NEW.agent_id, v_agent_is_active;
      END IF;
    EXCEPTION WHEN OTHERS THEN
      RAISE WARNING '[LEAD_TRIGGER_V2] ⚠️ Erro ao verificar agente: %', SQLERRM;
    END;
  END IF;
  
  -- 6. DETERMINAR pipeline_stage
  IF v_agent_is_active AND NEW.agent_id IS NOT NULL THEN
    v_pipeline_stage := 'new_ai';
  ELSE
    v_pipeline_stage := 'new';
  END IF;
  
  RAISE NOTICE '[LEAD_TRIGGER_V2] ✅ Pipeline stage: % (agent_active: %)', v_pipeline_stage, v_agent_is_active;
  
  -- 7. DETERMINAR lead_source baseado no channel
  v_lead_source := CASE 
    WHEN NEW.channel::text = 'WHATSAPP' THEN 'whatsapp'
    WHEN NEW.channel::text = 'INSTAGRAM' THEN 'instagram'
    WHEN NEW.channel::text = 'MESSENGER' THEN 'messenger'
    WHEN NEW.channel::text = 'EMAIL' THEN 'email'
    WHEN NEW.channel::text = 'SMS' THEN 'sms'
    ELSE 'inbox'
  END;
  
  RAISE NOTICE '[LEAD_TRIGGER_V2] ✅ Lead source: % (channel: %)', v_lead_source, NEW.channel::text;
  
  -- 8. VERIFICAR SE LEAD JÁ EXISTE
  BEGIN
    SELECT EXISTS(
      SELECT 1
      FROM leads
      WHERE (
        -- Por phone_whatsapp (se existir a coluna e contato tiver phone)
        (phone_whatsapp IS NOT NULL AND v_contact.phone IS NOT NULL AND v_contact.phone != '' 
         AND phone_whatsapp = v_contact.phone)
        OR
        -- Por email (se existir a coluna e contato tiver email)
        (email IS NOT NULL AND v_contact.email IS NOT NULL AND v_contact.email != '' 
         AND email = v_contact.email)
        OR
        -- Por contact_id
        contact_id = v_contact.id
      )
      AND organization_id = v_organization_id
    ) INTO v_lead_exists;
    
    IF v_lead_exists THEN
      RAISE NOTICE '[LEAD_TRIGGER_V2] ℹ️ Lead já existe para este contato, não criando';
      RETURN NEW;
    END IF;
  EXCEPTION WHEN OTHERS THEN
    RAISE WARNING '[LEAD_TRIGGER_V2] ⚠️ Erro ao verificar lead existente: %', SQLERRM;
    -- Continuar mesmo com erro, tentar criar
  END;
  
  -- 9. DETERMINAR created_by e updated_by
  v_created_by := COALESCE(
    NEW.created_by, 
    v_contact.created_by, 
    '00000000-0000-0000-0000-000000000004'::UUID
  );
  
  v_updated_by := COALESCE(
    NEW.updated_by, 
    v_contact.updated_by, 
    '00000000-0000-0000-0000-000000000004'::UUID
  );
  
  RAISE NOTICE '[LEAD_TRIGGER_V2] ✅ User IDs: created_by=% updated_by=%', v_created_by, v_updated_by;
  
  -- 10. CRIAR LEAD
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
      updated_by
    ) VALUES (
      v_organization_id,
      v_contact.id,
      'DIRECT',
      v_lead_source,
      v_pipeline_stage,
      v_contact.phone,
      v_contact.email,
      v_contact.name,
      v_created_by,
      v_updated_by
    );
    
    RAISE NOTICE '[LEAD_TRIGGER_V2] ✅✅✅ Lead criado com SUCESSO! contact_id=% phone=% pipeline_stage=%', 
      v_contact.id, v_contact.phone, v_pipeline_stage;
      
  EXCEPTION WHEN OTHERS THEN
    RAISE WARNING '[LEAD_TRIGGER_V2] ❌❌❌ Erro ao criar lead: % (SQLSTATE: %)', SQLERRM, SQLSTATE;
    RAISE WARNING '[LEAD_TRIGGER_V2] Detalhes: org_id=% contact_id=% phone=% email=%', 
      v_organization_id, v_contact.id, v_contact.phone, v_contact.email;
    RAISE WARNING '[LEAD_TRIGGER_V2] Valores: source=DIRECT lead_source=% pipeline_stage=%', 
      v_lead_source, v_pipeline_stage;
  END;
  
  RETURN NEW;
  
EXCEPTION WHEN OTHERS THEN
  RAISE WARNING '[LEAD_TRIGGER_V2] ❌ Erro geral na função: % (SQLSTATE: %)', SQLERRM, SQLSTATE;
  RETURN NEW;
END;
$$;

-- Criar trigger SEM condição WHEN (sempre executa, verificação dentro da função)
CREATE TRIGGER auto_create_lead_from_message_v2_trigger
  AFTER INSERT ON messages
  FOR EACH ROW
  EXECUTE FUNCTION auto_create_lead_from_message_v2();

-- Comentários para documentação
COMMENT ON FUNCTION auto_create_lead_from_message_v2() IS 
  'Cria automaticamente um lead quando uma mensagem INBOUND é inserida. Versão 2 - Reescrita do zero para resolver problemas de execução. Usa SECURITY DEFINER para bypass RLS.';

-- Log de sucesso
DO $$
BEGIN
  RAISE NOTICE '✅ Migration 036 aplicada: Trigger V2 criado com sucesso!';
END $$;




