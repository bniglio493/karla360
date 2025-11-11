-- Adicionar campos detalhados para leads
-- Baseado na especificação completa de campos do CRM

-- Adicionar colunas para informações básicas de contato
ALTER TABLE leads ADD COLUMN IF NOT EXISTS full_name VARCHAR(255);
ALTER TABLE leads ADD COLUMN IF NOT EXISTS phone_whatsapp VARCHAR(20);
ALTER TABLE leads ADD COLUMN IF NOT EXISTS email VARCHAR(255);
ALTER TABLE leads ADD COLUMN IF NOT EXISTS lead_source VARCHAR(100);

-- Adicionar colunas para informações de interesse e qualificação
ALTER TABLE leads ADD COLUMN IF NOT EXISTS search_objective VARCHAR(50); -- Comprar, Alugar, Investir
ALTER TABLE leads ADD COLUMN IF NOT EXISTS property_type VARCHAR(50); -- Casa, Apartamento, Terreno, Comercial
ALTER TABLE leads ADD COLUMN IF NOT EXISTS min_price DECIMAL(12,2);
ALTER TABLE leads ADD COLUMN IF NOT EXISTS max_price DECIMAL(12,2);
ALTER TABLE leads ADD COLUMN IF NOT EXISTS location_interest TEXT[]; -- Array de bairros
ALTER TABLE leads ADD COLUMN IF NOT EXISTS buyer_status VARCHAR(50); -- 1ª Viagem, Troca, Investidor, etc.
ALTER TABLE leads ADD COLUMN IF NOT EXISTS purchase_timeline VARCHAR(50); -- Imediato, Curto Prazo, Longo Prazo
ALTER TABLE leads ADD COLUMN IF NOT EXISTS payment_method VARCHAR(50); -- À Vista, Financiamento, Consórcio
ALTER TABLE leads ADD COLUMN IF NOT EXISTS specific_details TEXT;

-- Adicionar colunas para gestão, follow-up e IA
ALTER TABLE leads ADD COLUMN IF NOT EXISTS assigned_agent UUID REFERENCES auth.users(id);
ALTER TABLE leads ADD COLUMN IF NOT EXISTS pipeline_stage VARCHAR(50) DEFAULT 'new';
ALTER TABLE leads ADD COLUMN IF NOT EXISTS next_action VARCHAR(100);
ALTER TABLE leads ADD COLUMN IF NOT EXISTS follow_up_date TIMESTAMP WITH TIME ZONE;
ALTER TABLE leads ADD COLUMN IF NOT EXISTS lead_score INTEGER DEFAULT 0 CHECK (lead_score >= 0 AND lead_score <= 100);
ALTER TABLE leads ADD COLUMN IF NOT EXISTS sentiment_analysis VARCHAR(20) DEFAULT 'neutral';
ALTER TABLE leads ADD COLUMN IF NOT EXISTS tags TEXT[] DEFAULT '{}';
ALTER TABLE leads ADD COLUMN IF NOT EXISTS interaction_history TEXT DEFAULT '';
ALTER TABLE leads ADD COLUMN IF NOT EXISTS conversation_summary TEXT;

-- Atualizar colunas existentes se necessário (removido pois as colunas não existem ainda)

-- Criar índices para performance
CREATE INDEX IF NOT EXISTS idx_leads_assigned_agent ON leads(assigned_agent);
CREATE INDEX IF NOT EXISTS idx_leads_pipeline_stage ON leads(pipeline_stage);
CREATE INDEX IF NOT EXISTS idx_leads_lead_score ON leads(lead_score);
CREATE INDEX IF NOT EXISTS idx_leads_follow_up_date ON leads(follow_up_date);
CREATE INDEX IF NOT EXISTS idx_leads_lead_source ON leads(lead_source);
CREATE INDEX IF NOT EXISTS idx_leads_search_objective ON leads(search_objective);
CREATE INDEX IF NOT EXISTS idx_leads_property_type ON leads(property_type);

-- Atualizar RLS policies para incluir assigned_agent
DROP POLICY IF EXISTS "Users can view their own leads" ON leads;
CREATE POLICY "Users can view their own leads" ON leads
  FOR SELECT USING (
    auth.uid() = assigned_agent OR 
    auth.uid() IN (
      SELECT user_id FROM memberships 
      WHERE role IN ('ADMIN', 'BROKER', 'IMOBILIARIA_OWNER')
    )
  );

DROP POLICY IF EXISTS "Users can insert their own leads" ON leads;
CREATE POLICY "Users can insert their own leads" ON leads
  FOR INSERT WITH CHECK (
    auth.uid() = assigned_agent OR 
    auth.uid() IN (
      SELECT user_id FROM memberships 
      WHERE role IN ('ADMIN', 'BROKER', 'IMOBILIARIA_OWNER')
    )
  );

DROP POLICY IF EXISTS "Users can update their own leads" ON leads;
CREATE POLICY "Users can update their own leads" ON leads
  FOR UPDATE USING (
    auth.uid() = assigned_agent OR 
    auth.uid() IN (
      SELECT user_id FROM memberships 
      WHERE role IN ('ADMIN', 'BROKER', 'IMOBILIARIA_OWNER')
    )
  );

-- Criar tabela para histórico de interações (opcional, mais estruturada)
CREATE TABLE IF NOT EXISTS lead_interactions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  lead_id UUID REFERENCES leads(id) ON DELETE CASCADE,
  interaction_type VARCHAR(50) NOT NULL, -- call, email, whatsapp, visit, etc.
  interaction_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  description TEXT,
  sentiment VARCHAR(20) DEFAULT 'neutral',
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- RLS para lead_interactions
ALTER TABLE lead_interactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view interactions for their leads" ON lead_interactions
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM leads 
      WHERE leads.id = lead_interactions.lead_id 
      AND (leads.assigned_agent = auth.uid() OR 
           auth.uid() IN (
             SELECT user_id FROM memberships 
             WHERE role IN ('ADMIN', 'BROKER', 'IMOBILIARIA_OWNER')
           ))
    )
  );

CREATE POLICY "Users can insert interactions for their leads" ON lead_interactions
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM leads 
      WHERE leads.id = lead_interactions.lead_id 
      AND (leads.assigned_agent = auth.uid() OR 
           auth.uid() IN (
             SELECT user_id FROM memberships 
             WHERE role IN ('ADMIN', 'BROKER', 'IMOBILIARIA_OWNER')
           ))
    )
  );

-- Criar função para calcular lead score automaticamente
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
  IF lead_data.purchase_timeline = 'Imediato' THEN
    score := score + 25;
  ELSIF lead_data.purchase_timeline = 'Curto Prazo' THEN
    score := score + 15;
  ELSIF lead_data.purchase_timeline = 'Longo Prazo' THEN
    score := score + 5;
  END IF;
  
  -- Faixa de preço (peso médio)
  IF lead_data.max_price IS NOT NULL THEN
    IF lead_data.max_price > 1000000 THEN
      score := score + 15;
    ELSIF lead_data.max_price > 500000 THEN
      score := score + 10;
    ELSIF lead_data.max_price > 200000 THEN
      score := score + 5;
    END IF;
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

-- Dados de exemplo serão inseridos via aplicação
