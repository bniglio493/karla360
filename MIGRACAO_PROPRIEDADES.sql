-- Adicionar campos profissionais para propriedades imobiliárias

-- Adicionar campos para mídia e visualização
ALTER TABLE properties ADD COLUMN IF NOT EXISTS videos TEXT[] DEFAULT '{}';
ALTER TABLE properties ADD COLUMN IF NOT EXISTS virtual_tour_url TEXT;
ALTER TABLE properties ADD COLUMN IF NOT EXISTS latitude DECIMAL(10, 8);
ALTER TABLE properties ADD COLUMN IF NOT EXISTS longitude DECIMAL(11, 8);

-- Adicionar campos de localização detalhada
ALTER TABLE properties ADD COLUMN IF NOT EXISTS neighborhood TEXT;
ALTER TABLE properties ADD COLUMN IF NOT EXISTS zip_code TEXT;
ALTER TABLE properties ADD COLUMN IF NOT EXISTS street TEXT;
ALTER TABLE properties ADD COLUMN IF NOT EXISTS street_number TEXT;
ALTER TABLE properties ADD COLUMN IF NOT EXISTS complement TEXT;

-- Adicionar campos de custos e taxas
ALTER TABLE properties ADD COLUMN IF NOT EXISTS condominium_fee DECIMAL(12,2);
ALTER TABLE properties ADD COLUMN IF NOT EXISTS iptu DECIMAL(12,2);
ALTER TABLE properties ADD COLUMN IF NOT EXISTS brokerage_fee_percent DECIMAL(5,2);
ALTER TABLE properties ADD COLUMN IF NOT EXISTS brokerage_fee_amount DECIMAL(12,2);

-- Adicionar campos de área
ALTER TABLE properties ADD COLUMN IF NOT EXISTS built_area DECIMAL(8,2);
ALTER TABLE properties ADD COLUMN IF NOT EXISTS land_area DECIMAL(8,2);

-- Adicionar campos de características e amenidades
ALTER TABLE properties ADD COLUMN IF NOT EXISTS suites INTEGER DEFAULT 0;
ALTER TABLE properties ADD COLUMN IF NOT EXISTS furnished BOOLEAN DEFAULT false;
ALTER TABLE properties ADD COLUMN IF NOT EXISTS accepts_pets BOOLEAN DEFAULT false;
ALTER TABLE properties ADD COLUMN IF NOT EXISTS has_elevator BOOLEAN DEFAULT false;
ALTER TABLE properties ADD COLUMN IF NOT EXISTS has_pool BOOLEAN DEFAULT false;
ALTER TABLE properties ADD COLUMN IF NOT EXISTS has_gym BOOLEAN DEFAULT false;
ALTER TABLE properties ADD COLUMN IF NOT EXISTS has_party_room BOOLEAN DEFAULT false;
ALTER TABLE properties ADD COLUMN IF NOT EXISTS has_playground BOOLEAN DEFAULT false;
ALTER TABLE properties ADD COLUMN IF NOT EXISTS has_barbecue BOOLEAN DEFAULT false;
ALTER TABLE properties ADD COLUMN IF NOT EXISTS has_security_24h BOOLEAN DEFAULT false;
ALTER TABLE properties ADD COLUMN IF NOT EXISTS has_concierge BOOLEAN DEFAULT false;
ALTER TABLE properties ADD COLUMN IF NOT EXISTS has_garden BOOLEAN DEFAULT false;
ALTER TABLE properties ADD COLUMN IF NOT EXISTS has_terrace BOOLEAN DEFAULT false;

-- Adicionar campos de identificação e gestão
ALTER TABLE properties ADD COLUMN IF NOT EXISTS property_code TEXT;
ALTER TABLE properties ADD COLUMN IF NOT EXISTS year_built INTEGER;
ALTER TABLE properties ADD COLUMN IF NOT EXISTS floor INTEGER;
ALTER TABLE properties ADD COLUMN IF NOT EXISTS total_floors INTEGER;
ALTER TABLE properties ADD COLUMN IF NOT EXISTS unit_number TEXT;
ALTER TABLE properties ADD COLUMN IF NOT EXISTS building_name TEXT;

-- Adicionar campos de documentação e contratos
ALTER TABLE properties ADD COLUMN IF NOT EXISTS documents TEXT[] DEFAULT '{}';
ALTER TABLE properties ADD COLUMN IF NOT EXISTS registration_number TEXT;
ALTER TABLE properties ADD COLUMN IF NOT EXISTS contract_expiry_date TIMESTAMP WITH TIME ZONE;
ALTER TABLE properties ADD COLUMN IF NOT EXISTS last_inspection_date TIMESTAMP WITH TIME ZONE;

-- Adicionar campos de informação de contato
ALTER TABLE properties ADD COLUMN IF NOT EXISTS contact_phone TEXT;
ALTER TABLE properties ADD COLUMN IF NOT EXISTS contact_email TEXT;
ALTER TABLE properties ADD COLUMN IF NOT EXISTS building_manager_name TEXT;
ALTER TABLE properties ADD COLUMN IF NOT EXISTS building_manager_phone TEXT;

-- Adicionar campos de nota e observações
ALTER TABLE properties ADD COLUMN IF NOT EXISTS internal_notes TEXT;
ALTER TABLE properties ADD COLUMN IF NOT EXISTS highlights TEXT[] DEFAULT '{}';
ALTER TABLE properties ADD COLUMN IF NOT EXISTS public_notes TEXT;
ALTER TABLE properties ADD COLUMN IF NOT EXISTS special_conditions TEXT;

-- Adicionar campos de disponibilidade
ALTER TABLE properties ADD COLUMN IF NOT EXISTS available_from DATE;
ALTER TABLE properties ADD COLUMN IF NOT EXISTS availability_status TEXT;

-- Criar índice para código da propriedade
CREATE INDEX IF NOT EXISTS idx_properties_code ON properties(property_code);

-- Criar índice para localização
CREATE INDEX IF NOT EXISTS idx_properties_location ON properties(latitude, longitude) WHERE latitude IS NOT NULL AND longitude IS NOT NULL;

