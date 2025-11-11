-- ============================================
-- REAPLICAR TRIGGER DE FORMA SEGURA
-- Data: 03/11/2025
-- Objetivo: Garantir que o trigger está instalado sem quebrar nada
-- ============================================

-- ✅ 1. Verificar se a função existe antes de recriar
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_proc WHERE proname = 'auto_create_lead_from_message') THEN
    RAISE NOTICE 'Função não existe, será criada...';
  ELSE
    RAISE NOTICE 'Função já existe, será atualizada...';
  END IF;
END $$;

-- ✅ 2. Recriar função (CREATE OR REPLACE é seguro)
CREATE OR REPLACE FUNCTION auto_create_lead_from_message()
RETURNS TRIGGER AS $$
DECLARE
  v_contact contacts%ROWTYPE;
  v_lead_exists BOOLEAN;
  v_agent_is_active BOOLEAN := false;
  v_pipeline_stage TEXT;
BEGIN
  -- Buscar dados do contato
  SELECT * INTO v_contact
  FROM contacts
  WHERE id = NEW.contact_id;
  
  -- ✅ Verificar se há agente IA ativo associado à mensagem
  -- Se agent_id existe e o agente está ativo, vai para 'new_ai'
  -- Se não há agente ou está inativo, vai para 'new' (Leads Manual)
  IF NEW.agent_id IS NOT NULL THEN
    SELECT COALESCE(is_active, false) INTO v_agent_is_active
    FROM ai_agents
    WHERE id = NEW.agent_id
    LIMIT 1;
  END IF;
  
  -- Determinar pipeline_stage baseado na presença de agente IA ativo
  IF v_agent_is_active AND NEW.agent_id IS NOT NULL THEN
    v_pipeline_stage := 'new_ai';  -- Agente IA funcionando
  ELSE
    v_pipeline_stage := 'new';  -- Apenas WhatsApp/email sem IA
  END IF;
  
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
      END,  -- lead_source baseado no canal da mensagem
      v_pipeline_stage,  -- ✅ 'new_ai' se tem agente IA ativo, 'new' se não tem
      v_contact.phone,
      v_contact.email,  -- Copiar email do contato para o lead
      v_contact.name,
      COALESCE(NEW.created_by, '00000000-0000-0000-0000-000000000004'::UUID),
      COALESCE(NEW.updated_by, '00000000-0000-0000-0000-000000000004'::UUID)
    );
    
    RAISE NOTICE '✅ Lead criado automaticamente para contato % (phone: %, email: %, stage: %, agent_id: %)', 
      v_contact.name, v_contact.phone, v_contact.email, v_pipeline_stage, NEW.agent_id;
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
$$ LANGUAGE plpgsql;

-- ✅ 3. Remover trigger antigo se existir (DROP IF EXISTS é seguro)
DROP TRIGGER IF EXISTS auto_create_lead_from_message_trigger ON messages;

-- ✅ 4. Criar trigger (CREATE OR REPLACE não funciona para triggers, então usamos DROP + CREATE)
CREATE TRIGGER auto_create_lead_from_message_trigger
  AFTER INSERT ON messages
  FOR EACH ROW
  WHEN (NEW.direction = 'INBOUND' OR NEW.direction IS NULL)  -- Só criar lead para mensagens recebidas
  EXECUTE FUNCTION auto_create_lead_from_message();

-- ✅ 5. Comentários para documentação
COMMENT ON FUNCTION auto_create_lead_from_message() IS 'Cria automaticamente um lead quando uma nova mensagem INBOUND é recebida. Se a mensagem tem agent_id e o agente está ativo, cria lead em "new_ai". Caso contrário (apenas WhatsApp/email sem IA), cria em "new" (Leads Manual).';
COMMENT ON TRIGGER auto_create_lead_from_message_trigger ON messages IS 'Trigger que executa auto_create_lead_from_message() após inserção de mensagens recebidas. Classifica automaticamente leads baseado na presença de agente IA ativo.';

-- ✅ 6. Verificar se foi criado com sucesso
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'auto_create_lead_from_message_trigger') THEN
    RAISE NOTICE '✅ Trigger instalado com sucesso!';
  ELSE
    RAISE WARNING '⚠️ Trigger não foi criado!';
  END IF;
END $$;


