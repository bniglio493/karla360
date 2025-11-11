-- Adicionar campos profissionais para propriedades imobiliárias
-- Baseado nas necessidades de um CRM profissional de imóveis

-- Adicionar campos para mídia e visualização
ALTER TABLE properties ADD COLUMN IF NOT EXISTS videos TEXT[] DEFAULT '{}';
ALTER TABLE properties ADD COLUMN IF NOT EXISTS virtual_tour_url TEXT;
ALTER TABLE properties ADD COLUMN IF NOT EXISTS latitude DECIMAL(10, 8);
ALTER TABLE properties ADD COLUMN IF NOT EXISTS longitude DECIMAL(11, 8);

-- Adicionar campos de localização detalhada
ALTER TABLE properties ADD COLUMN IF NOT EXISTS neighborhood TEXT; -- Bairro
ALTER TABLE properties ADD COLUMN IF NOT EXISTS zip_code TEXT; -- CEP
ALTER TABLE properties ADD COLUMN IF NOT EXISTS street TEXT; -- Rua
ALTER TABLE properties ADD COLUMN IF NOT EXISTS street_number TEXT; -- Número
ALTER TABLE properties ADD COLUMN IF NOT EXISTS complement TEXT; -- Complemento

-- Adicionar campos de custos e taxas
ALTER TABLE properties ADD COLUMN IF NOT EXISTS condominium_fee DECIMAL(12,2); -- Condomínio
ALTER TABLE properties ADD COLUMN IF NOT EXISTS iptu DECIMAL(12,2); -- IPTU
ALTER TABLE properties ADD COLUMN IF NOT EXISTS brokerage_fee_percent DECIMAL(5,2); -- Taxa de corretagem (%)
ALTER TABLE properties ADD COLUMN IF NOT EXISTS brokerage_fee_amount DECIMAL(12,2); -- Taxa de corretagem (valor fixo)

-- Adicionar campos de área
ALTER TABLE properties ADD COLUMN IF NOT EXISTS built_area DECIMAL(8,2); -- Área construída
ALTER TABLE properties ADD COLUMN IF NOT EXISTS land_area DECIMAL(8,2); -- Área do terreno
ALTER TABLE properties ADD COLUMN IF NOT EXISTS total_area DECIMAL(8,2); -- Área total (já existe, mas mantendo)

-- Adicionar campos de características e amenidades
ALTER TABLE properties ADD COLUMN IF NOT EXISTS suites INTEGER DEFAULT 0; -- Suítes
ALTER TABLE properties ADD COLUMN IF NOT EXISTS furnished BOOLEAN DEFAULT false; -- Mobiliado
ALTER TABLE properties ADD COLUMN IF NOT EXISTS accepts_pets BOOLEAN DEFAULT false; -- Aceita pets
ALTER TABLE properties ADD COLUMN IF NOT EXISTS has_elevator BOOLEAN DEFAULT false; -- Elevador
ALTER TABLE properties ADD COLUMN IF NOT EXISTS has_pool BOOLEAN DEFAULT false; -- Piscina
ALTER TABLE properties ADD COLUMN IF NOT EXISTS has_gym BOOLEAN DEFAULT false; -- Academia
ALTER TABLE properties ADD COLUMN IF NOT EXISTS has_party_room BOOLEAN DEFAULT false; -- Salão de festas
ALTER TABLE properties ADD COLUMN IF NOT EXISTS has_playground BOOLEAN DEFAULT false; -- Playground
ALTER TABLE properties ADD COLUMN IF NOT EXISTS has_barbecue BOOLEAN DEFAULT false; -- Churrasqueira
ALTER TABLE properties ADD COLUMN IF NOT EXISTS has_security_24h BOOLEAN DEFAULT false; -- Segurança 24h
ALTER TABLE properties ADD COLUMN IF NOT EXISTS has_concierge BOOLEAN DEFAULT false; -- Portaria
ALTER TABLE properties ADD COLUMN IF NOT EXISTS has_garden BOOLEAN DEFAULT false; -- Jardim
ALTER TABLE properties ADD COLUMN IF NOT EXISTS has_terrace BOOLEAN DEFAULT false; -- Terraço

