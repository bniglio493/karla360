-- Migration: 075_seed_default_ai_agent.sql
-- Description: Cria agente IA padrão e canal WhatsApp Web após reset do banco
-- Date: 2025-11-05
-- IMPORTANTE: Esta migration só cria se não existir, para evitar duplicatas

DO $$
DECLARE
  v_default_org_id UUID := '00000000-0000-0000-0000-000000000001';
  v_system_user_id UUID := '00000000-0000-0000-0000-000000000004';
  v_default_agent_id UUID;
  v_channel_exists BOOLEAN;
BEGIN
  -- ✅ 1. Verificar se organização padrão existe, se não, criar
  IF NOT EXISTS (SELECT 1 FROM organizations WHERE id = v_default_org_id) THEN
    INSERT INTO organizations (
      id,
      name,
      slug,
      created_by,
      updated_by
    ) VALUES (
      v_default_org_id,
      'Organização Padrão',
      'default',
      v_system_user_id,
      v_system_user_id
    ) ON CONFLICT (id) DO NOTHING;
    
    RAISE NOTICE '✅ Organização padrão criada';
  END IF;

  -- ✅ 2. Verificar se já existe agente padrão
  SELECT id INTO v_default_agent_id
  FROM ai_agents
  WHERE organization_id = v_default_org_id
    AND name = 'Agente IA Padrão'
  LIMIT 1;

  -- ✅ 3. Se não existe, criar agente padrão
  IF v_default_agent_id IS NULL THEN
    INSERT INTO ai_agents (
      id,
      organization_id,
      user_id,
      name,
      role,
      ai_model,
      purpose,
      communication_style,
      identity,
      opening_message,
      is_active,
      created_by,
      updated_by
    ) VALUES (
      gen_random_uuid(),
      v_default_org_id,
      v_system_user_id,
      'Agente IA Padrão',
      'Vendedor',
      'GPT-5 Mini',
      'VENDAS',
      'NORMAL',
      'Você é um vendedor profissional e atencioso, especializado em ajudar clientes a encontrar o que procuram.',
      'Olá! Como posso ajudá-lo hoje?',
      true,
      v_system_user_id,
      v_system_user_id
    )
    RETURNING id INTO v_default_agent_id;
    
    RAISE NOTICE '✅ Agente IA Padrão criado: %', v_default_agent_id;
  ELSE
    RAISE NOTICE 'ℹ️ Agente IA Padrão já existe: %', v_default_agent_id;
  END IF;

  -- ✅ 4. Verificar se já existe canal WhatsApp Web para este agente
  SELECT EXISTS(
    SELECT 1 FROM ai_agent_channels
    WHERE agent_id = v_default_agent_id
      AND channel_type = 'WHATSAPP_WEB'
  ) INTO v_channel_exists;

  -- ✅ 5. Se não existe, criar canal WhatsApp Web
  IF NOT v_channel_exists THEN
    INSERT INTO ai_agent_channels (
      agent_id,
      channel_type,
      is_active,
      config,
      created_by,
      updated_by
    ) VALUES (
      v_default_agent_id,
      'WHATSAPP_WEB',
      true,
      jsonb_build_object(
        'sessionName', 'baileys-agent-' || v_default_agent_id::text,
        'isConnected', false,
        'lastUpdated', now()::text
      ),
      v_system_user_id,
      v_system_user_id
    );
    
    RAISE NOTICE '✅ Canal WhatsApp Web criado para agente: %', v_default_agent_id;
  ELSE
    RAISE NOTICE 'ℹ️ Canal WhatsApp Web já existe para agente: %', v_default_agent_id;
  END IF;

  RAISE NOTICE '✅ Seed de agente padrão concluído!';
END $$;

