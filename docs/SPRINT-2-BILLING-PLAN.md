# 🚀 SPRINT 2 - BILLING COMPLETO

**Data de Início:** 23/10/2025  
**Duração:** 2 semanas (10 dias úteis)  
**Branch:** `feature/sprint-2-billing`  
**Objetivo:** Implementar sistema completo de billing com Stripe

---

## 🎯 OBJETIVOS DO SPRINT

1. ✅ Configurar Stripe (test mode)
2. ✅ Implementar Customer Management
3. ✅ Implementar Subscription Management
4. ✅ Webhooks do Stripe
5. ✅ UI de Billing (Corretor, Imobiliária, Broker)
6. ✅ Billing hierárquico (Broker paga por todos)
7. ✅ Histórico de invoices

---

## 📊 ESTRUTURA DE BILLING HIERÁRQUICA

### **Nível 1: Broker** (Paga por tudo)
- Assinatura única que cobre:
  - Sua conta de Broker
  - Todas as Imobiliárias vinculadas
  - Todos os Corretores das Imobiliárias
  - Todos os grupos de liderança

### **Nível 2: Imobiliária** (Opcional - se não tiver Broker)
- Assinatura única que cobre:
  - Sua conta de Imobiliária
  - Todos os Corretores vinculados
  - Todos os grupos de liderança

### **Nível 3: Corretor** (Opcional - se independente)
- Assinatura individual
  - Apenas sua conta

---

## 💰 PLANOS E PREÇOS

### **Corretor Individual**
| Plano | Preço | Leads | Propriedades | IA | Suporte |
|-------|-------|-------|--------------|-----|---------|
| **Básico** | R$ 97/mês | 100 | 50 | Básico | Email |
| **Pro** | R$ 197/mês | 500 | 200 | Avançado | Chat |
| **Premium** | R$ 397/mês | Ilimitado | Ilimitado | Completo | Prioritário |

### **Imobiliária**
| Plano | Preço | Corretores | Leads | Propriedades | Recursos |
|-------|-------|------------|-------|--------------|----------|
| **Starter** | R$ 497/mês | Até 10 | 1.000 | 500 | Básicos |
| **Growth** | R$ 997/mês | Até 30 | 5.000 | 2.000 | Avançados |
| **Enterprise** | R$ 1.997/mês | Ilimitado | Ilimitado | Ilimitado | Completos |

### **Broker**
| Plano | Preço | Imobiliárias | Corretores | Recursos |
|-------|-------|--------------|------------|----------|
| **Standard** | R$ 1.497/mês | Até 5 | Até 50 | Completos |
| **Professional** | R$ 2.997/mês | Até 20 | Até 200 | Completos + API |
| **Enterprise** | Sob consulta | Ilimitado | Ilimitado | Customizados |

---

## 🗓️ ROADMAP DETALHADO (10 DIAS)

### **DIA 1: Setup do Stripe** ✅ HOJE
**Objetivo:** Configurar Stripe e criar produtos

**Tarefas:**
1. ✅ Criar conta Stripe (modo test)
2. ✅ Configurar chaves da API no `.env.local`
3. ✅ Criar produtos no Stripe (usando MCP)
   - Corretor: Básico, Pro, Premium
   - Imobiliária: Starter, Growth, Enterprise
   - Broker: Standard, Professional, Enterprise
4. ✅ Configurar preços (BRL, recorrente mensal)
5. ✅ Testar MCP Stripe tools
6. ✅ Criar migration `subscriptions` e `subscription_items`
7. ✅ Commit: "feat(billing): configurar Stripe e criar produtos"

**Entregas:**
- ✅ Stripe configurado em test mode
- ✅ 9 produtos criados
- ✅ 9 preços configurados
- ✅ Migration do banco criada

---

### **DIA 2: Customer Management**
**Objetivo:** Sincronizar users com Stripe Customers

