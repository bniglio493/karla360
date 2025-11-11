-- ============================================
-- 🔴 URGENTE: APLICAR ESTE SCRIPT NO BANCO
-- ============================================
-- 
-- PROBLEMA: Trigger de criação automática de leads não está funcionando
-- CAUSA: Migration não estava no backup de sábado e pode não estar aplicada
-- SOLUÇÃO: Executar este script no Supabase SQL Editor
--
-- INSTRUÇÕES:
-- 1. Abra Supabase Studio → SQL Editor
-- 2. Cole este script completo
-- 3. Execute (Run)
-- 4. Teste enviando uma mensagem
--
-- ============================================

-- Recriar função com versão corrigida (usando phone_whatsapp e source)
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
  
  -- Verificar se já existe lead para este contato (por phone_whatsapp OU contact_id)
  SELECT EXISTS(
    SELECT 1 FROM leads 
    WHERE (phone_whatsapp = v_contact.phone OR contact_id = v_contact.id)
      AND organization_id = COALESCE(v_contact.organization_id, NEW.organization_id)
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
      COALESCE(v_contact.organization_id, NEW.organization_id),
      NEW.contact_id,
      'DIRECT',  -- source é ENUM, usar valor válido
      'inbox',
      'new',  -- Pipeline stage inicial
      v_contact.phone,
      v_contact.name,
      COALESCE(NEW.created_by, '00000000-0000-0000-0000-000000000004'::UUID),
      COALESCE(NEW.updated_by, '00000000-0000-0000-0000-000000000004'::UUID)
    );
    
    RAISE NOTICE 'Lead criado automaticamente para contato % (phone: %)', v_contact.name, v_contact.phone;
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

-- Remover trigger antigo se existir
DROP TRIGGER IF EXISTS auto_create_lead_from_message_trigger ON messages;

-- Criar trigger para criar lead quando mensagem chega (apenas mensagens recebidas)
CREATE TRIGGER auto_create_lead_from_message_trigger
  AFTER INSERT ON messages
  FOR EACH ROW
  WHEN (NEW.direction = 'INBOUND' OR NEW.direction IS NULL)  -- Só criar lead para mensagens recebidas
  EXECUTE FUNCTION auto_create_lead_from_message();

-- Comentário para documentação
COMMENT ON FUNCTION auto_create_lead_from_message() IS 'Cria automaticamente um lead quando uma nova mensagem INBOUND é recebida, se o contato ainda não tiver um lead vinculado.';
COMMENT ON TRIGGER auto_create_lead_from_message_trigger ON messages IS 'Trigger que executa auto_create_lead_from_message() após inserção de mensagens recebidas.';

-- ============================================
-- ✅ PRONTO! Trigger restaurado
-- ============================================
-- 
-- Agora teste enviando uma mensagem.
-- O lead deve ser criado automaticamente!
--

