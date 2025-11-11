-- =============================================
-- SPRINT 3 - MÓDULO DE PROPRIEDADES
-- Migration 4: Tabela de matching IA (Property ↔ Lead)
-- Data: 24/10/2024
-- =============================================

-- Criar tabela de matches
CREATE TABLE IF NOT EXISTS property_lead_matches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id UUID NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
  lead_id UUID NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
  
  -- Score de Match (0-100) calculado por IA
  match_score INTEGER NOT NULL CHECK (match_score >= 0 AND match_score <= 100),
  
  -- Razões do Match (IA)
  match_reasons JSONB DEFAULT '[]'::jsonb, -- ['Preço compatível', 'Localização próxima', ...]
  
  -- Detalhes do cálculo (para auditoria)
  score_breakdown JSONB DEFAULT '{}'::jsonb, -- {price: 25, location: 15, ...}
  
  -- Status do Match
  status VARCHAR(50) DEFAULT 'suggested' CHECK (status IN (
    'suggested',   -- IA sugeriu
    'sent',        -- Enviado ao lead
    'viewed',      -- Lead visualizou
    'interested',  -- Lead demonstrou interesse
    'rejected',    -- Lead rejeitou
    'expired'      -- Expirou (30 dias)
  )),
  
  -- Feedback do Lead (opcional)
  feedback TEXT,
  rejection_reason VARCHAR(100),
  
  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT NOW(),
  sent_at TIMESTAMPTZ,
  viewed_at TIMESTAMPTZ,
  responded_at TIMESTAMPTZ,
  expires_at TIMESTAMPTZ DEFAULT (NOW() + INTERVAL '30 days'),
  
  -- Constraint: um match por property-lead
  CONSTRAINT unique_property_lead UNIQUE (property_id, lead_id)
);

-- =============================================
-- ÍNDICES PARA PERFORMANCE
-- =============================================

CREATE INDEX idx_property_lead_matches_property ON property_lead_matches(property_id);
CREATE INDEX idx_property_lead_matches_lead ON property_lead_matches(lead_id);
CREATE INDEX idx_property_lead_matches_score ON property_lead_matches(match_score DESC);
CREATE INDEX idx_property_lead_matches_status ON property_lead_matches(status);
CREATE INDEX idx_property_lead_matches_created ON property_lead_matches(created_at DESC);

-- Índice composto para queries comuns
CREATE INDEX idx_property_lead_matches_property_score ON property_lead_matches(property_id, match_score DESC);
CREATE INDEX idx_property_lead_matches_lead_score ON property_lead_matches(lead_id, match_score DESC);

-- Índice para matches expirados
CREATE INDEX idx_property_lead_matches_expired ON property_lead_matches(expires_at) 
  WHERE status IN ('suggested', 'sent');

-- =============================================
-- FUNÇÃO PARA AUTO-EXPIRAR MATCHES ANTIGOS
-- =============================================

CREATE OR REPLACE FUNCTION expire_old_property_matches()
RETURNS void AS $$
BEGIN
  UPDATE property_lead_matches
  SET status = 'expired'
  WHERE status IN ('suggested', 'sent')
    AND expires_at < NOW();
END;
$$ LANGUAGE plpgsql;

-- =============================================
-- FUNÇÃO PARA VALIDAR TRANSIÇÃO DE STATUS
-- =============================================

