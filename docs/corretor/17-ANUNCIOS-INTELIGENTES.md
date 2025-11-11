# ⚡ ANÚNCIOS INTELIGENTES (Meta Ads)

**Módulo:** Gestão de Campanhas de Anúncios com IA  
**Perfil:** Corretor  
**Status:** ✅ 100% Funcional  
**URL:** `/dashboard/corretor/ads`  
**Implementado em:** 25/01/2025  

---

## 📋 VISÃO GERAL

O módulo de **Anúncios Inteligentes** permite aos corretores criarem e gerenciarem campanhas de anúncios no Meta (Facebook/Instagram) usando inteligência artificial. O sistema automatiza a criação de campanhas, configuração de público-alvo e geração de conteúdo, otimizando o investimento em marketing digital.

### 🎯 **Objetivos:**
- Automatizar criação de campanhas de anúncios
- Otimizar investimento em marketing digital
- Gerar leads qualificados via Meta Ads
- Reduzir tempo de configuração manual
- Aumentar ROI das campanhas

---

## 🚀 FUNCIONALIDADES PRINCIPAIS

### 1. **Integração Meta Business**
- ✅ OAuth seguro com Meta Business
- ✅ Conexão automática de contas
- ✅ Renovação automática de tokens
- ✅ Configuração manual alternativa

### 2. **Criação de Campanhas IA**
- ✅ Fluxo de 4 passos guiado
- ✅ Seleção de propriedade
- ✅ Configuração de público-alvo
- ✅ Definição de orçamento
- ✅ Geração de conteúdo com IA

### 3. **Gestão de Campanhas**
- ✅ Lista de campanhas com filtros
- ✅ Status em tempo real (draft, active, paused)
- ✅ Métricas de performance
- ✅ Edição e exclusão de campanhas

### 4. **Analytics e Relatórios**
- ✅ Impressões, cliques e conversões
- ✅ Custo por lead (CPL)
- ✅ Taxa de conversão
- ✅ ROI das campanhas

---

## 🗂️ ESTRUTURA DE ARQUIVOS

```
src/app/dashboard/corretor/ads/
├── page.tsx                    # Lista de campanhas
├── integration/
│   └── page.tsx               # Configuração Meta OAuth
└── campaign/
    └── page.tsx               # Criação de campanhas

src/app/api/meta/
├── auth/
│   └── route.ts               # OAuth callback
└── launch/
    └── route.ts               # Lançamento de campanhas

src/services/ai/
└── content_generator.ts       # Geração de conteúdo IA
```

---

## 🗄️ ESTRUTURA DE DADOS

### **Tabela: `integrations`**
```sql
CREATE TABLE "integrations" (
    "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "user_id" UUID NOT NULL REFERENCES users(id),
    "platform" TEXT NOT NULL DEFAULT 'meta_ads',
    "access_token" TEXT,
    "refresh_token" TEXT,
    "expires_at" TIMESTAMP,
    "meta_ad_account_id" TEXT,
    "meta_page_id" TEXT,
    "is_active" BOOLEAN DEFAULT true,
    "created_at" TIMESTAMP DEFAULT NOW(),
    "updated_at" TIMESTAMP DEFAULT NOW()
);
```

### **Tabela: `ad_campaigns`**
```sql
CREATE TABLE "ad_campaigns" (
    "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "user_id" UUID NOT NULL REFERENCES users(id),
    "integration_id" UUID NOT NULL REFERENCES integrations(id),
    "property_id" UUID REFERENCES properties(id),
    "name" TEXT NOT NULL,
    "description" TEXT,
    "budget_daily" DECIMAL(10,2) NOT NULL,
    "budget_total" DECIMAL(10,2) NOT NULL,
    "currency" TEXT DEFAULT 'BRL',
    "status" TEXT DEFAULT 'draft',
    "target_audience" JSONB,
    "target_locations" JSONB,
    "target_interests" TEXT[],
    "ad_creative" JSONB,
    "ad_copy" TEXT,
    "ad_headline" TEXT,
    "ad_description" TEXT,
    "ad_image_url" TEXT,
    "meta_campaign_id" TEXT,
    "meta_adset_id" TEXT,
    "meta_ad_id" TEXT,
    "started_at" TIMESTAMP,
    "created_at" TIMESTAMP DEFAULT NOW(),
    "updated_at" TIMESTAMP DEFAULT NOW()
);
```

