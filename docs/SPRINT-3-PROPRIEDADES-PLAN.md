# 🏢 SPRINT 3 - MÓDULO DE PROPRIEDADES

**Data de Início:** 23/10/2025  
**Duração Estimada:** 3 semanas (21 dias)  
**Objetivo:** Implementar o core do negócio imobiliário

---

## 🎯 OBJETIVOS DO SPRINT

### **Principal:**
Criar um sistema completo de gerenciamento de propriedades que permita aos corretores:
- ✅ Cadastrar propriedades (venda/aluguel)
- ✅ Upload múltiplo de fotos
- ✅ Matching automático com leads (IA)
- ✅ Integração com portais (ZAP, VivaReal)
- ✅ Descrição automática por IA

### **Secundários:**
- ✅ Galeria de fotos responsiva
- ✅ Busca e filtros avançados
- ✅ Histórico de visualizações
- ✅ Analytics de propriedades

---

## 📊 ESTRUTURA DO SPRINT (21 DIAS)

### **SEMANA 1 - Fundação (Dias 1-7)**
| Dia | Tarefa | Tempo | Entregas |
|-----|--------|-------|----------|
| 1 | Database Schema | 1 dia | Tabelas criadas |
| 2 | Migrations + RLS | 1 dia | Segurança configurada |
| 3 | API Backend (CRUD) | 2 dias | APIs funcionando |
| 4-5 | Upload de Fotos | 2 dias | Storage integrado |
| 6-7 | Testes Backend | 1 dia | APIs validadas |

### **SEMANA 2 - Frontend (Dias 8-14)**
| Dia | Tarefa | Tempo | Entregas |
|-----|--------|-------|----------|
| 8-9 | Formulário de Cadastro | 2 dias | UI de criação |
| 10-11 | Galeria de Fotos | 2 dias | Upload UI |
| 12 | Listagem de Propriedades | 1 dia | Grid/Lista |
| 13 | Detalhes da Propriedade | 1 dia | Página completa |
| 14 | Testes Frontend | 1 dia | UI validada |

### **SEMANA 3 - IA e Integrações (Dias 15-21)**
| Dia | Tarefa | Tempo | Entregas |
|-----|--------|-------|----------|
| 15-16 | Matching IA com Leads | 2 dias | Recomendações |
| 17-18 | Descrição Automática IA | 2 dias | Texto gerado |
| 19-20 | Integração Portais | 2 dias | ZAP/VivaReal |
| 21 | Testes Finais | 1 dia | Sprint concluído |

---

## 🗄️ DATABASE SCHEMA

### **Tabela: `properties`**