**Tarefas:**
1. Criar função `createStripeCustomer(userId)`
2. Criar função `updateStripeCustomer(userId, data)`
3. Criar API route `/api/stripe/customers/create`
4. Criar API route `/api/stripe/customers/update`
5. Hook `useStripeCustomer()`
6. Sincronização automática ao criar user
7. Armazenar `stripe_customer_id` em `users` table
8. Migration para adicionar campo `stripe_customer_id`
9. Commit: "feat(billing): customer management"

**Entregas:**
- ✅ Users sincronizados com Stripe
- ✅ CRUD de customers
- ✅ Hook React para customers

---

### **DIA 3: Subscription Management**
**Objetivo:** Criar e gerenciar assinaturas

**Tarefas:**
1. Criar função `createSubscription(customerId, priceId)`
2. Criar função `updateSubscription(subscriptionId, priceId)`
3. Criar função `cancelSubscription(subscriptionId)`
4. API route `/api/stripe/subscriptions/create`
5. API route `/api/stripe/subscriptions/update`
6. API route `/api/stripe/subscriptions/cancel`
7. Hook `useSubscription()`
8. Salvar subscription no banco
9. Commit: "feat(billing): subscription management"

**Entregas:**
- ✅ CRUD de subscriptions
- ✅ Integração com Stripe
- ✅ Hook React para subscriptions

---

### **DIA 4: Webhooks do Stripe**
**Objetivo:** Receber eventos do Stripe

**Tarefas:**
1. Criar API route `/api/webhooks/stripe`
2. Validar signature do Stripe
3. Handlers para eventos:
   - `customer.subscription.created`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
   - `invoice.payment_succeeded`
   - `invoice.payment_failed`
   - `invoice.upcoming`
4. Atualizar banco de dados
5. Enviar notificações (email)
6. Logs de webhooks
7. Testar com Stripe CLI
8. Commit: "feat(billing): webhooks do Stripe"

**Entregas:**
- ✅ Webhooks funcionais
- ✅ Sincronização automática
- ✅ Notificações configuradas

---

### **DIA 5: UI de Billing - Corretor**
**Objetivo:** Interface de assinatura para Corretor

**Tarefas:**
1. Página `/dashboard/corretor/billing`
2. Componente `<PlanSelection />` (escolher plano)
3. Componente `<CurrentPlan />` (plano atual)
4. Componente `<BillingHistory />` (histórico)
5. Componente `<PaymentMethod />` (método de pagamento)
6. Componente `<UpgradeModal />` (upgrade)
7. Integração com Stripe Checkout
8. Commit: "feat(billing): UI de billing para Corretor"

**Entregas:**
- ✅ Página de billing completa
- ✅ Upgrade/downgrade funcionando
- ✅ Histórico de pagamentos

---

### **DIA 6: UI de Billing - Imobiliária**
**Objetivo:** Interface de assinatura para Imobiliária

**Tarefas:**
1. Página `/dashboard/imobiliaria/billing`
2. Componente `<TeamSubscription />` (assinatura do time)
3. Componente `<UsageMetrics />` (uso de limites)
4. Componente `<TeamMembers />` (membros e custos)
5. Componente `<BillingProjection />` (projeção de custos)
6. Alertas de limites (corretores, leads, propriedades)
7. Commit: "feat(billing): UI de billing para Imobiliária"

**Entregas:**
- ✅ Página de billing para Imobiliária
- ✅ Métricas de uso
- ✅ Alertas de limites

---

### **DIA 7: UI de Billing - Broker**
**Objetivo:** Interface de assinatura para Broker

**Tarefas:**
1. Página `/dashboard/broker/billing`
2. Componente `<ConsolidatedBilling />` (faturamento consolidado)
3. Componente `<OrganizationCosts />` (custos por imobiliária)
4. Componente `<CostProjection />` (projeção de crescimento)
5. Dashboard de analytics de billing
6. Exportar relatórios de custos
7. Commit: "feat(billing): UI de billing para Broker"

