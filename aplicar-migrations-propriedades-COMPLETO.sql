-- =============================================
-- SPRINT 3 - MÓDULO DE PROPRIEDADES
-- Script COMPLETO: Deleta antigas + Cria novas
-- Data: 24/10/2024
-- =============================================

-- =============================================
-- PASSO 1: DELETAR TABELAS ANTIGAS (SE EXISTIREM)
-- =============================================

-- Deletar policies antigas (se existirem)
DROP POLICY IF EXISTS "properties_select_policy" ON properties;
DROP POLICY IF EXISTS "properties_insert_policy" ON properties;
DROP POLICY IF EXISTS "properties_update_policy" ON properties;
DROP POLICY IF EXISTS "properties_delete_policy" ON properties;
DROP POLICY IF EXISTS "property_images_select_policy" ON property_images;
DROP POLICY IF EXISTS "property_images_insert_policy" ON property_images;
DROP POLICY IF EXISTS "property_views_select_policy" ON property_views;
DROP POLICY IF EXISTS "property_views_insert_policy" ON property_views;
DROP POLICY IF EXISTS "property_lead_matches_select_policy" ON property_lead_matches;

-- Deletar tabelas antigas (CASCADE deleta as foreign keys)
DROP TABLE IF EXISTS property_lead_matches CASCADE;
DROP TABLE IF EXISTS property_views CASCADE;
DROP TABLE IF EXISTS property_images CASCADE;
DROP TABLE IF EXISTS properties CASCADE;

-- Deletar funções antigas
DROP FUNCTION IF EXISTS update_properties_updated_at() CASCADE;
DROP FUNCTION IF EXISTS increment_property_views_count() CASCADE;

-- =============================================
-- PASSO 2: CRIAR TABELAS NOVAS
-- =============================================

-- TABELA PROPERTIES
CREATE TABLE properties (
  -- Identificação
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  
  -- Informações Básicas
  title VARCHAR(255) NOT NULL,
  description TEXT,
  type VARCHAR(50) NOT NULL CHECK (type IN ('apartment', 'house', 'studio', 'penthouse', 'commercial', 'land', 'farm', 'warehouse', 'office')),
  purpose VARCHAR(50) NOT NULL CHECK (purpose IN ('sale', 'rent', 'both')),
  status VARCHAR(50) DEFAULT 'available' CHECK (status IN ('available', 'reserved', 'sold', 'rented', 'inactive')),
  
  -- Localização
  street VARCHAR(255),
  number VARCHAR(50),
  complement VARCHAR(100),
  neighborhood VARCHAR(100),
  city VARCHAR(100) NOT NULL,
  state VARCHAR(100) NOT NULL,
  zip_code VARCHAR(20),
  country VARCHAR(100) DEFAULT 'Brasil',
  latitude DECIMAL(10, 8),
  longitude DECIMAL(11, 8),
  
  -- Características
  bedrooms INTEGER DEFAULT 0 CHECK (bedrooms >= 0),
  bathrooms INTEGER DEFAULT 0 CHECK (bathrooms >= 0),
  suites INTEGER DEFAULT 0 CHECK (suites >= 0),
  parking_spaces INTEGER DEFAULT 0 CHECK (parking_spaces >= 0),
  total_area DECIMAL(10, 2) CHECK (total_area > 0),
  built_area DECIMAL(10, 2) CHECK (built_area > 0),
  
  -- Valores
  currency VARCHAR(3) DEFAULT 'EUR' CHECK (currency IN ('EUR', 'BRL', 'USD')),
  sale_price DECIMAL(15, 2) CHECK (sale_price >= 0),
  rent_price DECIMAL(15, 2) CHECK (rent_price >= 0),
  condo_fee DECIMAL(10, 2) CHECK (condo_fee >= 0),
  iptu DECIMAL(10, 2) CHECK (iptu >= 0),
  
  -- Features
  features JSONB DEFAULT '[]'::jsonb,
  
  -- Metadata
  views_count INTEGER DEFAULT 0 CHECK (views_count >= 0),
  favorites_count INTEGER DEFAULT 0 CHECK (favorites_count >= 0),
  ai_description TEXT,
  portal_integrations JSONB DEFAULT '{}'::jsonb,
  
  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  
  -- Constraints
  CONSTRAINT price_check CHECK (
    (purpose = 'sale' AND sale_price > 0) OR
    (purpose = 'rent' AND rent_price > 0) OR
    (purpose = 'both' AND (sale_price > 0 OR rent_price > 0))
  )
);

-- Índices PROPERTIES
CREATE INDEX idx_properties_organization ON properties(organization_id);
CREATE INDEX idx_properties_user ON properties(user_id);
CREATE INDEX idx_properties_status ON properties(status);
CREATE INDEX idx_properties_type ON properties(type);
CREATE INDEX idx_properties_city_state ON properties(city, state);

-- Trigger updated_at PROPERTIES
CREATE FUNCTION update_properties_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_properties_updated_at
  BEFORE UPDATE ON properties
  FOR EACH ROW
  EXECUTE FUNCTION update_properties_updated_at();