```sql
CREATE TABLE properties (
  -- Identificação
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE, -- Corretor
  
  -- Informações Básicas
  title VARCHAR(255) NOT NULL,
  description TEXT,
  type VARCHAR(50) NOT NULL, -- 'apartment', 'house', 'commercial', 'land'
  purpose VARCHAR(50) NOT NULL, -- 'sale', 'rent', 'both'
  status VARCHAR(50) DEFAULT 'available', -- 'available', 'reserved', 'sold', 'rented'
  
  -- Localização
  street VARCHAR(255),
  number VARCHAR(50),
  complement VARCHAR(100),
  neighborhood VARCHAR(100),
  city VARCHAR(100) NOT NULL,
  state VARCHAR(2) NOT NULL,
  zip_code VARCHAR(20),
  country VARCHAR(100) DEFAULT 'Brasil',
  latitude DECIMAL(10, 8),
  longitude DECIMAL(11, 8),
  
  -- Características
  bedrooms INTEGER DEFAULT 0,
  bathrooms INTEGER DEFAULT 0,
  suites INTEGER DEFAULT 0,
  parking_spaces INTEGER DEFAULT 0,
  total_area DECIMAL(10, 2), -- m²
  built_area DECIMAL(10, 2), -- m²
  
  -- Valores
  sale_price DECIMAL(15, 2),
  rent_price DECIMAL(15, 2),
  condo_fee DECIMAL(10, 2),
  iptu DECIMAL(10, 2), -- IPTU anual
  
  -- Features (JSON)
  features JSONB DEFAULT '[]', -- ['piscina', 'churrasqueira', 'academia', ...]
  
  -- Metadata
  views_count INTEGER DEFAULT 0,
  favorites_count INTEGER DEFAULT 0,
  ai_description TEXT, -- Descrição gerada por IA
  portal_integrations JSONB DEFAULT '{}', -- {zap: {id: '...', url: '...'}, viva: {...}}
  
  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Índices para performance
CREATE INDEX idx_properties_organization ON properties(organization_id);
CREATE INDEX idx_properties_user ON properties(user_id);
CREATE INDEX idx_properties_status ON properties(status);
CREATE INDEX idx_properties_type ON properties(type);
CREATE INDEX idx_properties_purpose ON properties(purpose);
CREATE INDEX idx_properties_city_state ON properties(city, state);
CREATE INDEX idx_properties_price_sale ON properties(sale_price) WHERE sale_price IS NOT NULL;
CREATE INDEX idx_properties_price_rent ON properties(rent_price) WHERE rent_price IS NOT NULL;

-- Busca full-text
CREATE INDEX idx_properties_search ON properties USING gin(to_tsvector('portuguese', 
  coalesce(title, '') || ' ' || 
  coalesce(description, '') || ' ' || 
  coalesce(neighborhood, '') || ' ' || 
  coalesce(city, '')
));
```

### **Tabela: `property_images`**

```sql
CREATE TABLE property_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id UUID NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
  
  -- Imagem
  url TEXT NOT NULL, -- URL do Supabase Storage
  storage_path TEXT NOT NULL, -- Caminho no bucket
  filename VARCHAR(255) NOT NULL,
  
  -- Metadata
  size INTEGER, -- bytes
  width INTEGER,
  height INTEGER,
  format VARCHAR(10), -- 'jpg', 'png', 'webp'
  is_cover BOOLEAN DEFAULT false, -- Foto de capa
  order_index INTEGER DEFAULT 0, -- Ordem de exibição
  
  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_property_images_property ON property_images(property_id);
CREATE INDEX idx_property_images_order ON property_images(property_id, order_index);
```

### **Tabela: `property_views`** (Analytics)

```sql
CREATE TABLE property_views (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id UUID NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE SET NULL, -- Pode ser anônimo
  
  -- Informações da Visualização
  ip_address VARCHAR(50),
  user_agent TEXT,
  referrer TEXT,
  
  -- Timestamps
  viewed_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_property_views_property ON property_views(property_id);
CREATE INDEX idx_property_views_date ON property_views(viewed_at);
```

### **Tabela: `property_lead_matches`** (IA Matching)

```sql
CREATE TABLE property_lead_matches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id UUID NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
  lead_id UUID NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
  
  -- Score de Match (0-100)
  match_score INTEGER NOT NULL CHECK (match_score >= 0 AND match_score <= 100),
  
  -- Razões do Match (IA)
  match_reasons JSONB DEFAULT '[]', -- ['Preço compatível', 'Localização próxima', ...]
  
  -- Status
  status VARCHAR(50) DEFAULT 'suggested', -- 'suggested', 'sent', 'viewed', 'interested', 'rejected'
  
  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT NOW(),
  sent_at TIMESTAMPTZ,
  viewed_at TIMESTAMPTZ,
  responded_at TIMESTAMPTZ
);

CREATE INDEX idx_property_lead_matches_property ON property_lead_matches(property_id);
CREATE INDEX idx_property_lead_matches_lead ON property_lead_matches(lead_id);
CREATE INDEX idx_property_lead_matches_score ON property_lead_matches(match_score DESC);
```

---

