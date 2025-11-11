-- Migration: 079_block_messages_without_agent.sql
-- Description: Adiciona validação no trigger para bloquear criação de mensagens se não houver agente ativo
-- Date: 2025-11-05

-- ✅ 1. CRIAR FUNÇÃO PARA VERIFICAR SE HÁ AGENTE ATIVO
CREATE OR REPLACE FUNCTION check_active_agent_exists()
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_has_active_agent BOOLEAN := false;
BEGIN
  -- Verificar se há pelo menos um agente ativo com canal ativo
  SELECT EXISTS(
    SELECT 1 
    FROM ai_agent_channels aac
    INNER JOIN ai_agents aa ON aac.agent_id = aa.id
    WHERE aac.is_active = true
      AND aa.is_active = true
  ) INTO v_has_active_agent;
  
  RETURN v_has_active_agent;
END;
$$;

-- ✅ 2. COMENTÁRIO
COMMENT ON FUNCTION check_active_agent_exists() IS 'Verifica se existe pelo menos um agente IA ativo com canal ativo no sistema. Retorna true se houver, false caso contrário.';

-- NOTA: A validação principal será feita na API, não no trigger
-- O trigger pode ser usado como fallback, mas a validação na API é mais eficiente

SELECT 'Função de verificação de agente criada. Validação principal deve ser feita na API.' AS info;

