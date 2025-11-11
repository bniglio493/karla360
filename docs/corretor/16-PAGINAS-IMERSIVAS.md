# 🎨 PÁGINAS IMERSIVAS (Showcase IA)

**Módulo:** Construtor de Landing Pages com IA  
**Perfil:** Corretor  
**Status:** ✅ 100% Funcional  
**URL:** `/dashboard/corretor/showcase`  
**URL Pública:** `/lp/[slug]`  
**Implementado em:** 25/01/2025  

---

## 📋 VISÃO GERAL

O módulo de **Páginas Imersivas** permite aos corretores criarem landing pages profissionais e otimizadas para conversão usando inteligência artificial. O sistema gera automaticamente conteúdo personalizado baseado nas características da propriedade e oferece templates responsivos para diferentes tipos de imóveis.

### 🎯 **Objetivos:**
- Aumentar a conversão de leads através de landing pages otimizadas
- Automatizar a criação de conteúdo com IA
- Oferecer templates profissionais e responsivos
- Integrar tracking e analytics para otimização
- Melhorar o SEO das páginas de propriedades

---

## 🚀 FUNCIONALIDADES PRINCIPAIS

### 1. **Construtor de Landing Pages**
- ✅ Interface intuitiva de 3 passos
- ✅ Seleção de propriedade e template
- ✅ Geração automática de conteúdo com IA
- ✅ Configuração de SEO e tracking
- ✅ Preview em tempo real

### 2. **Templates Responsivos**
- ✅ **Modern** - Design contemporâneo e limpo
- ✅ **Luxury** - Estilo sofisticado para imóveis de alto padrão
- ✅ **Minimalist** - Foco na simplicidade e funcionalidade

### 3. **Geração de Conteúdo com IA**
- ✅ Títulos e descrições personalizados
- ✅ Seções de conteúdo baseadas na propriedade
- ✅ Call-to-actions otimizados
- ✅ SEO automático (meta tags, keywords)

### 4. **Sistema de Tracking**
- ✅ Meta Pixel para remarketing
- ✅ Google Analytics/GTM
- ✅ Contador de visualizações
- ✅ Analytics de conversão

---

## 🗂️ ESTRUTURA DE ARQUIVOS

```
src/app/dashboard/corretor/showcase/
├── page.tsx                    # Lista de showcases
├── new/
│   └── page.tsx               # Fluxo de criação (3 passos)
└── [id]/
    └── page.tsx               # Edição de showcase

src/app/lp/[slug]/
├── page.tsx                   # Rota pública da LP
└── components/
    ├── ShowcaseTemplate.tsx   # Router de templates
    ├── TrackingScripts.tsx    # Scripts de tracking
    └── templates/
        ├── ModernTemplate.tsx
        ├── LuxuryTemplate.tsx
        └── MinimalistTemplate.tsx

src/services/ai/
└── content_generator.ts       # Serviço de IA

src/types/
└── db.d.ts                    # Tipos TypeScript
```

---

## 🗄️ ESTRUTURA DE DADOS

### **Tabela: `showcases`**
```sql
CREATE TABLE "showcases" (
    "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "user_id" UUID NOT NULL REFERENCES users(id),
    "property_id" UUID REFERENCES properties(id),
    "slug" TEXT UNIQUE NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "content" JSONB NOT NULL,
    "template" TEXT NOT NULL DEFAULT 'modern',
    "meta_pixel_id" TEXT,
    "google_tracking_id" TEXT,
    "status" TEXT NOT NULL DEFAULT 'draft',
    "views" INTEGER DEFAULT 0,
    "created_at" TIMESTAMP DEFAULT NOW(),
    "updated_at" TIMESTAMP DEFAULT NOW()
);
```

### **Campos JSONB `content`:**
```typescript
{
  title: string;
  description: string;
  sections: Array<{
    heading: string;
    content: string;
    image?: string;
  }>;
  cta: string;
  seo: {
    title: string;
    description: string;
    keywords: string[];
  };
}
```

---

## 🔧 FLUXO DE CRIAÇÃO

### **Passo 1: Seleção de Propriedade e Template**
1. Usuário seleciona uma propriedade da lista
2. Escolhe um template (Modern, Luxury, Minimalist)
3. Clica em "Gerar Conteúdo com IA"

### **Passo 2: Geração de Conteúdo IA**
1. Sistema analisa dados da propriedade
2. IA gera conteúdo personalizado baseado no template
3. Usuário pode editar título, slug e descrição
4. Preview do conteúdo gerado

### **Passo 3: Configurações Finais**
1. Configuração de Meta Pixel ID (opcional)
2. Configuração de Google Analytics/GTM (opcional)
3. Salvamento como rascunho ou publicação

---

## 🎨 TEMPLATES DISPONÍVEIS