**Entregas:**
- ✅ Página de billing para Broker
- ✅ Dashboard consolidado
- ✅ Relatórios de custos

---

### **DIA 8: Billing Hierárquico**
**Objetivo:** Lógica de billing hierárquico

**Tarefas:**
1. Função `calculateHierarchicalBilling(brokerId)`
2. Lógica: Se tem Broker, Broker paga tudo
3. Lógica: Se não tem Broker, Imobiliária paga
4. Lógica: Se independente, Corretor paga
5. Função `assignSubscriptionOwner(userId)`
6. Migração de subscription ownership
7. API route `/api/billing/hierarchy`
8. Commit: "feat(billing): billing hierárquico"

**Entregas:**
- ✅ Billing hierárquico funcionando
- ✅ Lógica de ownership correta
- ✅ API de hierarquia

---

### **DIA 9: Histórico de Invoices**
**Objetivo:** Visualizar e baixar invoices

**Tarefas:**
1. Tabela `invoices` no banco
2. Sincronizar invoices do Stripe
3. API route `/api/stripe/invoices/list`
4. API route `/api/stripe/invoices/download`
5. Componente `<InvoiceList />`
6. Componente `<InvoiceDetail />`
7. Download de PDF
8. Filtros e busca
9. Commit: "feat(billing): histórico de invoices"

**Entregas:**
- ✅ Listagem de invoices
- ✅ Download de PDFs
- ✅ Filtros e busca

---

### **DIA 10: Testes de Pagamento**
**Objetivo:** Testar fluxo completo

**Tarefas:**
1. Teste E2E: Corretor cria conta → assina plano
2. Teste E2E: Imobiliária adiciona corretores → billing ajustado
3. Teste E2E: Broker cria imobiliária → assume billing
4. Teste de webhooks com Stripe CLI
5. Teste de upgrade/downgrade
6. Teste de cancelamento
7. Teste de reativação
8. Documentação de testes
9. Commit: "test(billing): testes completos de pagamento"

**Entregas:**
- ✅ Todos os fluxos testados
- ✅ Documentação de testes
- ✅ Sistema validado

---

## 📦 MIGRATIONS NECESSÁRIAS

### **1. Add stripe_customer_id to users**
```sql
ALTER TABLE public.users
ADD COLUMN stripe_customer_id TEXT UNIQUE;

CREATE INDEX idx_users_stripe_customer_id ON public.users(stripe_customer_id);
```

### **2. Create subscriptions table**
```sql
CREATE TABLE public.subscriptions (
    id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id uuid REFERENCES public.organizations(id) ON DELETE CASCADE,
    stripe_subscription_id TEXT UNIQUE NOT NULL,
    stripe_customer_id TEXT NOT NULL,
    status TEXT NOT NULL, -- 'active', 'canceled', 'past_due', 'trialing'
    plan_type TEXT NOT NULL, -- 'CORRETOR_BASIC', 'CORRETOR_PRO', etc
    price_id TEXT NOT NULL,
    current_period_start TIMESTAMP WITH TIME ZONE,
    current_period_end TIMESTAMP WITH TIME ZONE,
    cancel_at_period_end BOOLEAN DEFAULT FALSE,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_subscriptions_org ON public.subscriptions(organization_id);
CREATE INDEX idx_subscriptions_stripe_sub ON public.subscriptions(stripe_subscription_id);
CREATE INDEX idx_subscriptions_status ON public.subscriptions(status);
```

