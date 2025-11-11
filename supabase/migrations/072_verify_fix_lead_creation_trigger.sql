-- Migration: Verificar e corrigir trigger de criação automática de leads
-- Data: 2025-01-28
-- Descrição: Garante que o trigger está ativo e funcional para criar leads automaticamente quando mensagens chegam

-- 1. Verificar se a função existe
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_proc WHERE proname = 'auto_create_lead_from_message'
  ) THEN
    RAISE NOTICE 'Função auto_create_lead_from_message não encontrada. Criando...';
  ELSE
    RAISE NOTICE 'Função auto_create_lead_from_message encontrada.';
  END IF;
END $$;

-- 2. Verificar se o trigger existe
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger WHERE tgname = 'auto_create_lead_from_message_trigger'
  ) THEN
    RAISE NOTICE 'Trigger auto_create_lead_from_message_trigger não encontrado. Será criado.';
  ELSE
    RAISE NOTICE 'Trigger auto_create_lead_from_message_trigger encontrado.';
  END IF;
END $$;

-- 3. Recriar função com versão corrigida (usando phone_whatsapp e source)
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
  
  -- Verificar se já existe lead para este contato (por phone_whatsapp, email OU contact_id)
  SELECT EXISTS(
    SELECT 1 FROM leads 
    WHERE (
      phone_whatsapp = v_contact.phone 
      OR (v_contact.email IS NOT NULL AND email = v_contact.email)
      OR contact_id = v_contact.id
    )
      AND organization_id = COALESCE(v_contact.organization_id, NEW.organization_id)
  ) INTO v_lead_exists;
  
  -- Se não existe lead, criar
  -- REGRA: Lead precisa ter EMAIL OU WHATSAPP (phone) - qualquer um dos dois basta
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
      updated_by
    ) VALUES (
      COALESCE(v_contact.organization_id, NEW.organization_id),
      NEW.contact_id,
      'DIRECT',  -- source é ENUM, usar valor válido
      CASE 
        WHEN NEW.channel::text = 'WHATSAPP' THEN 'whatsapp'
        WHEN NEW.channel::text = 'INSTAGRAM' THEN 'instagram'
        WHEN NEW.channel::text = 'MESSENGER' THEN 'messenger'
        WHEN NEW.channel::text = 'EMAIL' THEN 'email'
        WHEN NEW.channel::text = 'SMS' THEN 'sms'
        WHEN NEW.channel IS NULL THEN 'inbox'
        ELSE 'inbox'
      END,  -- lead_source baseado no canal da mensagem (como no sábado)
      'new',  -- Pipeline stage inicial (não 'new_ai' para evitar confusão)
      v_contact.phone,
      v_contact.email,  -- Copiar email do contato para o lead
      v_contact.name,
      COALESCE(NEW.created_by, '00000000-0000-0000-0000-000000000004'::UUID),
      COALESCE(NEW.updated_by, '00000000-0000-0000-0000-000000000004'::UUID)
    );
    
    RAISE NOTICE 'Lead criado automaticamente para contato % (phone: %, email: %)', v_contact.name, v_contact.phone, v_contact.email;
  ELSE
    IF v_lead_exists THEN
      RAISE NOTICE 'Lead já existe para contato % (phone: %). Não criando duplicado.', v_contact.name, v_contact.phone;
    END IF;
  END IF;
  
  RETURN NEW;
  
EXCEPTION WHEN OTHERS THEN
  RAISE WARNING 'Erro ao criar lead: %', SQLERRM;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 4. Remover trigger antigo se existir
DROP TRIGGER IF EXISTS auto_create_lead_from_message_trigger ON messages;

-- 5. Criar trigger para criar lead quando mensagem chega (apenas mensagens recebidas)
CREATE TRIGGER auto_create_lead_from_message_trigger
  AFTER INSERT ON messages
  FOR EACH ROW
  WHEN (NEW.direction = 'INBOUND' OR NEW.direction IS NULL)  -- Só criar lead para mensagens recebidas
  EXECUTE FUNCTION auto_create_lead_from_message();

-- 6. Comentário para documentação
COMMENT ON FUNCTION auto_create_lead_from_message() IS 'Cria automaticamente um lead quando uma nova mensagem INBOUND é recebida, se o contato ainda não tiver um lead vinculado.';
COMMENT ON TRIGGER auto_create_lead_from_message_trigger ON messages IS 'Trigger que executa auto_create_lead_from_message() após inserção de mensagens recebidas.';