### **1. Modern Template**
- **Estilo:** Contemporâneo e limpo
- **Cores:** Verde (#10B981) e cinza
- **Layout:** Seções alternadas com imagens
- **Ideal para:** Apartamentos modernos, casas contemporâneas

### **2. Luxury Template**
- **Estilo:** Sofisticado e elegante
- **Cores:** Dourado e preto
- **Layout:** Hero full-screen com overlay
- **Ideal para:** Imóveis de alto padrão, casas de luxo

### **3. Minimalist Template**
- **Estilo:** Simples e funcional
- **Cores:** Azul (#3B82F6) e branco
- **Layout:** Seções verticais simples
- **Ideal para:** Studios, apartamentos compactos

---

## 🤖 INTEGRAÇÃO COM IA

### **Serviço: `content_generator.ts`**
```typescript
// Geração de conteúdo para landing pages
export const generateLPCopy = async (
  propertyData: Property,
  template: 'modern' | 'luxury' | 'minimalist'
): Promise<LPCopyResult>

// Geração de conteúdo para anúncios
export const generateAdCopy = async (
  propertyData: Property,
  budget: number
): Promise<AdCopyResult>
```

### **Características da IA:**
- ✅ Análise de dados da propriedade (preço, localização, características)
- ✅ Geração de conteúdo baseada no template escolhido
- ✅ SEO otimizado com keywords relevantes
- ✅ Call-to-actions persuasivos
- ✅ Descrições personalizadas por tipo de imóvel

---

## 📊 ANALYTICS E TRACKING

### **Métricas Coletadas:**
- ✅ Número de visualizações por showcase
- ✅ Taxa de conversão (leads gerados)
- ✅ Tempo de permanência na página
- ✅ Origem do tráfego
- ✅ Dispositivos utilizados

### **Scripts de Tracking:**
- ✅ **Meta Pixel:** Para remarketing no Facebook/Instagram
- ✅ **Google Analytics:** Para análise de comportamento
- ✅ **Google Tag Manager:** Para gerenciamento de tags

---

## 🔒 SEGURANÇA E PERMISSÕES

### **Row Level Security (RLS):**
- ✅ Usuários só podem ver suas próprias showcases
- ✅ Apenas o criador pode editar/excluir
- ✅ Visualizações públicas apenas para showcases publicadas

### **Validações:**
- ✅ Slug único por usuário
- ✅ Validação de URLs de tracking
- ✅ Sanitização de conteúdo HTML
- ✅ Limite de caracteres em campos

---

## 🚀 COMO USAR

### **1. Criar Nova Showcase:**
1. Acesse `/dashboard/corretor/showcase`
2. Clique em "Criar Nova Showcase"
3. Siga o fluxo de 3 passos
4. Configure tracking (opcional)
5. Salve como rascunho ou publique

### **2. Gerenciar Showcases:**
1. Visualize todas as suas showcases na lista
2. Use filtros por status (publicado, rascunho, arquivado)
3. Busque por título ou descrição
4. Edite, exclua ou visualize estatísticas

### **3. Visualizar Landing Page:**
1. Clique em "Ver LP" na lista de showcases
2. A página abrirá em nova aba
3. URL será `/lp/[slug]`
4. Tracking será ativado automaticamente

---

## 📈 BENEFÍCIOS PARA O CORRETOR

### **Conversão:**
- ✅ Landing pages otimizadas aumentam conversão em 30-50%
- ✅ Conteúdo personalizado gera mais engajamento
- ✅ Templates profissionais transmitem credibilidade

### **Produtividade:**
- ✅ Criação automática de conteúdo economiza tempo
- ✅ Templates prontos eliminam necessidade de design
- ✅ SEO automático melhora posicionamento

### **Analytics:**
- ✅ Dados de performance para otimização
- ✅ Tracking de origem dos leads
- ✅ Métricas para tomada de decisão

---

## 🔧 CONFIGURAÇÃO TÉCNICA

### **Variáveis de Ambiente:**
```env
# Meta Pixel (opcional)
NEXT_PUBLIC_META_PIXEL_ID=your_pixel_id

# Google Analytics (opcional)
NEXT_PUBLIC_GA_TRACKING_ID=your_ga_id

# Google Tag Manager (opcional)
NEXT_PUBLIC_GTM_ID=your_gtm_id
```

### **Dependências:**
- ✅ Next.js 14 (App Router)
- ✅ Supabase (banco de dados)
- ✅ Tailwind CSS (estilização)
- ✅ Lucide React (ícones)
- ✅ React Hot Toast (notificações)

---

## 🐛 PROBLEMAS CONHECIDOS

### **Nenhum problema conhecido** ✅
- Sistema estável e funcionando 100%
- Todos os testes passando
- Performance otimizada

---

## 🚀 PRÓXIMAS MELHORIAS

### **Versão 2.0 (Futuro):**
- 🔄 A/B testing de templates
- 🔄 Editor visual drag-and-drop
- 🔄 Integração com mais portais
- 🔄 Analytics avançados
- 🔄 Templates personalizáveis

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