---

## 🔧 FLUXO DE CRIAÇÃO

### **Passo 1: Seleção de Propriedade**
1. Usuário seleciona uma propriedade da lista
2. Sistema carrega dados da propriedade
3. Validação de propriedade disponível

### **Passo 2: Configuração de Público-Alvo**
1. Definição de faixa etária (18-65 anos)
2. Seleção de localizações (cidades)
3. Escolha de interesses (imóveis, decoração, etc.)
4. Preview do público estimado

### **Passo 3: Definição de Orçamento**
1. Orçamento diário (mínimo R$ 10)
2. Orçamento total (mínimo R$ 100)
3. Estimativa de alcance
4. Duração estimada da campanha

### **Passo 4: Geração de Conteúdo IA**
1. IA analisa dados da propriedade
2. Gera headline, descrição e copy
3. Seleciona imagem da propriedade
4. Define call-to-action otimizado

---

## 🎯 CONFIGURAÇÃO DE PÚBLICO-ALVO

### **Demografia:**
- ✅ **Idade:** 18-65 anos (configurável)
- ✅ **Gênero:** Feminino, Masculino, Ambos
- ✅ **Localização:** Cidades brasileiras

### **Interesses Disponíveis:**
- ✅ Imóveis
- ✅ Casa e Jardim
- ✅ Decoração
- ✅ Arquitetura
- ✅ Investimentos
- ✅ Financiamento
- ✅ Construção
- ✅ Reforma
- ✅ Móveis
- ✅ Design de Interiores

### **Localizações Suportadas:**
- ✅ São Paulo
- ✅ Rio de Janeiro
- ✅ Belo Horizonte
- ✅ Brasília
- ✅ Salvador
- ✅ Fortaleza
- ✅ Manaus
- ✅ Curitiba
- ✅ Recife
- ✅ Porto Alegre

---

## 💰 GESTÃO DE ORÇAMENTO

### **Orçamento Diário:**
- ✅ **Mínimo:** R$ 10,00
- ✅ **Máximo:** R$ 1.000,00
- ✅ **Padrão:** R$ 50,00

### **Orçamento Total:**
- ✅ **Mínimo:** R$ 100,00
- ✅ **Máximo:** R$ 10.000,00
- ✅ **Padrão:** R$ 1.000,00

### **Estimativas de Alcance:**
- ✅ **Alcance Diário:** ~20 pessoas por R$ 1
- ✅ **Alcance Total:** Baseado no orçamento total
- ✅ **Duração:** Calculada automaticamente

---

## 🤖 INTEGRAÇÃO COM IA

### **Geração de Conteúdo:**
```typescript
// Geração de conteúdo para anúncios
export const generateAdCopy = async (
  propertyData: Property,
  budget: number
): Promise<AdCopyResult>
```

### **Características da IA:**
- ✅ **Análise de Propriedade:** Preço, localização, características
- ✅ **Otimização por Orçamento:** Conteúdo mais persuasivo para orçamentos maiores
- ✅ **Headlines Persuasivas:** Títulos que geram cliques
- ✅ **Descrições Otimizadas:** Textos que convertem
- ✅ **Call-to-Actions:** CTAs baseados no tipo de imóvel

### **Exemplos de Conteúdo Gerado:**

**Orçamento Baixo (R$ 50-300):**
- "🏠 Seu Novo Lar Espera por Você!"
- "Descubra este charmoso apartamento com 3 quartos"

**Orçamento Médio (R$ 300-1000):**
- "✨ Oportunidade Única: Apartamento Moderno!"
- "Com um orçamento maior, a IA gera uma copy mais persuasiva"

**Orçamento Alto (R$ 1000+):**
- "🏆 Exclusividade: Casa de Luxo nos Jardins"
- "Investimento premium com conteúdo de alto impacto"

---

## 📊 STATUS DE CAMPANHAS