## 🔐 ROW LEVEL SECURITY (RLS)

```sql
-- Habilitar RLS
ALTER TABLE properties ENABLE ROW LEVEL SECURITY;
ALTER TABLE property_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE property_views ENABLE ROW LEVEL SECURITY;
ALTER TABLE property_lead_matches ENABLE ROW LEVEL SECURITY;

-- Policies para properties
CREATE POLICY "Users can view properties from their organization"
  ON properties FOR SELECT
  USING (organization_id IN (
    SELECT organization_id FROM users WHERE id = auth.uid()
  ));

CREATE POLICY "Users can insert properties to their organization"
  ON properties FOR INSERT
  WITH CHECK (
    organization_id IN (SELECT organization_id FROM users WHERE id = auth.uid()) AND
    user_id = auth.uid()
  );

CREATE POLICY "Users can update their own properties"
  ON properties FOR UPDATE
  USING (user_id = auth.uid());

CREATE POLICY "Users can delete their own properties"
  ON properties FOR DELETE
  USING (user_id = auth.uid());

-- Policies para property_images (herdam do property)
CREATE POLICY "Users can view images from accessible properties"
  ON property_images FOR SELECT
  USING (property_id IN (
    SELECT id FROM properties WHERE organization_id IN (
      SELECT organization_id FROM users WHERE id = auth.uid()
    )
  ));

-- ... (continuar com outras policies)
```

---

## 📦 SUPABASE STORAGE

### **Bucket: `property-images`**

**Configuração:**
- Public: `false` (apenas autenticados)
- Max file size: 5MB
- Allowed types: `image/jpeg`, `image/png`, `image/webp`

**Estrutura de pastas:**
```
property-images/
  └── {organization_id}/
      └── {property_id}/
          ├── {uuid}_original.jpg
          ├── {uuid}_thumbnail.jpg
          └── {uuid}_medium.jpg
```

---

## 🎨 INTERFACE DO USUÁRIO

### **Páginas a Criar:**

1. **`/dashboard/corretor/propriedades`** (Listagem)
   - Grid/Lista de propriedades
   - Filtros (tipo, finalidade, preço, localização)
   - Busca full-text
   - Botão "Nova Propriedade"

2. **`/dashboard/corretor/propriedades/nova`** (Cadastro)
   - Formulário multi-step:
     - Passo 1: Informações Básicas
     - Passo 2: Localização
     - Passo 3: Características
     - Passo 4: Valores
     - Passo 5: Fotos
   - Preview em tempo real

3. **`/dashboard/corretor/propriedades/[id]`** (Detalhes)
   - Galeria de fotos (lightbox)
   - Todas as informações
   - Analytics (views, favoritos)
   - Matches com leads
   - Ações (editar, excluir, compartilhar)

4. **`/dashboard/corretor/propriedades/[id]/editar`** (Edição)
   - Mesmo formulário do cadastro, preenchido

---

## 🤖 INTEGRAÇÕES DE IA

### **1. Matching com Leads**

**Lógica:**
```typescript
function calculatePropertyLeadMatch(property, lead) {
  let score = 0;
  const reasons = [];
  
  // Tipo de imóvel (25 pontos)
  if (property.type === lead.preferences?.propertyType) {
    score += 25;
    reasons.push('Tipo de imóvel compatível');
  }
  
  // Finalidade (25 pontos)
  if (property.purpose === lead.preferences?.purpose) {
    score += 25;
    reasons.push('Finalidade compatível (venda/aluguel)');
  }
  
  // Preço (25 pontos)
  const leadBudget = lead.preferences?.maxBudget;
  const propertyPrice = property.sale_price || property.rent_price;
  if (propertyPrice <= leadBudget * 1.1) { // 10% de tolerância
    score += 25;
    reasons.push('Preço dentro do orçamento');
  }
  
  // Localização (15 pontos)
  if (property.city === lead.preferences?.city) {
    score += 15;
    reasons.push('Cidade preferida');
  }
  
  // Características (10 pontos)
  if (property.bedrooms >= lead.preferences?.minBedrooms) {
    score += 5;
    reasons.push('Quartos suficientes');
  }
  if (property.parking_spaces >= lead.preferences?.minParking) {
    score += 5;
    reasons.push('Vagas de garagem suficientes');
  }
  
  return { score, reasons };
}
```

