# 🏗️ ARQUITETURA DO SISTEMA KARLA360

**Versão:** 1.0.0  
**Data:** Janeiro 2025  
**Status:** Produção

---

## 📋 VISÃO GERAL

**Karla360** é uma plataforma SaaS imobiliária completa com IA integrada, oferecendo CRM omnichannel, gestão de leads, analytics em tempo real e sistema de assinaturas hierárquico.

---

## 🎯 TIPOS DE USUÁRIO E HIERARQUIA

### **1. BROKER** (R$ 997/mês)
- **Função:** Gerencia múltiplas imobiliárias
- **Permissões:** Acesso total ao sistema
- **Recursos:** Relatórios consolidados, gestão de grupos, analytics avançado

### **2. IMOBILIÁRIA OWNER** (R$ 497/mês)
- **Função:** Proprietário de imobiliária
- **Permissões:** Gestão completa da própria organização
- **Recursos:** Gestão de corretores, leads, propriedades, analytics

### **3. LEADERSHIP GROUP** (R$ 297/mês)
- **Função:** Líder de equipe dentro da imobiliária
- **Permissões:** Gestão de equipe limitada
- **Recursos:** Supervisão de corretores, relatórios de equipe

### **4. CORRETOR** (R$ 197/mês)
- **Função:** Corretor individual
- **Permissões:** Gestão de próprios leads e propriedades
- **Recursos:** CRM pessoal, agentes IA, WhatsApp integrado

---

## 🛠️ STACK TECNOLÓGICA

### **Frontend**
- **Framework:** Next.js 14 (App Router)
- **Linguagem:** TypeScript
- **UI:** React 18 + Tailwind CSS
- **Componentes:** Radix UI + Lucide Icons
- **Estado:** Zustand + React Query
- **Animações:** Framer Motion

### **Backend**
- **Database:** Supabase (PostgreSQL)
- **Auth:** Supabase Auth
- **Real-time:** Supabase Realtime
- **Storage:** Supabase Storage
- **API:** Next.js API Routes

### **Integrações**
- **Pagamentos:** Stripe
- **WhatsApp:** Baileys 6.6.0 + WhatsApp Web.js
- **IA:** OpenAI GPT-4 + Anthropic Claude + Google AI
- **Calendário:** Google Calendar API
- **Email:** Resend
- **SMS:** Twilio

### **DevOps**
- **Deploy:** Vercel
- **Monitoramento:** Vercel Analytics
- **Logs:** Pino + Console
- **Testes:** Jest + Playwright

---

## 🗄️ ARQUITETURA DO BANCO DE DADOS

### **Tabelas Principais**

```sql
-- Organizações (Multi-tenant)
organizations
├── id, name, type, subscription_type
├── settings, created_at, updated_at

-- Usuários e Permissões
users
├── id, email, name, role
├── organization_id, subscription_id
├── permissions, created_at

-- Leads e CRM
leads
├── id, name, email, phone
├── organization_id, assigned_to
├── status, source, created_at

-- Propriedades
properties
├── id, title, description, price
├── organization_id, created_by
├── status, type, location

-- Mensagens e Comunicação
messages
├── id, content, type, channel
├── lead_id, user_id, organization_id
├── created_at, status

-- Agentes IA
ai_agents
├── id, name, prompt, model
├── organization_id, is_active
├── settings, created_at
```

### **Sistema de Permissões (RLS)**
- **Row Level Security** implementado
- **Políticas por organização**
- **Controle granular de acesso**

---

## 🏛️ ARQUITETURA DO SISTEMA

```
┌─────────────────────────────────────────────────────────────┐
│                    FRONTEND (Next.js 14)                   │
│  ┌─────────────┬──────────────┬─────────────┬─────────────┐ │
│  │   Admin     │   Corretor   │ Imobiliária │   Broker    │ │
│  │  Dashboard  │   Dashboard  │  Dashboard  │  Dashboard  │ │
│  └─────────────┴──────────────┴─────────────┴─────────────┘ │
└─────────────────────────────────────────────────────────────┘
                           ↓ ↑
┌─────────────────────────────────────────────────────────────┐
│                    API ROUTES (Next.js)                     │
│  /api/leads • /api/messages • /api/analytics • /api/ai      │
│  /api/whatsapp • /api/support • /api/webhooks               │
└─────────────────────────────────────────────────────────────┘
                           ↓ ↑
┌─────────────────────────────────────────────────────────────┐
│                    BACKEND (Supabase)                       │
│  ┌─────────────┬──────────────┬─────────────┬─────────────┐ │
│  │ PostgreSQL  │    Auth      │  Realtime   │  Storage    │ │
│  │  Database   │   System     │   Updates   │   Files     │ │
│  └─────────────┴──────────────┴─────────────┴─────────────┘ │
└─────────────────────────────────────────────────────────────┘
                           ↓ ↑
┌─────────────────────────────────────────────────────────────┐
│                  INTEGRAÇÕES EXTERNAS                       │
│  ┌─────────────┬──────────────┬─────────────┬─────────────┐ │
│  │   Stripe    │  WhatsApp    │     IA      │   Google    │ │
│  │  Payments   │   Baileys    │  OpenAI/    │  Calendar   │ │
│  │             │              │  Anthropic  │             │ │
│  └─────────────┴──────────────┴─────────────┴─────────────┘ │
└─────────────────────────────────────────────────────────────┘
```