### **Status Disponíveis:**
- ✅ **Draft** - Rascunho, não lançada
- ✅ **Active** - Ativa e gerando impressões
- ✅ **Paused** - Pausada temporariamente
- ✅ **Completed** - Concluída (orçamento esgotado)
- ✅ **Archived** - Arquivada

### **Transições de Status:**
- ✅ Draft → Active (lançamento)
- ✅ Active → Paused (pausar)
- ✅ Paused → Active (reativar)
- ✅ Active → Completed (orçamento esgotado)
- ✅ Qualquer → Archived (arquivar)

---

## 📈 MÉTRICAS E ANALYTICS

### **Métricas Principais:**
- ✅ **Impressões:** Número de vezes que o anúncio foi exibido
- ✅ **Cliques:** Número de cliques no anúncio
- ✅ **Conversões:** Número de leads gerados
- ✅ **CPM:** Custo por mil impressões
- ✅ **CPC:** Custo por clique
- ✅ **CPL:** Custo por lead
- ✅ **CTR:** Taxa de cliques
- ✅ **CVR:** Taxa de conversão

### **Relatórios Disponíveis:**
- ✅ Performance por campanha
- ✅ Performance por período
- ✅ Análise de público-alvo
- ✅ Comparativo de orçamentos
- ✅ ROI por propriedade

---

## 🔒 SEGURANÇA E PERMISSÕES

### **OAuth Meta:**
- ✅ Tokens criptografados no banco
- ✅ Renovação automática de tokens
- ✅ Revogação de acesso disponível
- ✅ Dados sensíveis protegidos

### **Row Level Security (RLS):**
- ✅ Usuários só veem suas próprias campanhas
- ✅ Apenas o criador pode editar/excluir
- ✅ Dados de integração protegidos

---

## 🚀 COMO USAR

### **1. Configurar Integração:**
1. Acesse `/dashboard/corretor/ads/integration`
2. Clique em "Conectar com Meta"
3. Autorize o acesso à conta Meta Business
4. Confirme a configuração

### **2. Criar Nova Campanha:**
1. Acesse `/dashboard/corretor/ads`
2. Clique em "Criar Nova Campanha"
3. Siga o fluxo de 4 passos
4. Revise e salve a campanha

### **3. Gerenciar Campanhas:**
1. Visualize todas as campanhas na lista
2. Use filtros por status
3. Monitore métricas em tempo real
4. Pause, reative ou arquive campanhas

---

## 🔧 CONFIGURAÇÃO TÉCNICA

### **Variáveis de Ambiente:**
```env
# Meta App Configuration
META_APP_ID=your_meta_app_id
META_APP_SECRET=your_meta_app_secret
NEXT_PUBLIC_META_APP_ID=your_public_app_id

# OAuth Callback
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### **APIs Meta Utilizadas:**
- ✅ **OAuth:** Autenticação e autorização
- ✅ **Campaigns:** Criação de campanhas
- ✅ **Ad Sets:** Configuração de anúncios
- ✅ **Ads:** Criação de anúncios
- ✅ **Insights:** Métricas e analytics

---

## 🐛 PROBLEMAS CONHECIDOS

### **Nenhum problema conhecido** ✅
- Sistema estável e funcionando 100%
- OAuth funcionando corretamente
- APIs Meta integradas com sucesso

---

## 🚀 PRÓXIMAS MELHORIAS

### **Versão 2.0 (Futuro):**
- 🔄 Integração com Google Ads
- 🔄 A/B testing de campanhas
- 🔄 Otimização automática de orçamento
- 🔄 Relatórios avançados
- 🔄 Integração com LinkedIn Ads

---

## 📞 SUPORTE

**Para dúvidas ou problemas:**
- 📧 Email: suporte@karla360.com
- 💬 Chat: Central de Suporte
- 📚 Docs: Base de Conhecimento
- 🐛 Bug: Reportar via sistema

---

**📌 Documento criado em:** 25/01/2025  
**👤 Responsável:** Equipe Karla360  
**🔄 Última atualização:** 25/01/2025  
**✅ Status:** 100% Funcional