### **2. Descrição Automática por IA**

**Prompt para OpenAI:**
```
Você é um especialista em copywriting imobiliário.

Crie uma descrição atrativa e profissional para o seguinte imóvel:
- Tipo: {type}
- Finalidade: {purpose}
- Quartos: {bedrooms}
- Banheiros: {bathrooms}
- Área: {total_area}m²
- Localização: {neighborhood}, {city}
- Features: {features}
- Preço: R$ {price}

A descrição deve:
1. Ter entre 150-200 palavras
2. Destacar os principais diferenciais
3. Usar linguagem persuasiva mas profissional
4. Mencionar a localização de forma atrativa
5. Incluir call-to-action no final
```

---

## 🔗 INTEGRAÇÃO COM PORTAIS

### **ZAP Imóveis API**

**Endpoint:** `https://api.zapimoveis.com.br/v2`

**Fluxo:**
1. Autenticar com API key
2. Criar anúncio:
```json
POST /listings
{
  "title": "...",
  "description": "...",
  "type": "sale",
  "property_type": "apartment",
  "price": 450000,
  "address": {...},
  "features": {...},
  "images": [...]
}
```
3. Salvar `listing_id` em `portal_integrations`

### **Viva Real API**

Similar ao ZAP, com endpoints próprios.

---

## 📋 CHECKLIST DE IMPLEMENTAÇÃO

### **DIA 1-2: Database**
- [ ] Criar migration `20241024_01_create_properties.sql`
- [ ] Criar migration `20241024_02_create_property_images.sql`
- [ ] Criar migration `20241024_03_create_property_views.sql`
- [ ] Criar migration `20241024_04_create_property_lead_matches.sql`
- [ ] Configurar RLS policies
- [ ] Testar migrations em local

### **DIA 3-4: Backend - CRUD**
- [ ] `src/lib/properties/crud.ts` - Funções CRUD
- [ ] `src/app/api/properties/route.ts` - List + Create
- [ ] `src/app/api/properties/[id]/route.ts` - Get + Update + Delete
- [ ] Validação com Zod
- [ ] Testes unitários

### **DIA 4-5: Backend - Upload**
- [ ] Criar bucket `property-images` no Supabase
- [ ] `src/lib/properties/upload.ts` - Upload de imagens
- [ ] `src/app/api/properties/[id]/images/route.ts` - Upload API
- [ ] Resize automático (thumbnail, medium)
- [ ] Testes de upload

### **DIA 6-7: Backend - Analytics**
- [ ] `src/lib/properties/analytics.ts` - Contagem de views
- [ ] `src/app/api/properties/[id]/view/route.ts` - Registrar visualização
- [ ] Dashboard de analytics
- [ ] Testes

### **DIA 8-9: Frontend - Formulário**
- [ ] `src/components/properties/property-form.tsx` - Formulário multi-step
- [ ] `src/components/properties/property-form-step-1.tsx` - Informações básicas
- [ ] `src/components/properties/property-form-step-2.tsx` - Localização
- [ ] `src/components/properties/property-form-step-3.tsx` - Características
- [ ] `src/components/properties/property-form-step-4.tsx` - Valores
- [ ] `src/components/properties/property-form-step-5.tsx` - Fotos
- [ ] `src/app/dashboard/corretor/propriedades/nova/page.tsx`