---

## 🔄 FLUXOS PRINCIPAIS

### **1. Fluxo de Lead**
```
WhatsApp → Agente IA → Qualificação → CRM → Corretor → Conversão
```

### **2. Fluxo de Pagamento**
```
Stripe → Webhook → Supabase → Atualização Status → Notificação
```

### **3. Fluxo de Mensagens**
```
Canal → MessageProcessor → AgentRouter → IA Agent → Resposta → Canal
```

---

## 📁 ESTRUTURA DE PASTAS

```
src/
├── app/                    # Next.js App Router
│   ├── (auth)/            # Páginas de autenticação
│   ├── dashboard/         # Dashboards por tipo de usuário
│   ├── api/               # API Routes
│   └── globals.css        # Estilos globais
├── components/            # Componentes React
│   ├── ui/               # Componentes base (Radix UI)
│   ├── forms/            # Formulários
│   ├── charts/           # Gráficos (Recharts)
│   └── layout/           # Layouts
├── lib/                  # Utilitários
│   ├── supabase/         # Cliente Supabase
│   ├── stripe/           # Cliente Stripe
│   ├── ai/               # Serviços de IA
│   └── utils.ts          # Funções utilitárias
├── hooks/                # Custom Hooks
├── types/                # Definições TypeScript
└── services/             # Serviços externos
    ├── whatsapp/         # Integração WhatsApp
    ├── ai/               # Serviços de IA
    └── email/            # Serviços de email
```

---

## 🚀 FUNCIONALIDADES PRINCIPAIS

### **Para Corretores**
- ✅ CRM de leads com pipeline de vendas
- ✅ Agentes IA para qualificação automática
- ✅ WhatsApp integrado com Baileys
- ✅ Gestão de propriedades
- ✅ Analytics pessoal

### **Para Imobiliárias**
- ✅ Gestão de equipe e corretores
- ✅ Relatórios consolidados
- ✅ Configuração de agentes IA
- ✅ Gestão de campanhas
- ✅ Analytics organizacional

### **Para Brokers**
- ✅ Gestão de múltiplas imobiliárias
- ✅ Relatórios executivos
- ✅ Controle total do sistema
- ✅ Analytics avançado
- ✅ Gestão de assinaturas

---

## 🔐 SEGURANÇA

### **Autenticação**
- **Supabase Auth** com JWT
- **Sessões seguras** com refresh tokens
- **Multi-factor authentication** (opcional)

### **Autorização**
- **Row Level Security (RLS)** no Supabase
- **Sistema de permissões** granular
- **Controle de acesso** por organização

### **Dados**
- **Criptografia** em trânsito e repouso
- **Backup automático** diário
- **Logs de auditoria** completos

---

## 📊 MONITORAMENTO

### **Métricas**
- **Performance:** Vercel Analytics
- **Erros:** Console logs + Sentry
- **Uso:** Supabase Dashboard
- **Pagamentos:** Stripe Dashboard

### **Alertas**
- **Sistema down:** Notificação imediata
- **Erros críticos:** Email + Slack
- **Uso excessivo:** Alertas de limite

---

## 🚀 DEPLOY E PRODUÇÃO

### **Ambiente de Produção**
- **Frontend:** Vercel (CDN global)
- **Backend:** Supabase (Cloud)
- **Domínio:** karla360.com.br
- **SSL:** Automático (Vercel)

### **Backup e Recuperação**
- **Backup automático** diário
- **Retenção:** 30 dias
- **Recuperação:** < 1 hora

---

## 📈 ESCALABILIDADE

### **Atual**
- **Usuários:** 1.000 simultâneos
- **Leads:** 100.000/mês
- **Mensagens:** 1M/mês

### **Planejado**
- **Usuários:** 10.000 simultâneos
- **Leads:** 1M/mês
- **Mensagens:** 10M/mês

---

## 🔧 MANUTENÇÃO

### **Atualizações**
- **Frontend:** Deploy automático (Vercel)
- **Backend:** Migrations (Supabase)
- **Dependências:** Semanal

### **Monitoramento**
- **Uptime:** 99.9%
- **Performance:** < 2s carregamento
- **Disponibilidade:** 24/7

---

**Sistema desenvolvido com foco em performance, segurança e escalabilidade para o mercado imobiliário brasileiro.**