### **3. Create invoices table**
```sql
CREATE TABLE public.invoices (
    id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id uuid REFERENCES public.organizations(id) ON DELETE CASCADE,
    subscription_id uuid REFERENCES public.subscriptions(id) ON DELETE SET NULL,
    stripe_invoice_id TEXT UNIQUE NOT NULL,
    amount_total NUMERIC NOT NULL,
    amount_paid NUMERIC DEFAULT 0,
    currency TEXT DEFAULT 'BRL',
    status TEXT NOT NULL, -- 'draft', 'open', 'paid', 'void', 'uncollectible'
    invoice_pdf TEXT,
    hosted_invoice_url TEXT,
    due_date TIMESTAMP WITH TIME ZONE,
    paid_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_invoices_org ON public.invoices(organization_id);
CREATE INDEX idx_invoices_stripe ON public.invoices(stripe_invoice_id);
CREATE INDEX idx_invoices_status ON public.invoices(status);
```

### **4. Create webhook_logs table**
```sql
CREATE TABLE public.webhook_logs (
    id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
    event_id TEXT UNIQUE NOT NULL,
    event_type TEXT NOT NULL,
    payload JSONB NOT NULL,
    status TEXT NOT NULL, -- 'success', 'failed', 'pending'
    error_message TEXT,
    processed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_webhook_logs_event_type ON public.webhook_logs(event_type);
CREATE INDEX idx_webhook_logs_status ON public.webhook_logs(status);
```

---

## 🔧 STACK TÉCNICA

### **Backend:**
- ✅ Stripe SDK (`stripe` npm package)
- ✅ MCP Stripe (para operações no Cursor)
- ✅ Supabase (database)
- ✅ Next.js API Routes

### **Frontend:**
- ✅ React + TypeScript
- ✅ Stripe Checkout (hosted)
- ✅ Shadcn UI components
- ✅ Zustand (state management)

### **Integrações:**
- ✅ Stripe Webhooks
- ✅ Stripe Customer Portal
- ✅ Stripe Billing Portal

---

## ✅ CHECKLIST DE VALIDAÇÃO

### **Backend:**
- [ ] Stripe configurado (test mode)
- [ ] 9 produtos criados
- [ ] 9 preços configurados
- [ ] Customers sincronizados
- [ ] Subscriptions funcionando
- [ ] Webhooks recebendo eventos
- [ ] Invoices sincronizados
- [ ] Billing hierárquico funcionando

### **Frontend:**
- [ ] Página de billing (Corretor)
- [ ] Página de billing (Imobiliária)
- [ ] Página de billing (Broker)
- [ ] Upgrade/downgrade funcionando
- [ ] Cancelamento funcionando
- [ ] Histórico de pagamentos
- [ ] Download de invoices

### **Testes:**
- [ ] Teste E2E: Assinatura completa
- [ ] Teste E2E: Upgrade
- [ ] Teste E2E: Downgrade
- [ ] Teste E2E: Cancelamento
- [ ] Teste de webhooks
- [ ] Teste de hierarquia

---

## 🎯 MÉTRICAS DE SUCESSO

| Métrica | Meta | Como Medir |
|---------|------|------------|
| Tempo de implementação | 10 dias | Concluir todas as tarefas |
| Cobertura de testes | 80% | Testes E2E + unitários |
| Webhooks funcionais | 100% | Todos os eventos processados |
| UI responsiva | 100% | Mobile + desktop |
| Performance | <2s | Tempo de carregamento |

---

## 🚀 ENTREGAS FINAIS DO SPRINT 2

1. ✅ Stripe configurado e funcionando
2. ✅ Customers sincronizados
3. ✅ Subscriptions completas
4. ✅ Webhooks processando eventos
5. ✅ UI de billing em 3 perfis
6. ✅ Billing hierárquico
7. ✅ Histórico de invoices
8. ✅ Testes completos
9. ✅ Documentação atualizada

---

## 📝 PRÓXIMOS PASSOS

Após conclusão do Sprint 2:
1. ✅ Merge para `develop`
2. ✅ Testar em staging
3. ✅ Configurar Stripe em produção
4. ✅ Começar Sprint 3 (Propriedades)

---

**Status:** 🔄 EM ANDAMENTO (DIA 1)  
**Próxima tarefa:** Configurar Stripe e criar produtos