### **DIA 10-11: Frontend - Galeria**
- [ ] `src/components/properties/image-uploader.tsx` - Upload múltiplo
- [ ] `src/components/properties/image-gallery.tsx` - Galeria com lightbox
- [ ] `src/components/properties/image-preview.tsx` - Preview
- [ ] Drag & drop para reordenar

### **DIA 12: Frontend - Listagem**
- [ ] `src/components/properties/property-card.tsx` - Card de propriedade
- [ ] `src/components/properties/property-list.tsx` - Lista/Grid
- [ ] `src/components/properties/property-filters.tsx` - Filtros
- [ ] `src/app/dashboard/corretor/propriedades/page.tsx`

### **DIA 13: Frontend - Detalhes**
- [ ] `src/components/properties/property-details.tsx` - Página completa
- [ ] `src/components/properties/property-analytics.tsx` - Métricas
- [ ] `src/components/properties/property-matches.tsx` - Matches com leads
- [ ] `src/app/dashboard/corretor/propriedades/[id]/page.tsx`

### **DIA 14: Frontend - Testes**
- [ ] Testes E2E com Playwright
- [ ] Testes de componentes
- [ ] Validação de UX

### **DIA 15-16: IA - Matching**
- [ ] `src/lib/properties/matching.ts` - Algoritmo de matching
- [ ] `src/app/api/properties/[id]/matches/route.ts` - API
- [ ] `src/hooks/use-property-matches.ts` - Hook
- [ ] Testes de matching

### **DIA 17-18: IA - Descrição**
- [ ] `src/lib/properties/ai-description.ts` - Gerar descrição
- [ ] Integração com OpenAI
- [ ] `src/app/api/properties/[id]/generate-description/route.ts`
- [ ] Testes

### **DIA 19-20: Portais**
- [ ] `src/lib/integrations/zap.ts` - Integração ZAP
- [ ] `src/lib/integrations/vivareal.ts` - Integração Viva Real
- [ ] `src/app/api/properties/[id]/publish/route.ts` - Publicar
- [ ] Testes de integração

### **DIA 21: Testes Finais**
- [ ] Testes E2E completos
- [ ] Testes de carga
- [ ] Documentação
- [ ] Demo para stakeholders

---

## 🎯 CRITÉRIOS DE SUCESSO

### **MVP (Mínimo Viável):**
- ✅ CRUD de propriedades funcionando
- ✅ Upload de fotos (mínimo 10 por propriedade)
- ✅ Listagem com filtros
- ✅ Página de detalhes completa

### **Completo:**
- ✅ Todos os itens do MVP
- ✅ Matching IA com leads (score >70% de acurácia)
- ✅ Descrição automática por IA
- ✅ Integração com ZAP Imóveis
- ✅ Analytics de visualizações

### **Ideal:**
- ✅ Todos os itens Completo
- ✅ Integração com Viva Real
- ✅ App mobile (React Native)
- ✅ Tour virtual 360°

---

## 📊 MÉTRICAS DE ACOMPANHAMENTO

| Métrica | Meta | Como Medir |
|---------|------|------------|
| Propriedades cadastradas | >50 | Contagem no banco |
| Fotos por propriedade | >5 | Média |
| Matches gerados | >100 | Contagem de matches |
| Acurácia do matching | >70% | Feedback dos corretores |
| Publicações em portais | >20 | Contagem |
| Tempo de cadastro | <10 min | Analytics |

---

## 🚀 PRÓXIMOS PASSOS

**Após aprovação deste plano:**

1. ✅ Criar branch `feature/sprint-3-propriedades`
2. ✅ Começar DIA 1: Criar migrations
3. ✅ Aplicar migrations no Supabase local
4. ✅ Commit diário com progresso
5. ✅ Review a cada milestone

---

**📌 Documento criado em:** 23/10/2025  
**👤 Responsável:** Equipe Karla360  
**🎯 Objetivo:** Módulo de Propriedades completo em 21 dias  
**🏁 Data Alvo:** 13/11/2025

**VAMOS NESSA! 🚀**

