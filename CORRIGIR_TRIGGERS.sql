-- ============================================
-- CORREÇÃO COMPLETA DOS TRIGGERS
-- Execute este SQL no Supabase Studio SQL Editor
-- Isso vai corrigir TUDO sem perder nada
-- ============================================

-- ============================================
-- PARTE 1: Corrigir trigger de conversation
-- ============================================
CREATE OR REPLACE FUNCTION create_conversation_from_message()
RETURNS TRIGGER AS $$
DECLARE
    existing_conversation_id UUID;
    agent_id_for_conversation UUID;
BEGIN
    SELECT id INTO existing_conversation_id
    FROM conversations
    WHERE contact_id = NEW.contact_id
    ORDER BY last_activity DESC
    LIMIT 1;
    
    IF existing_conversation_id IS NULL THEN
        -- ✅ CORREÇÃO: Usar CAST para comparar tipos diferentes
        SELECT aac.agent_id INTO agent_id_for_conversation
        FROM ai_agent_channels aac
        WHERE aac.channel_type::text = NEW.channel::text
        AND aac.is_active = true
        AND aac.is_processing = false
        ORDER BY aac.last_activity ASC
        LIMIT 1;
        
        INSERT INTO conversations (
            contact_id, agent_id, status, priority, last_activity, created_by, updated_by
        ) VALUES (
            NEW.contact_id,
            agent_id_for_conversation,
            CASE WHEN agent_id_for_conversation IS NOT NULL THEN 'ai_handling'::conversation_status ELSE 'human_handling'::conversation_status END,
            'normal'::priority_level,
            NEW.created_at,
            COALESCE(NEW.created_by, '00000000-0000-0000-0000-000000000000'::UUID),
            COALESCE(NEW.created_by, '00000000-0000-0000-0000-000000000000'::UUID)
        );
    ELSE
        UPDATE conversations
        SET last_activity = NEW.created_at, updated_at = NOW(),
            updated_by = COALESCE(NEW.created_by, '00000000-0000-0000-0000-000000000000'::UUID)
        WHERE id = existing_conversation_id;
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_create_conversation_from_message ON messages;
CREATE TRIGGER trigger_create_conversation_from_message
    AFTER INSERT ON messages FOR EACH ROW
    EXECUTE FUNCTION create_conversation_from_message();

-- ============================================
-- PARTE 2: Garantir trigger de lead
-- ============================================
CREATE OR REPLACE FUNCTION auto_create_lead_from_message()
RETURNS TRIGGER AS $$
DECLARE
  v_contact contacts%ROWTYPE;
  v_lead_exists BOOLEAN;
BEGIN
  SELECT * INTO v_contact FROM contacts WHERE id = NEW.contact_id;
  
  SELECT EXISTS(
    SELECT 1 FROM leads 
    WHERE (
      phone_whatsapp = v_contact.phone 
      OR (v_contact.email IS NOT NULL AND email = v_contact.email)
      OR contact_id = v_contact.id
    )
      AND organization_id = COALESCE(v_contact.organization_id, NEW.organization_id)
  ) INTO v_lead_exists;
  
  IF NOT v_lead_exists AND (v_contact.phone IS NOT NULL OR v_contact.email IS NOT NULL) THEN
    INSERT INTO leads (
      organization_id, contact_id, source, lead_source, pipeline_stage,
      phone_whatsapp, email, full_name, created_by, updated_by
    ) VALUES (
      COALESCE(v_contact.organization_id, NEW.organization_id),
      NEW.contact_id,
      'DIRECT',
      CASE 
        WHEN NEW.channel::text = 'WHATSAPP' THEN 'whatsapp'
        WHEN NEW.channel::text = 'INSTAGRAM' THEN 'instagram'
        WHEN NEW.channel::text = 'MESSENGER' THEN 'messenger'
        WHEN NEW.channel::text = 'EMAIL' THEN 'email'
        WHEN NEW.channel::text = 'SMS' THEN 'sms'
        WHEN NEW.channel IS NULL THEN 'inbox'
        ELSE 'inbox'
      END,
      'new',
      v_contact.phone,
      v_contact.email,
      v_contact.name,
      COALESCE(NEW.created_by, '00000000-0000-0000-0000-000000000004'::UUID),
      COALESCE(NEW.updated_by, '00000000-0000-0000-0000-000000000004'::UUID)
    );
    RAISE NOTICE '✅ Lead criado automaticamente para contato %', v_contact.name;
  END IF;
  
  RETURN NEW;
EXCEPTION WHEN OTHERS THEN
  RAISE WARNING '⚠️ Erro ao criar lead: %', SQLERRM;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS auto_create_lead_from_message_trigger ON messages;
CREATE TRIGGER auto_create_lead_from_message_trigger
  AFTER INSERT ON messages
  FOR EACH ROW
  WHEN (NEW.direction = 'INBOUND' OR NEW.direction IS NULL)
  EXECUTE FUNCTION auto_create_lead_from_message();

-- ============================================
-- VERIFICAÇÃO FINAL
-- ============================================
SELECT 
  '✅ Trigger de conversation: ' || 
  CASE WHEN EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'trigger_create_conversation_from_message') 
    THEN 'INSTALADO' ELSE 'FALTANDO' END as status_conversation,
  '✅ Trigger de lead: ' ||
  CASE WHEN EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'auto_create_lead_from_message_trigger') 
    THEN 'INSTALADO' ELSE 'FALTANDO' END as status_lead;

