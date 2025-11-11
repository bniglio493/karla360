-- Migration: 014_fix_lead_score_function.sql
-- Description: Corrige função de cálculo de lead score
-- Date: 2025-01-13

-- Remover trigger e função problemática
DROP TRIGGER IF EXISTS trigger_update_lead_score ON leads;
DROP FUNCTION IF EXISTS update_lead_score();
DROP FUNCTION IF EXISTS calculate_lead_score(leads);

-- Criar função simplificada para calcular lead score
CREATE OR REPLACE FUNCTION calculate_lead_score(lead_data leads)
RETURNS INTEGER AS $$
DECLARE
  score INTEGER := 0;
BEGIN
  -- Pontuação base
  score := 20;
  
  -- Objetivo da busca (peso alto)
  IF lead_data.search_objective = 'Comprar' THEN
    score := score + 30;
  ELSIF lead_data.search_objective = 'Investir' THEN
    score := score + 25;
  ELSIF lead_data.search_objective = 'Alugar' THEN
    score := score + 15;
  END IF;
  
  -- Tempo para compra (peso alto)
  IF lead_data.purchase_timeline = 'Imediato (30 dias)' THEN
    score := score + 25;
  ELSIF lead_data.purchase_timeline = 'Curto Prazo (90 dias)' THEN
    score := score + 15;
  ELSIF lead_data.purchase_timeline = 'Médio Prazo (6 meses)' THEN
    score := score + 10;
  ELSIF lead_data.purchase_timeline = 'Longo Prazo (1 ano+)' THEN
    score := score + 5;
  END IF;
  
  -- Faixa de preço (peso médio)
  IF lead_data.max_price IS NOT NULL AND lead_data.max_price > 0 THEN
    IF lead_data.max_price > 1000000 THEN
      score := score + 15;
    ELSIF lead_data.max_price > 500000 THEN
      score := score + 10;
    ELSIF lead_data.max_price > 200000 THEN
      score := score + 5;
    END IF;
  END IF;
  
  -- Localização de interesse (peso médio)
  IF lead_data.location_interest IS NOT NULL AND array_length(lead_data.location_interest, 1) > 0 THEN
    score := score + 10;
  END IF;
  
  -- Status do comprador (peso médio)
  IF lead_data.buyer_status = 'Troca' THEN
    score := score + 10;
  ELSIF lead_data.buyer_status = 'Investidor' THEN
    score := score + 8;
  ELSIF lead_data.buyer_status = '1ª Viagem' THEN
    score := score + 5;
  END IF;
  
  -- Forma de pagamento (peso baixo)
  IF lead_data.payment_method = 'À Vista' THEN
    score := score + 5;
  ELSIF lead_data.payment_method = 'Financiamento' THEN
    score := score + 3;
  END IF;
  
  -- Detalhes específicos (peso baixo)
  IF lead_data.specific_details IS NOT NULL AND length(trim(lead_data.specific_details)) > 10 THEN
    score := score + 5;
  END IF;
  
  -- Limitar entre 0 e 100
  score := GREATEST(0, LEAST(100, score));
  
  RETURN score;
END;
$$ LANGUAGE plpgsql;

-- Criar trigger para atualizar lead score automaticamente
CREATE OR REPLACE FUNCTION update_lead_score()
RETURNS TRIGGER AS $$
BEGIN
  NEW.lead_score := calculate_lead_score(NEW);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_lead_score
  BEFORE INSERT OR UPDATE ON leads
  FOR EACH ROW
  EXECUTE FUNCTION update_lead_score();
