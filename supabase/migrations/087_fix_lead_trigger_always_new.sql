-- Migration: 087_fix_lead_trigger_always_new.sql
-- Description: Restaura trigger simples que funcionava no sábado (05/11), SEMPRE criando leads em "new" (Novos Leads Manual)
--              Baseado na migration 20251105175842_restore_simple_lead_trigger.sql
-- Date: 2025-11-05

-- ✅ 1. GARANTIR QUE contact_id É NOT NULL (como era antes e funcionava)
ALTER TABLE messages 
  ALTER COLUMN contact_id SET NOT NULL;

-- ✅ 2. RESTAURAR FOREIGN KEY com ON DELETE CASCADE (como era originalmente)
ALTER TABLE messages 
  DROP CONSTRAINT IF EXISTS messages_contact_id_fkey;

ALTER TABLE messages 
  ADD CONSTRAINT messages_contact_id_fkey 
  FOREIGN KEY (contact_id) 
  REFERENCES contacts(id) 
  ON DELETE CASCADE;

-- ✅ 3. RESTAURAR TRIGGER SIMPLES (baseado na migration 20251105175842, que funcionava no sábado)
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
  v_lead_org_id UUID;  -- ✅ CRÍTICO: Usar SEMPRE a organization_id da mensagem
BEGIN
  -- ✅ CRÍTICO: Usar SEMPRE a organization_id da mensagem (NEW.organization_id)
  -- A mensagem já foi criada com a organização correta do agente/usuário
  -- O contato pode ter uma organização diferente (organização padrão)
  -- O lead DEVE ser criado na mesma organização da mensagem
  v_lead_org_id := NEW.organization_id;
  
  -- ✅ Buscar dados do contato (como funcionava antes e no sábado)
  SELECT * INTO v_contact
  FROM contacts
  WHERE id = NEW.contact_id;
  
  -- ✅ Verificar se o contato foi encontrado
  IF NOT FOUND THEN
    RAISE WARNING '[LEAD_TRIGGER] Contato não encontrado: contact_id=%', NEW.contact_id;
    RETURN NEW;
  END IF;
  
  -- ✅ Verificar se já existe lead para este contato (por phone_whatsapp, email OU contact_id)
  -- IMPORTANTE: Verificar na MESMA organização da mensagem (não do contato)
  SELECT EXISTS(
    SELECT 1 FROM leads 
    WHERE (
      phone_whatsapp = v_contact.phone 
      OR (v_contact.email IS NOT NULL AND email = v_contact.email)
      OR contact_id = v_contact.id
    )
      AND organization_id = v_lead_org_id
  ) INTO v_lead_exists;
  
  -- ✅ Se não existe lead, criar
  -- REGRA: Lead precisa ter EMAIL OU WHATSAPP (phone) - qualquer um dos dois basta
  -- ✅ SEMPRE criar em "new" (Novos Leads Manual) - como funcionava no sábado
  IF NOT v_lead_exists AND (v_contact.phone IS NOT NULL OR v_contact.email IS NOT NULL) THEN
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
      v_lead_org_id,  -- ✅ SEMPRE usar organization_id da mensagem (não do contato)
      NEW.contact_id,
      'DIRECT',
      CASE 
        WHEN NEW.channel::text = 'WHATSAPP' THEN 'whatsapp'
        WHEN NEW.channel::text = 'WHATSAPP_WEB' THEN 'whatsapp'
        WHEN NEW.channel::text = 'INSTAGRAM' THEN 'instagram'
        WHEN NEW.channel::text = 'MESSENGER' THEN 'messenger'
        WHEN NEW.channel::text = 'EMAIL' THEN 'email'
        WHEN NEW.channel::text = 'SMS' THEN 'sms'
        WHEN NEW.channel IS NULL THEN 'inbox'
        ELSE 'inbox'
      END,
      'new',  -- ✅ SEMPRE "new" (Novos Leads Manual) - como funcionava no sábado
      v_contact.phone,
      v_contact.email,
      v_contact.name,
      COALESCE(NEW.created_by, '00000000-0000-0000-0000-000000000004'::UUID),
      COALESCE(NEW.updated_by, '00000000-0000-0000-0000-000000000004'::UUID),
      'NEW'
    );
    
    RAISE NOTICE '✅ Lead criado automaticamente em "Novos Leads Manual" para contato % (phone: %, email: %)', 
      v_contact.name, v_contact.phone, v_contact.email;
  ELSE
    IF v_lead_exists THEN
      RAISE NOTICE 'ℹ️ Lead já existe para contato % (phone: %). Não criando duplicado.', v_contact.name, v_contact.phone;
    END IF;
  END IF;
  
  RETURN NEW;
  
EXCEPTION WHEN OTHERS THEN
  RAISE WARNING '⚠️ Erro ao criar lead: %', SQLERRM;
  RETURN NEW;
END;
$$;

-- ✅ 4. CRIAR TRIGGER (como era antes e no sábado)
CREATE TRIGGER auto_create_lead_from_message_trigger
  AFTER INSERT ON messages
  FOR EACH ROW
  WHEN (NEW.direction = 'INBOUND' OR NEW.direction IS NULL)
  EXECUTE FUNCTION auto_create_lead_from_message();

-- ✅ 5. COMENTÁRIOS
COMMENT ON FUNCTION auto_create_lead_from_message() IS 'Cria automaticamente um lead quando uma nova mensagem INBOUND é recebida. SEMPRE cria em "new" (Novos Leads Manual). Requer contact_id válido. Como funcionava no sábado (05/11).';
COMMENT ON TRIGGER auto_create_lead_from_message_trigger ON messages IS 'Trigger que cria leads automaticamente no CRM em "Novos Leads Manual" quando mensagens INBOUND chegam no inbox.';

-- ✅ 6. VERIFICAR SE FOI CRIADO
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'auto_create_lead_from_message_trigger') THEN
    RAISE NOTICE '✅ Trigger instalado com sucesso!';
  ELSE
    RAISE WARNING '⚠️ Trigger não foi criado!';
  END IF;
  
  IF EXISTS (
    SELECT 1 
    FROM information_schema.columns 
    WHERE table_name = 'messages' 
    AND column_name = 'contact_id' 
    AND is_nullable = 'NO'
  ) THEN
    RAISE NOTICE '✅ contact_id agora é NOT NULL (como era antes e funcionava)!';
  ELSE
    RAISE WARNING '⚠️ contact_id ainda permite NULL!';
  END IF;
END $$;