-- Adicionar campos de características e amenidades (continuação)

-- Adicionar campos de identificação e gestão
ALTER TABLE properties ADD COLUMN IF NOT EXISTS property_code TEXT UNIQUE; -- Código da propriedade
ALTER TABLE properties ADD COLUMN IF NOT EXISTS year_built INTEGER; -- Ano de construção
ALTER TABLE properties ADD COLUMN IF NOT EXISTS floor INTEGER; -- Andar
ALTER TABLE properties ADD COLUMN IF NOT EXISTS total_floors INTEGER; -- Total de andares
ALTER TABLE properties ADD COLUMN IF NOT EXISTS unit_number TEXT; -- Número da unidade
ALTER TABLE properties ADD COLUMN IF NOT EXISTS building_name TEXT; -- Nome do prédio

-- Adicionar campos de documentação e contratos
ALTER TABLE properties ADD COLUMN IF NOT EXISTS documents TEXT[] DEFAULT '{}'; -- URLs de documentos
ALTER TABLE properties ADD COLUMN IF NOT EXISTS registration_number TEXT; -- Matrícula
ALTER TABLE properties ADD COLUMN IF NOT EXISTS contract_expiry_date TIMESTAMP WITH TIME ZONE; -- Data de expiração do contrato
ALTER TABLE properties ADD COLUMN IF NOT EXISTS last_inspection_date TIMESTAMP WITH TIME ZONE; -- Data da última vistoria

-- Adicionar campos de informação de contato
ALTER TABLE properties ADD COLUMN IF NOT EXISTS contact_phone TEXT; -- Telefone de contato
ALTER TABLE properties ADD COLUMN IF NOT EXISTS contact_email TEXT; -- Email de contato
ALTER TABLE properties ADD COLUMN IF NOT EXISTS building_manager_name TEXT; -- Nome do síndico
ALTER TABLE properties ADD COLUMN IF NOT EXISTS building_manager_phone TEXT; -- Telefone do síndico

-- Adicionar campos de nota e observações
ALTER TABLE properties ADD COLUMN IF NOT EXISTS internal_notes TEXT; -- Notas internas
ALTER TABLE properties ADD COLUMN IF NOT EXISTS highlights TEXT[] DEFAULT '{}'; -- Destaques
ALTER TABLE properties ADD COLUMN IF NOT EXISTS public_notes TEXT; -- Observações públicas
ALTER TABLE properties ADD COLUMN IF NOT EXISTS special_conditions TEXT; -- Condições especiais

-- Adicionar campos de disponibilidade
ALTER TABLE properties ADD COLUMN IF NOT EXISTS available_from DATE; -- Disponível a partir de
ALTER TABLE properties ADD COLUMN IF NOT EXISTS availability_status TEXT; -- Status de disponibilidade

-- Criar índice para código da propriedade
CREATE INDEX IF NOT EXISTS idx_properties_code ON properties(property_code);

-- Criar índice para localização (latitude/longitude)
CREATE INDEX IF NOT EXISTS idx_properties_location ON properties(latitude, longitude) WHERE latitude IS NOT NULL AND longitude IS NOT NULL;

-- Comentários nas colunas para documentação
COMMENT ON COLUMN properties.videos IS 'Array de URLs de vídeos da propriedade';
COMMENT ON COLUMN properties.virtual_tour_url IS 'URL do tour virtual (360, Matterport, etc.)';
COMMENT ON COLUMN properties.property_code IS 'Código único identificador da propriedade';
COMMENT ON COLUMN properties.suites IS 'Número de suítes';
COMMENT ON COLUMN properties.furnished IS 'Propriedade mobiliada';
COMMENT ON COLUMN properties.accepts_pets IS 'Aceita animais de estimação';
COMMENT ON COLUMN properties.condominium_fee IS 'Valor do condomínio mensal';
COMMENT ON COLUMN properties.iptu IS 'Valor do IPTU anual';
COMMENT ON COLUMN properties.brokerage_fee_percent IS 'Taxa de corretagem em porcentagem';
COMMENT ON COLUMN properties.brokerage_fee_amount IS 'Taxa de corretagem em valor fixo';