-- TABELA PROPERTY_IMAGES
CREATE TABLE property_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id UUID NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
  
  url TEXT NOT NULL,
  storage_path TEXT NOT NULL,
  filename VARCHAR(255) NOT NULL,
  
  size INTEGER CHECK (size > 0),
  width INTEGER CHECK (width > 0),
  height INTEGER CHECK (height > 0),
  format VARCHAR(10) CHECK (format IN ('jpg', 'jpeg', 'png', 'webp', 'heic')),
  
  is_cover BOOLEAN DEFAULT false,
  order_index INTEGER DEFAULT 0 CHECK (order_index >= 0),
  
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Índices PROPERTY_IMAGES
CREATE INDEX idx_property_images_property ON property_images(property_id);
CREATE INDEX idx_property_images_order ON property_images(property_id, order_index);

-- TABELA PROPERTY_VIEWS
CREATE TABLE property_views (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id UUID NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  
  ip_address VARCHAR(50),
  user_agent TEXT,
  referrer TEXT,
  country VARCHAR(100),
  city VARCHAR(100),
  device_type VARCHAR(50),
  browser VARCHAR(100),
  os VARCHAR(100),
  
  viewed_at TIMESTAMPTZ DEFAULT NOW()
);

-- Índices PROPERTY_VIEWS
CREATE INDEX idx_property_views_property ON property_views(property_id);
CREATE INDEX idx_property_views_date ON property_views(viewed_at);

-- Trigger PROPERTY_VIEWS
CREATE FUNCTION increment_property_views_count()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE properties
  SET views_count = views_count + 1
  WHERE id = NEW.property_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_increment_views
  AFTER INSERT ON property_views
  FOR EACH ROW
  EXECUTE FUNCTION increment_property_views_count();

-- TABELA PROPERTY_LEAD_MATCHES
CREATE TABLE property_lead_matches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id UUID NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
  lead_id UUID NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
  
  match_score INTEGER NOT NULL CHECK (match_score >= 0 AND match_score <= 100),
  match_reasons JSONB DEFAULT '[]'::jsonb,
  score_breakdown JSONB DEFAULT '{}'::jsonb,
  
  status VARCHAR(50) DEFAULT 'suggested' CHECK (status IN (
    'suggested', 'sent', 'viewed', 'interested', 'rejected', 'expired'
  )),
  
  feedback TEXT,
  rejection_reason VARCHAR(100),
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  sent_at TIMESTAMPTZ,
  viewed_at TIMESTAMPTZ,
  responded_at TIMESTAMPTZ,
  expires_at TIMESTAMPTZ DEFAULT (NOW() + INTERVAL '30 days'),
  
  CONSTRAINT unique_property_lead UNIQUE (property_id, lead_id)
);

-- Índices PROPERTY_LEAD_MATCHES
CREATE INDEX idx_property_lead_matches_property ON property_lead_matches(property_id);
CREATE INDEX idx_property_lead_matches_lead ON property_lead_matches(lead_id);
CREATE INDEX idx_property_lead_matches_score ON property_lead_matches(match_score DESC);

-- =============================================
-- PASSO 3: ROW LEVEL SECURITY
-- =============================================

ALTER TABLE properties ENABLE ROW LEVEL SECURITY;
ALTER TABLE property_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE property_views ENABLE ROW LEVEL SECURITY;
ALTER TABLE property_lead_matches ENABLE ROW LEVEL SECURITY;

-- Properties policies
CREATE POLICY "properties_select_policy"
  ON properties FOR SELECT
  USING (organization_id IN (SELECT organization_id FROM users WHERE id = auth.uid()));

CREATE POLICY "properties_insert_policy"
  ON properties FOR INSERT
  WITH CHECK (
    organization_id IN (SELECT organization_id FROM users WHERE id = auth.uid()) AND
    user_id = auth.uid()
  );

CREATE POLICY "properties_update_policy"
  ON properties FOR UPDATE
  USING (user_id = auth.uid());

CREATE POLICY "properties_delete_policy"
  ON properties FOR DELETE
  USING (user_id = auth.uid());

-- Property Images policies
CREATE POLICY "property_images_select_policy"
  ON property_images FOR SELECT
  USING (property_id IN (
    SELECT id FROM properties 
    WHERE organization_id IN (SELECT organization_id FROM users WHERE id = auth.uid())
  ));

CREATE POLICY "property_images_insert_policy"
  ON property_images FOR INSERT
  WITH CHECK (property_id IN (SELECT id FROM properties WHERE user_id = auth.uid()));

-- Property Views policies
CREATE POLICY "property_views_select_policy"
  ON property_views FOR SELECT
  USING (property_id IN (
    SELECT id FROM properties 
    WHERE organization_id IN (SELECT organization_id FROM users WHERE id = auth.uid())
  ));

CREATE POLICY "property_views_insert_policy"
  ON property_views FOR INSERT
  WITH CHECK (property_id IN (SELECT id FROM properties WHERE status != 'inactive'));

-- Property Lead Matches policies
CREATE POLICY "property_lead_matches_select_policy"
  ON property_lead_matches FOR SELECT
  USING (property_id IN (
    SELECT id FROM properties 
    WHERE organization_id IN (SELECT organization_id FROM users WHERE id = auth.uid())
  ));

-- =============================================
-- FINALIZAÇÃO
-- =============================================

-- Sucesso! 4 tabelas criadas, RLS habilitado

