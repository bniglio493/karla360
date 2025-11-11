-- Migration: 080_disconnect_channels_without_agent.sql
-- Description: Desconecta automaticamente os canais de um agente específico quando ele é deletado/desativado
-- Date: 2025-11-05
-- REGRA: Cada agente gerencia seus próprios canais. Quando um agente é deletado/desativado,
--        apenas os canais daquele agente específico são desconectados.

-- ====================================================================================================
-- 1. FUNÇÃO PARA DESCONECTAR CANAIS DE UM AGENTE ESPECÍFICO
-- ====================================================================================================

CREATE OR REPLACE FUNCTION disconnect_channels_of_agent(p_agent_id UUID)
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_disconnected_count INTEGER := 0;
BEGIN
  -- ✅ Desconectar todos os canais do agente específico
  RAISE NOTICE '[DISCONNECT_AGENT] Desconectando canais do agente: %', p_agent_id;
  
  UPDATE ai_agent_channels
  SET 
    is_active = FALSE,
    config = jsonb_set(
      COALESCE(config, '{}'::jsonb), 
      '{isConnected}', 
      'false'::jsonb
    ),
    updated_at = NOW()
  WHERE agent_id = p_agent_id
    AND (
      is_active = TRUE 
      OR (config->>'isConnected')::boolean = true
    );
  
  GET DIAGNOSTICS v_disconnected_count = ROW_COUNT;
  
  RAISE NOTICE '[DISCONNECT_AGENT] ✅ % canais desconectados do agente %', v_disconnected_count, p_agent_id;
  
  RETURN v_disconnected_count;
END;
$$;

COMMENT ON FUNCTION disconnect_channels_of_agent(UUID) IS 'Desconecta automaticamente todos os canais de um agente específico. Retorna o número de canais desconectados.';

-- ====================================================================================================
-- 2. TRIGGERS PARA DESCONECTAR CANAIS DO AGENTE ESPECÍFICO QUANDO DELETADO/DESATIVADO
-- ====================================================================================================

-- ✅ 2.1. Trigger AFTER DELETE em ai_agents
CREATE OR REPLACE FUNCTION disconnect_on_agent_delete()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_disconnected_count INTEGER;
BEGIN
  RAISE NOTICE '[DISCONNECT_TRIGGER] Agente deletado: agent_id=%', OLD.id;

  -- ✅ Desconectar apenas os canais deste agente específico
  SELECT disconnect_channels_of_agent(OLD.id) INTO v_disconnected_count;
  
  RAISE NOTICE '[DISCONNECT_TRIGGER] ✅ % canais do agente % foram desconectados.', v_disconnected_count, OLD.id;
  
  RETURN OLD;
END;
$$;

-- ✅ 2.2. Trigger AFTER UPDATE em ai_agents (quando is_active muda)
CREATE OR REPLACE FUNCTION disconnect_on_agent_deactivate()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_disconnected_count INTEGER;
BEGIN
  -- Só processar se is_active mudou de TRUE para FALSE
  IF OLD.is_active = true AND NEW.is_active = false THEN
    RAISE NOTICE '[DISCONNECT_TRIGGER] Agente desativado: agent_id=%', NEW.id;

    -- ✅ Desconectar apenas os canais deste agente específico
    SELECT disconnect_channels_of_agent(NEW.id) INTO v_disconnected_count;
    
    RAISE NOTICE '[DISCONNECT_TRIGGER] ✅ % canais do agente % foram desconectados.', v_disconnected_count, NEW.id;
  END IF;
  
  RETURN NEW;
END;
$$;

-- ✅ 2.3. Trigger AFTER UPDATE em ai_agent_channels (quando is_active muda)
-- NOTA: Quando um canal é desativado, apenas esse canal específico é afetado.
-- Não precisamos desconectar outros canais do mesmo agente ou de outros agentes.
CREATE OR REPLACE FUNCTION disconnect_on_channel_deactivate()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Só processar se is_active mudou de TRUE para FALSE
  IF OLD.is_active = true AND NEW.is_active = false THEN
    RAISE NOTICE '[DISCONNECT_TRIGGER] Canal desativado: channel_id=% do agente %', NEW.id, NEW.agent_id;
    
    -- ✅ Apenas atualizar o status do canal específico (já está sendo feito no UPDATE)
    -- Não precisamos desconectar outros canais
  END IF;
  
  RETURN NEW;
END;
$$;

-- ✅ 2.4. Remover triggers antigos se existirem
DROP TRIGGER IF EXISTS trigger_disconnect_whatsapp_on_agent_delete ON ai_agents;
DROP TRIGGER IF EXISTS trigger_disconnect_on_agent_deactivate ON ai_agents;
DROP TRIGGER IF EXISTS trigger_disconnect_on_channel_deactivate ON ai_agent_channels;

-- ✅ 2.5. Criar novos triggers
CREATE TRIGGER trigger_disconnect_on_agent_delete
  AFTER DELETE ON ai_agents
  FOR EACH ROW
  EXECUTE FUNCTION disconnect_on_agent_delete();

CREATE TRIGGER trigger_disconnect_on_agent_deactivate
  AFTER UPDATE ON ai_agents
  FOR EACH ROW
  WHEN (OLD.is_active IS DISTINCT FROM NEW.is_active)
  EXECUTE FUNCTION disconnect_on_agent_deactivate();

CREATE TRIGGER trigger_disconnect_on_channel_deactivate
  AFTER UPDATE ON ai_agent_channels
  FOR EACH ROW
  WHEN (OLD.is_active IS DISTINCT FROM NEW.is_active)
  EXECUTE FUNCTION disconnect_on_channel_deactivate();

-- ====================================================================================================
-- 3. COMENTÁRIOS
-- ====================================================================================================

COMMENT ON FUNCTION disconnect_channels_of_agent(UUID) IS 'Desconecta automaticamente todos os canais de um agente específico quando o agente é deletado ou desativado.';
COMMENT ON FUNCTION disconnect_on_agent_delete() IS 'Desconecta apenas os canais do agente específico quando ele é deletado.';
COMMENT ON FUNCTION disconnect_on_agent_deactivate() IS 'Desconecta apenas os canais do agente específico quando ele é desativado.';
COMMENT ON FUNCTION disconnect_on_channel_deactivate() IS 'Atualiza status quando um canal específico é desativado.';

-- ====================================================================================================
-- 4. VERIFICAÇÃO FINAL
-- ====================================================================================================

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'trigger_disconnect_on_agent_delete') THEN
    RAISE NOTICE '✅ Trigger trigger_disconnect_on_agent_delete instalado!';
  ELSE
    RAISE WARNING '⚠️ Trigger trigger_disconnect_on_agent_delete NÃO foi criado!';
  END IF;

  IF EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'trigger_disconnect_on_agent_deactivate') THEN
    RAISE NOTICE '✅ Trigger trigger_disconnect_on_agent_deactivate instalado!';
  ELSE
    RAISE WARNING '⚠️ Trigger trigger_disconnect_on_agent_deactivate NÃO foi criado!';
  END IF;

  IF EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'trigger_disconnect_on_channel_deactivate') THEN
    RAISE NOTICE '✅ Trigger trigger_disconnect_on_channel_deactivate instalado!';
  ELSE
    RAISE WARNING '⚠️ Trigger trigger_disconnect_on_channel_deactivate NÃO foi criado!';
  END IF;
END $$;