CREATE OR REPLACE FUNCTION validate_match_status_transition()
RETURNS TRIGGER AS $$
BEGIN
  -- Validar transições válidas
  IF OLD.status IS NOT NULL THEN
    -- suggested -> sent, rejected, expired
    IF OLD.status = 'suggested' AND NEW.status NOT IN ('sent', 'rejected', 'expired') THEN
      RAISE EXCEPTION 'Transição inválida: suggested -> %', NEW.status;
    END IF;
    
    -- sent -> viewed, expired
    IF OLD.status = 'sent' AND NEW.status NOT IN ('viewed', 'expired') THEN
      RAISE EXCEPTION 'Transição inválida: sent -> %', NEW.status;
    END IF;
    
    -- viewed -> interested, rejected
    IF OLD.status = 'viewed' AND NEW.status NOT IN ('interested', 'rejected') THEN
      RAISE EXCEPTION 'Transição inválida: viewed -> %', NEW.status;
    END IF;
  END IF;
  
  -- Auto-preencher timestamps
  IF NEW.status = 'sent' AND OLD.status != 'sent' THEN
    NEW.sent_at := NOW();
  END IF;
  
  IF NEW.status = 'viewed' AND OLD.status != 'viewed' THEN
    NEW.viewed_at := NOW();
  END IF;
  
  IF NEW.status IN ('interested', 'rejected') AND OLD.status NOT IN ('interested', 'rejected') THEN
    NEW.responded_at := NOW();
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_validate_match_status
  BEFORE UPDATE ON property_lead_matches
  FOR EACH ROW
  EXECUTE FUNCTION validate_match_status_transition();

-- =============================================
-- VIEW PARA MATCHES DE ALTA QUALIDADE
-- =============================================

CREATE OR REPLACE VIEW high_quality_matches AS
SELECT 
  m.*,
  p.title as property_title,
  p.city as property_city,
  p.sale_price,
  p.rent_price,
  l.name as lead_name,
  l.email as lead_email,
  l.phone as lead_phone
FROM property_lead_matches m
JOIN properties p ON m.property_id = p.id
JOIN leads l ON m.lead_id = l.id
WHERE m.match_score >= 70
  AND m.status IN ('suggested', 'sent')
  AND m.expires_at > NOW()
ORDER BY m.match_score DESC, m.created_at DESC;

-- =============================================
-- FUNÇÃO PARA CALCULAR MATCH SCORE (IA)
-- =============================================

CREATE OR REPLACE FUNCTION calculate_property_lead_match_score(
  p_property_id UUID,
  p_lead_id UUID
)
RETURNS TABLE (
  score INTEGER,
  reasons JSONB,
  breakdown JSONB
) AS $$
DECLARE
  v_property RECORD;
  v_lead RECORD;
  v_score INTEGER := 0;
  v_reasons JSONB := '[]'::jsonb;
  v_breakdown JSONB := '{}'::jsonb;
BEGIN
  -- Buscar propriedade
  SELECT * INTO v_property FROM properties WHERE id = p_property_id;
  
  -- Buscar lead e suas preferências
  SELECT * INTO v_lead FROM leads WHERE id = p_lead_id;
  
  -- TODO: Implementar lógica de scoring baseada em:
  -- 1. Tipo de imóvel (25 pontos)
  -- 2. Finalidade (venda/aluguel) (25 pontos)
  -- 3. Preço vs orçamento (25 pontos)
  -- 4. Localização (15 pontos)
  -- 5. Características (10 pontos)
  
  -- Por enquanto, retornar score placeholder
  v_score := 50;
  v_reasons := '["Análise de IA pendente"]'::jsonb;
  v_breakdown := '{"pending": true}'::jsonb;
  
  RETURN QUERY SELECT v_score, v_reasons, v_breakdown;
END;
$$ LANGUAGE plpgsql;

-- =============================================
-- COMENTÁRIOS
-- =============================================

COMMENT ON TABLE property_lead_matches IS 'Matching automático de propriedades com leads usando IA';
COMMENT ON COLUMN property_lead_matches.match_score IS 'Score 0-100 calculado por algoritmo de IA';
COMMENT ON COLUMN property_lead_matches.match_reasons IS 'Array de razões legíveis: ["Preço compatível", ...]';
COMMENT ON COLUMN property_lead_matches.score_breakdown IS 'Detalhamento: {price: 25, location: 15, ...}';
COMMENT ON COLUMN property_lead_matches.status IS 'suggested | sent | viewed | interested | rejected | expired';
COMMENT ON VIEW high_quality_matches IS 'Matches com score >= 70 ainda válidos';

