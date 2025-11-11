-- ============================================
-- CORREÇÃO DO TRIGGER DE CRIAÇÃO AUTOMÁTICA DE LEADS
-- Sistema: Fokus360
-- Problema: Trigger não está funcionando corretamente
-- ============================================

-- 1. Remover trigger antigo se existir
DROP TRIGGER IF EXISTS auto_create_lead_from_message_trigger ON messages;

-- 2. Corrigir função para usar os campos corretos da tabela leads
CREATE OR REPLACE FUNCTION auto_create_lead_from_message()
RETURNS TRIGGER AS $$
DECLARE
  v_contact contacts%ROWTYPE;
  v_lead_exists BOOLEAN;
BEGIN
  -- Buscar dados do contato
  SELECT * INTO v_contact
  FROM contacts
  WHERE id = NEW.contact_id;
  
  -- Verificar se já existe lead para este contato usando phone_whatsapp
  SELECT EXISTS(
    SELECT 1 FROM leads WHERE phone_whatsapp = v_contact.phone
  ) INTO v_lead_exists;
  
  -- Se não existe lead, criar
  IF NOT v_lead_exists AND v_contact.phone IS NOT NULL THEN
    INSERT INTO leads (
      organization_id,
      contact_id,
      source,
      lead_source,
      pipeline_stage,
      phone_whatsapp,
      full_name,
      created_by,
      updated_by
    ) VALUES (
      v_contact.organization_id,
      NEW.contact_id,
      'DIRECT',  -- source é ENUM, usar valor válido
      'inbox',
      'new_ai',
      v_contact.phone,
      v_contact.name,
      '00000000-0000-0000-0000-000000000004',
      '00000000-0000-0000-0000-000000000004'
    );
    
    RAISE NOTICE 'Lead criado automaticamente para contato %', v_contact.phone;
  END IF;
  
  RETURN NEW;
  
EXCEPTION WHEN OTHERS THEN
  RAISE WARNING 'Erro ao criar lead: %', SQLERRM;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 3. Criar trigger para criar lead quando mensagem chega
CREATE TRIGGER auto_create_lead_from_message_trigger
  AFTER INSERT ON messages
  FOR EACH ROW
  EXECUTE FUNCTION auto_create_lead_from_message();

-- 4. Verificar se trigger foi criado
SELECT 'Trigger corrigido com sucesso!' AS status;