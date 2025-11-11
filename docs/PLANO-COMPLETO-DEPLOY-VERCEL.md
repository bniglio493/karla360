# 🚀 PLANO COMPLETO - DEPLOY VERCEL (MÓDULOS CORE)

**Data de Início:** 05/11/2025  
**Versão:** v1.0.0  
**Status:** 📋 Em Execução  
**Objetivo:** Deixar todos os módulos CORE funcionando perfeitamente para deploy no Vercel

---

## 📋 SUMÁRIO EXECUTIVO

Este documento consolida **TUDO** que precisa ser feito para deixar os 5 módulos CORE funcionando perfeitamente e prontos para deploy no Vercel.

### **Módulos CORE:**
1. ✅ **CRM** (`/dashboard/corretor/crm`) - 85-90% funcional
2. ✅ **Inbox** (`/dashboard/corretor/inbox`) - 95% funcional
3. ✅ **Agentes IA** (`/dashboard/corretor/agentes-ia`) - 100% funcional
4. ✅ **Anúncios Inteligentes** (`/dashboard/corretor/ads`) - 100% funcional
5. 🔴 **Pagamento/Billing** (`/dashboard/corretor/billing`) - 10-20% funcional (BLOQUEADOR)

### **Status Atual:**
- **4 de 5 módulos** prontos (80%)
- **1 módulo bloqueia** deploy (Billing - precisa reimplementação completa)

---

## 📅 CHECKLIST DIÁRIO (COM BACKUP)

### **🔄 ROTINA DIÁRIA (Fazer TODOS os dias antes de começar):**

#### **1. BACKUP OBRIGATÓRIO** 🔒
```bash
# OPÇÃO 1: Usar script automático (RECOMENDADO)
cd /Users/brunoniglio/fokus360
./scripts/backup-daily.sh

# OPÇÃO 2: Manual
cd /Users/brunoniglio/fokus360
git add .
git commit -m "backup: $(date +%Y%m%d_%H%M%S) - antes de trabalhar"
git push origin main

# Backup adicional do diretório
cp -r /Users/brunoniglio/fokus360 /Users/brunoniglio/fokus360_backups/fokus360_backup_$(date +%Y%m%d_%H%M%S)
```

**⚠️ IMPORTANTE:** Sempre fazer backup ANTES de começar a trabalhar!

#### **2. Verificar Status do Sistema**
- [ ] Verificar se Supabase está online
- [ ] Verificar se variáveis de ambiente estão configuradas
- [ ] Verificar se não há erros no console
- [ ] Verificar se migrations foram aplicadas

#### **3. Atualizar Este Documento**
- [ ] Marcar tarefas concluídas do dia anterior
- [ ] Atualizar data no topo do documento
- [ ] Atualizar status de cada módulo
- [ ] Documentar problemas encontrados

---

## 🎯 FASE 1: RESOLVER BLOQUEADOR CRÍTICO - BILLING (5-7 dias)

### **📅 DIA 1 - 05/11/2025**

#### **Manhã (4h):**
- [ ] ✅ **BACKUP:** Executar `./scripts/backup-daily.sh` (OBRIGATÓRIO!)
- [ ] ✅ **Setup:** Instalar Stripe SDK (`npm install stripe`)
- [ ] ✅ **Config:** Verificar variáveis de ambiente do Stripe
- [ ] ✅ **Análise:** Estudar estrutura atual das APIs mockadas

#### **Tarde (4h):**
- [ ] ✅ **Reescrever:** API `create-checkout-session/route.ts`
  - [ ] Remover código mock
  - [ ] Integrar Stripe SDK real
  - [ ] Testar criação de checkout session
  - [ ] Validar URL retornada

**Arquivo:** `src/app/api/stripe/create-checkout-session/route.ts`

**Código Base:**
```typescript
import Stripe from 'stripe'
import { NextRequest, NextResponse } from 'next/server'
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2024-10-28.acacia',
})

export async function POST(request: NextRequest) {
  try {
    // 1. Autenticar usuário
    const supabase = createRouteHandlerClient({ cookies })
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })
    }

    // 2. Buscar organização do usuário
    const { data: membership } = await supabase
      .from('memberships')
      .select('organization_id')
      .eq('user_id', user.id)
      .eq('is_active', true)
      .maybeSingle()

    if (!membership?.organization_id) {
      return NextResponse.json({ error: 'Organização não encontrada' }, { status: 400 })
    }

    // 3. Buscar ou criar customer no Stripe
    let customerId = user.user_metadata?.stripe_customer_id

    if (!customerId) {
      const customer = await stripe.customers.create({
        email: user.email!,
        metadata: {
          user_id: user.id,
          organization_id: membership.organization_id,
        },
      })
      customerId = customer.id

      // Salvar customer_id no banco
      await supabase
        .from('users')
        .update({ stripe_customer_id: customerId })
        .eq('id', user.id)
    }

    // 4. Criar checkout session REAL
    const body = await request.json()
    const { priceId, planType } = body

    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      payment_method_types: ['card'],
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      mode: 'subscription',
      success_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard/corretor/billing?success=true`,
      cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard/corretor/billing?canceled=true`,
      metadata: {
        user_id: user.id,
        organization_id: membership.organization_id,
        plan_type: planType,
      },
    })

    return NextResponse.json({
      success: true,
      session: {
        id: session.id,
        url: session.url,
      },
    })
  } catch (error: any) {
    console.error('Erro ao criar checkout session:', error)
    return NextResponse.json(
      { error: error.message || 'Erro ao criar sessão de checkout' },
      { status: 500 }
    )
  }
}
```

- [ ] ✅ **Testar:** Testar checkout end-to-end
- [ ] ✅ **Commit:** `git commit -m "feat(billing): implementar checkout session real do Stripe"`

**Status do Dia:** ⏳ Em progresso

---

### **📅 DIA 2 - 06/11/2025**

#### **Manhã (4h):**
- [ ] ✅ **BACKUP:** Executar `./scripts/backup-daily.sh` (OBRIGATÓRIO!)
- [ ] ✅ **Reescrever:** API `subscriptions/create/route.ts`
  - [ ] Remover código mock
  - [ ] Integrar Stripe SDK real
  - [ ] Criar subscription real no Stripe
  - [ ] Salvar subscription no banco

**Arquivo:** `src/app/api/stripe/subscriptions/create/route.ts`

**Código Base:**
```typescript
import Stripe from 'stripe'
import { NextRequest, NextResponse } from 'next/server'
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2024-10-28.acacia',
})

export async function POST(request: NextRequest) {
  try {
    // 1. Autenticar
    const supabase = createRouteHandlerClient({ cookies })
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })
    }

    // 2. Buscar organização
    const { data: membership } = await supabase
      .from('memberships')
      .select('organization_id')
      .eq('user_id', user.id)
      .eq('is_active', true)
      .maybeSingle()

    if (!membership?.organization_id) {
      return NextResponse.json({ error: 'Organização não encontrada' }, { status: 400 })
    }

    // 3. Buscar customer
    const customerId = user.user_metadata?.stripe_customer_id
    if (!customerId) {
      return NextResponse.json({ error: 'Customer não encontrado' }, { status: 400 })
    }

    // 4. Criar subscription REAL no Stripe
    const body = await request.json()
    const { priceId, planType } = body

    const subscription = await stripe.subscriptions.create({
      customer: customerId,
      items: [{ price: priceId }],
      metadata: {
        user_id: user.id,
        organization_id: membership.organization_id,
        plan_type: planType,
      },
    })

    // 5. Salvar no banco
    const { error: dbError } = await supabase
      .from('subscriptions')
      .insert({
        organization_id: membership.organization_id,
        stripe_subscription_id: subscription.id,
        stripe_customer_id: customerId,
        status: subscription.status,
        plan_type: planType,
        price_id: priceId,
        product_id: subscription.items.data[0].price.product as string,
        current_period_start: new Date(subscription.current_period_start * 1000).toISOString(),
        current_period_end: new Date(subscription.current_period_end * 1000).toISOString(),
        cancel_at_period_end: subscription.cancel_at_period_end,
        metadata: subscription.metadata,
      })

    if (dbError) {
      console.error('Erro ao salvar subscription no banco:', dbError)
    }

    return NextResponse.json({
      success: true,
      subscription: {
        id: subscription.id,
        status: subscription.status,
        current_period_start: subscription.current_period_start,
        current_period_end: subscription.current_period_end,
      },
    })
  } catch (error: any) {
    console.error('Erro ao criar subscription:', error)
    return NextResponse.json(
      { error: error.message || 'Erro ao criar assinatura' },
      { status: 500 }
    )
  }
}
```

#### **Tarde (4h):**
- [ ] ✅ **Reescrever:** API `subscriptions/update/route.ts`
- [ ] ✅ **Reescrever:** API `subscriptions/cancel/route.ts`
- [ ] ✅ **Testar:** Testar criar/atualizar/cancelar subscription
- [ ] ✅ **Commit:** `git commit -m "feat(billing): implementar subscriptions reais do Stripe"`

**Status do Dia:** ⏳ Em progresso

---

### **📅 DIA 3 - 07/11/2025**

#### **Manhã (4h):**
- [ ] ✅ **BACKUP:** Executar `./scripts/backup-daily.sh` (OBRIGATÓRIO!)
- [ ] ✅ **Reescrever:** API `products/route.ts`
  - [ ] Buscar produtos reais do Stripe
  - [ ] Remover código mock

**Arquivo:** `src/app/api/stripe/products/route.ts`

**Código Base:**
```typescript
import Stripe from 'stripe'
import { NextRequest, NextResponse } from 'next/server'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2024-10-28.acacia',
})

export async function GET(request: NextRequest) {
  try {
    const products = await stripe.products.list({
      limit: 100,
      active: true,
    })

    return NextResponse.json({
      success: true,
      products: products.data,
    })
  } catch (error: any) {
    console.error('Erro ao buscar produtos:', error)
    return NextResponse.json(
      { error: error.message || 'Erro ao buscar produtos' },
      { status: 500 }
    )
  }
}
```

#### **Tarde (4h):**
- [ ] ✅ **Reescrever:** API `prices/route.ts`
- [ ] ✅ **Reescrever:** API `customers/me/route.ts`
- [ ] ✅ **Reescrever:** API `customers/create/route.ts`
- [ ] ✅ **Testar:** Testar todas as APIs
- [ ] ✅ **Commit:** `git commit -m "feat(billing): implementar APIs de produtos e customers reais"`

**Status do Dia:** ⏳ Em progresso

---

### **📅 DIA 4 - 08/11/2025**

#### **Manhã (4h):**
- [ ] ✅ **BACKUP:** Executar `./scripts/backup-daily.sh` (OBRIGATÓRIO!)
- [ ] ✅ **Reescrever:** API `invoices/me/route.ts`
  - [ ] Buscar invoices reais do Stripe
  - [ ] Remover código mock

**Arquivo:** `src/app/api/stripe/invoices/me/route.ts`

**Código Base:**
```typescript
import Stripe from 'stripe'
import { NextRequest, NextResponse } from 'next/server'
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2024-10-28.acacia',
})

export async function GET(request: NextRequest) {
  try {
    // 1. Autenticar
    const supabase = createRouteHandlerClient({ cookies })
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })
    }

    // 2. Buscar customer_id
    const customerId = user.user_metadata?.stripe_customer_id
    if (!customerId) {
      return NextResponse.json({ invoices: [] })
    }

    // 3. Buscar invoices reais do Stripe
    const invoices = await stripe.invoices.list({
      customer: customerId,
      limit: 100,
    })

    // 4. Salvar no banco (sincronizar)
    for (const invoice of invoices.data) {
      await supabase
        .from('invoices')
        .upsert({
          stripe_invoice_id: invoice.id,
          organization_id: user.user_metadata?.organization_id,
          stripe_customer_id: customerId,
          amount_total: invoice.amount_total / 100, // Converter de centavos
          amount_paid: invoice.amount_paid / 100,
          amount_due: invoice.amount_due / 100,
          currency: invoice.currency,
          status: invoice.status,
          invoice_pdf: invoice.invoice_pdf,
          hosted_invoice_url: invoice.hosted_invoice_url,
          number: invoice.number,
          description: invoice.description,
          due_date: invoice.due_date ? new Date(invoice.due_date * 1000).toISOString() : null,
          paid_at: invoice.status_transitions.paid_at ? new Date(invoice.status_transitions.paid_at * 1000).toISOString() : null,
          period_start: invoice.period_start ? new Date(invoice.period_start * 1000).toISOString() : null,
          period_end: invoice.period_end ? new Date(invoice.period_end * 1000).toISOString() : null,
          metadata: invoice.metadata,
        }, {
          onConflict: 'stripe_invoice_id',
        })
    }

    return NextResponse.json({
      success: true,
      invoices: invoices.data.map(inv => ({
        id: inv.id,
        amount_total: inv.amount_total / 100,
        currency: inv.currency,
        status: inv.status,
        invoice_pdf: inv.invoice_pdf,
        hosted_invoice_url: inv.hosted_invoice_url,
        number: inv.number,
        due_date: inv.due_date,
        paid_at: inv.status_transitions.paid_at,
      })),
    })
  } catch (error: any) {
    console.error('Erro ao buscar invoices:', error)
    return NextResponse.json(
      { error: error.message || 'Erro ao buscar invoices' },
      { status: 500 }
    )
  }
}
```

#### **Tarde (4h):**
- [ ] ✅ **Reescrever:** API `customer-portal/route.ts`
- [ ] ✅ **Testar:** Testar invoices e customer portal
- [ ] ✅ **Commit:** `git commit -m "feat(billing): implementar invoices e customer portal reais"`

**Status do Dia:** ⏳ Em progresso

---

### **📅 DIA 5 - 09/11/2025**

#### **Manhã (4h):**
- [ ] ✅ **BACKUP:** Executar `./scripts/backup-daily.sh` (OBRIGATÓRIO!)
- [ ] ✅ **Reescrever:** API `webhooks/stripe/route.ts`
  - [ ] Processar eventos reais do Stripe
  - [ ] Atualizar banco de dados
  - [ ] Remover código mock

**Arquivo:** `src/app/api/webhooks/stripe/route.ts`

**Código Base:**
```typescript
import Stripe from 'stripe'
import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { headers } from 'next/headers'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2024-10-28.acacia',
})

export async function POST(request: NextRequest) {
  const body = await request.text()
  const signature = (await headers()).get('stripe-signature')

  if (!signature) {
    return NextResponse.json({ error: 'Missing signature' }, { status: 400 })
  }

  let event: Stripe.Event

  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    )
  } catch (err: any) {
    console.error('Webhook signature verification failed:', err.message)
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
  }

  const supabase = createClient()

  try {
    switch (event.type) {
      case 'customer.subscription.created':
      case 'customer.subscription.updated': {
        const subscription = event.data.object as Stripe.Subscription
        
        await supabase
          .from('subscriptions')
          .upsert({
            stripe_subscription_id: subscription.id,
            stripe_customer_id: subscription.customer as string,
            status: subscription.status,
            plan_type: subscription.metadata.plan_type,
            price_id: subscription.items.data[0].price.id,
            product_id: subscription.items.data[0].price.product as string,
            current_period_start: new Date(subscription.current_period_start * 1000).toISOString(),
            current_period_end: new Date(subscription.current_period_end * 1000).toISOString(),
            cancel_at_period_end: subscription.cancel_at_period_end,
            metadata: subscription.metadata,
          }, {
            onConflict: 'stripe_subscription_id',
          })
        break
      }

      case 'customer.subscription.deleted': {
        const subscription = event.data.object as Stripe.Subscription
        
        await supabase
          .from('subscriptions')
          .update({ status: 'canceled' })
          .eq('stripe_subscription_id', subscription.id)
        break
      }

      case 'invoice.payment_succeeded': {
        const invoice = event.data.object as Stripe.Invoice
        
        await supabase
          .from('invoices')
          .upsert({
            stripe_invoice_id: invoice.id,
            stripe_customer_id: invoice.customer as string,
            amount_total: invoice.amount_total / 100,
            amount_paid: invoice.amount_paid / 100,
            amount_due: invoice.amount_due / 100,
            currency: invoice.currency,
            status: invoice.status,
            invoice_pdf: invoice.invoice_pdf,
            hosted_invoice_url: invoice.hosted_invoice_url,
            number: invoice.number,
            paid_at: invoice.status_transitions.paid_at ? new Date(invoice.status_transitions.paid_at * 1000).toISOString() : null,
            period_start: invoice.period_start ? new Date(invoice.period_start * 1000).toISOString() : null,
            period_end: invoice.period_end ? new Date(invoice.period_end * 1000).toISOString() : null,
            metadata: invoice.metadata,
          }, {
            onConflict: 'stripe_invoice_id',
          })
        break
      }

      case 'invoice.payment_failed': {
        const invoice = event.data.object as Stripe.Invoice
        
        await supabase
          .from('invoices')
          .upsert({
            stripe_invoice_id: invoice.id,
            stripe_customer_id: invoice.customer as string,
            status: invoice.status,
            amount_due: invoice.amount_due / 100,
          }, {
            onConflict: 'stripe_invoice_id',
          })
        break
      }
    }

    return NextResponse.json({ received: true })
  } catch (error: any) {
    console.error('Erro ao processar webhook:', error)
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    )
  }
}
```

#### **Tarde (4h):**
- [ ] ✅ **Configurar:** Webhook no Stripe Dashboard
- [ ] ✅ **Testar:** Testar webhooks com Stripe CLI
- [ ] ✅ **Validar:** Validar que dados são salvos no banco
- [ ] ✅ **Commit:** `git commit -m "feat(billing): implementar webhooks reais do Stripe"`

**Status do Dia:** ⏳ Em progresso

---

### **📅 DIA 6 - 10/11/2025**

#### **Manhã (4h):**
- [ ] ✅ **BACKUP:** Executar `./scripts/backup-daily.sh` (OBRIGATÓRIO!)
- [ ] ✅ **Remover:** Remover dados mockados da página de billing
  - [ ] Remover `usage` mockado
  - [ ] Buscar dados reais de uso
  - [ ] Buscar invoices reais

**Arquivo:** `src/app/dashboard/corretor/billing/page.tsx`

**Ações:**
1. Remover linhas 96-102 (mock data `usage`)
2. Criar hook `use-billing-usage.ts` para buscar dados reais
3. Atualizar componente para usar dados reais

#### **Tarde (4h):**
- [ ] ✅ **Testar:** Teste completo do fluxo de billing
  - [ ] Criar customer
  - [ ] Criar checkout session
  - [ ] Fazer pagamento (test mode)
  - [ ] Validar webhook
  - [ ] Verificar subscription no banco
  - [ ] Verificar invoices no banco
- [ ] ✅ **Validar:** Validar que tudo funciona end-to-end
- [ ] ✅ **Commit:** `git commit -m "feat(billing): remover mocks e implementar dados reais"`

**Status do Dia:** ⏳ Em progresso

---

### **📅 DIA 7 - 11/11/2025**

#### **Manhã (4h):**
- [ ] ✅ **BACKUP:** Executar `./scripts/backup-daily.sh` (OBRIGATÓRIO!)
- [ ] ✅ **Correções:** Corrigir bugs encontrados nos testes
- [ ] ✅ **Validações:** Validar todas as APIs
- [ ] ✅ **Documentação:** Documentar APIs reais

#### **Tarde (4h):**
- [ ] ✅ **Teste Final:** Teste completo do módulo de billing
- [ ] ✅ **Validação:** Validar que não há mais código mock
- [ ] ✅ **Commit:** `git commit -m "feat(billing): implementação completa e testada"`

**Status do Dia:** ✅ **FASE 1 CONCLUÍDA**

---

## 🎯 FASE 2: MELHORIAS E POLIMENTO (3-4 dias)

### **📅 DIA 8 - 12/11/2025**

#### **Manhã (4h):**
- [ ] ✅ **BACKUP:** Executar `./scripts/backup-daily.sh` (OBRIGATÓRIO!)
- [ ] ✅ **Limpeza CRM:** Remover console.logs do CRM
  - [ ] Remover 56+ console.logs de `use-leads.ts`
  - [ ] Remover console.logs de `crm/page.tsx`
  - [ ] Manter apenas console.error para produção

**Arquivo:** `src/hooks/use-leads.ts`

**Comando para encontrar todos:**
```bash
grep -n "console.log" src/hooks/use-leads.ts | wc -l
```

**Ação:** Remover todos os console.log, manter apenas console.error

#### **Tarde (4h):**
- [ ] ✅ **Limpeza Inbox:** Remover console.logs do Inbox
- [ ] ✅ **Limpeza Geral:** Remover console.logs de todos os módulos CORE
- [ ] ✅ **Commit:** `git commit -m "chore: remover console.logs de debug para produção"`

**Status do Dia:** ⏳ Em progresso

---

### **📅 DIA 9 - 13/11/2025**

#### **Manhã (4h):**
- [ ] ✅ **BACKUP:** Executar `./scripts/backup-daily.sh` (OBRIGATÓRIO!)
- [ ] ✅ **Melhoria CRM:** Buscar contatos reais da tabela `contacts`
  - [ ] Modificar `use-leads.ts` para buscar contatos
  - [ ] Remover construção inline de contatos

**Arquivo:** `src/hooks/use-leads.ts`

**Código a Modificar (linhas 450-451):**
```typescript
// ANTES (atual):
contact: {
  id: lead.contact_id || '',
  name: lead.full_name || '',
  email: lead.email || '',
  phone: lead.phone_whatsapp || '',
} as Contact

// DEPOIS:
// Buscar contato real da tabela
const { data: contact } = await supabase
  .from('contacts')
  .select('*')
  .eq('id', lead.contact_id)
  .maybeSingle()

contact: contact || {
  id: lead.contact_id || '',
  name: lead.full_name || '',
  email: lead.email || '',
  phone: lead.phone_whatsapp || '',
} as Contact
```

#### **Tarde (4h):**
- [ ] ✅ **Melhoria CRM:** Buscar propriedades quando vinculadas
- [ ] ✅ **Testar:** Testar CRM com dados reais
- [ ] ✅ **Commit:** `git commit -m "feat(crm): buscar contatos e propriedades reais"`

**Status do Dia:** ⏳ Em progresso

---

### **📅 DIA 10 - 14/11/2025**

#### **Manhã (4h):**
- [ ] ✅ **BACKUP:** Executar `./scripts/backup-daily.sh` (OBRIGATÓRIO!)
- [ ] ✅ **Investigar:** Real-time updates no CRM
  - [ ] Analisar causa raiz
  - [ ] Testar abordagens alternativas
  - [ ] Implementar solução ou aceitar workaround

#### **Tarde (4h):**
- [ ] ✅ **Implementar:** Solução para real-time (se encontrada)
- [ ] ✅ **Ou:** Documentar workaround aceito
- [ ] ✅ **Commit:** `git commit -m "fix(crm): corrigir ou documentar real-time updates"`

**Status do Dia:** ⏳ Em progresso

---

### **📅 DIA 11 - 15/11/2025**

#### **Manhã (4h):**
- [ ] ✅ **BACKUP:** Executar `./scripts/backup-daily.sh` (OBRIGATÓRIO!)
- [ ] ✅ **Validação:** Validar todos os módulos CORE
- [ ] ✅ **Testes:** Testes end-to-end de cada módulo

#### **Tarde (4h):**
- [ ] ✅ **Documentação:** Atualizar documentação
- [ ] ✅ **Preparação:** Preparar para deploy
- [ ] ✅ **Commit:** `git commit -m "chore: validação final antes de deploy"`

**Status do Dia:** ✅ **FASE 2 CONCLUÍDA**

---

## 🚀 FASE 3: PREPARAÇÃO PARA DEPLOY VERCEL (2-3 dias)

### **📅 DIA 12 - 16/11/2025**

#### **Manhã (4h):**
- [ ] ✅ **BACKUP:** Executar `./scripts/backup-daily.sh` (OBRIGATÓRIO!)
- [ ] ✅ **Variáveis de Ambiente:** Preparar lista completa
  - [ ] Supabase (produção)
  - [ ] Stripe (LIVE mode)
  - [ ] AI APIs (produção)
  - [ ] WhatsApp
  - [ ] Meta Business

**Arquivo:** `env.production.txt` (criar)

**Conteúdo:**
```env
# Supabase (PRODUÇÃO)
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbG...
SUPABASE_SERVICE_ROLE_KEY=eyJhbG...

# Stripe (LIVE - NÃO TEST!)
STRIPE_SECRET_KEY=sk_live_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...

# AI APIs (Produção)
OPENAI_API_KEY=sk-...
ANTHROPIC_API_KEY=sk-ant-...
GOOGLE_AI_API_KEY=...

# App
NEXT_PUBLIC_APP_URL=https://karla360.com
NEXTAUTH_SECRET=...
NEXTAUTH_URL=https://karla360.com

# WhatsApp
WHATSAPP_SESSION_FOLDER=/tmp/whatsapp_sessions
WHATSAPP_AUTO_RECONNECT=true

# Meta Business
META_APP_ID=...
META_APP_SECRET=...
META_ACCESS_TOKEN=...
```

#### **Tarde (4h):**
- [ ] ✅ **Migrations:** Verificar se todas foram aplicadas
- [ ] ✅ **RLS:** Verificar políticas de segurança
- [ ] ✅ **Backup:** Configurar backups automáticos do Supabase

**Status do Dia:** ⏳ Em progresso

---

### **📅 DIA 13 - 17/11/2025**

#### **Manhã (4h):**
- [ ] ✅ **BACKUP:** Executar `./scripts/backup-daily.sh` (OBRIGATÓRIO!)
- [ ] ✅ **Configurar Vercel:**
  - [ ] Conectar repositório
  - [ ] Configurar variáveis de ambiente
  - [ ] Configurar domínio
  - [ ] Configurar webhooks do Stripe

#### **Tarde (4h):**
- [ ] ✅ **Deploy:** Primeiro deploy no Vercel
- [ ] ✅ **Testar:** Testar todas as funcionalidades
- [ ] ✅ **Monitorar:** Monitorar logs e erros

**Status do Dia:** ⏳ Em progresso

---

### **📅 DIA 14 - 18/11/2025**

#### **Manhã (4h):**
- [ ] ✅ **BACKUP:** Executar `./scripts/backup-daily.sh` (OBRIGATÓRIO!)
- [ ] ✅ **Correções:** Corrigir problemas encontrados no deploy
- [ ] ✅ **Otimizações:** Otimizações de performance

#### **Tarde (4h):**
- [ ] ✅ **Validação Final:** Validação completa do sistema
- [ ] ✅ **Documentação:** Documentar deploy
- [ ] ✅ **Commit:** `git commit -m "feat: deploy completo no Vercel"`

**Status do Dia:** ✅ **DEPLOY CONCLUÍDO**

---

## 📊 CHECKLIST DIÁRIO DE PROGRESSO

### **📅 05/11/2025 - DIA 1**
- [ ] Backup criado
- [ ] Tarefas do dia concluídas
- [ ] Problemas encontrados documentados
- [ ] Commit realizado

### **📅 06/11/2025 - DIA 2**
- [ ] Backup criado
- [ ] Tarefas do dia concluídas
- [ ] Problemas encontrados documentados
- [ ] Commit realizado

### **📅 07/11/2025 - DIA 3**
- [ ] Backup criado
- [ ] Tarefas do dia concluídas
- [ ] Problemas encontrados documentados
- [ ] Commit realizado

### **📅 08/11/2025 - DIA 4**
- [ ] Backup criado
- [ ] Tarefas do dia concluídas
- [ ] Problemas encontrados documentados
- [ ] Commit realizado

### **📅 09/11/2025 - DIA 5**
- [ ] Backup criado
- [ ] Tarefas do dia concluídas
- [ ] Problemas encontrados documentados
- [ ] Commit realizado

### **📅 10/11/2025 - DIA 6**
- [ ] Backup criado
- [ ] Tarefas do dia concluídas
- [ ] Problemas encontrados documentados
- [ ] Commit realizado

### **📅 11/11/2025 - DIA 7**
- [ ] Backup criado
- [ ] Tarefas do dia concluídas
- [ ] Problemas encontrados documentados
- [ ] Commit realizado
- [ ] ✅ **FASE 1 CONCLUÍDA**

### **📅 12/11/2025 - DIA 8**
- [ ] Backup criado
- [ ] Tarefas do dia concluídas
- [ ] Problemas encontrados documentados
- [ ] Commit realizado

### **📅 13/11/2025 - DIA 9**
- [ ] Backup criado
- [ ] Tarefas do dia concluídas
- [ ] Problemas encontrados documentados
- [ ] Commit realizado

### **📅 14/11/2025 - DIA 10**
- [ ] Backup criado
- [ ] Tarefas do dia concluídas
- [ ] Problemas encontrados documentados
- [ ] Commit realizado

### **📅 15/11/2025 - DIA 11**
- [ ] Backup criado
- [ ] Tarefas do dia concluídas
- [ ] Problemas encontrados documentados
- [ ] Commit realizado
- [ ] ✅ **FASE 2 CONCLUÍDA**

### **📅 16/11/2025 - DIA 12**
- [ ] Backup criado
- [ ] Tarefas do dia concluídas
- [ ] Problemas encontrados documentados
- [ ] Commit realizado

### **📅 17/11/2025 - DIA 13**
- [ ] Backup criado
- [ ] Tarefas do dia concluídas
- [ ] Problemas encontrados documentados
- [ ] Commit realizado

### **📅 18/11/2025 - DIA 14**
- [ ] Backup criado
- [ ] Tarefas do dia concluídas
- [ ] Problemas encontrados documentados
- [ ] Commit realizado
- [ ] ✅ **DEPLOY CONCLUÍDO**

---

## 📋 STATUS ATUAL DOS MÓDULOS CORE

### **✅ CRM - 85-90% Funcional**
- ✅ Busca de leads real
- ✅ CRUD completo real
- ✅ Pipeline Kanban real
- ✅ Drag & drop funciona
- ⚠️ 56+ console.logs (remover)
- ⚠️ Real-time não atualiza automaticamente (workaround: refresh manual)
- ⚠️ Contatos não buscados da tabela (melhorar)

### **✅ Inbox - 95% Funcional**
- ✅ Lista de conversas real
- ✅ Thread de mensagens real
- ✅ Envio/recebimento real
- ✅ Real-time funciona
- ✅ WhatsApp Web funciona
- ⚠️ Alguns TODOs para features futuras

### **✅ Agentes IA - 100% Funcional**
- ✅ CRUD completo real
- ✅ Tudo funciona perfeitamente
- ✅ Sem problemas conhecidos

### **✅ Anúncios Inteligentes - 100% Funcional**
- ✅ CRUD completo real
- ✅ Integração Meta funciona
- ✅ Tudo funciona perfeitamente
- ✅ Sem problemas conhecidos

### **🔴 Billing - 10-20% Funcional (BLOQUEADOR)**
- 🔴 **TODAS as APIs são MOCK** - Precisa reimplementação completa
- 🔴 Checkout não funciona (mock)
- 🔴 Subscriptions não funcionam (mock)
- 🔴 Products não funcionam (mock)
- 🔴 Invoices não funcionam (mock)
- 🔴 Webhooks não funcionam (mock)
- ⚠️ Dados de uso mockados na UI

---

## 🔴 BLOQUEADORES CRÍTICOS

### **1. Billing - 100% Mock** 🔴🔴🔴
**Status:** 🔴 **BLOQUEIA DEPLOY**  
**Prioridade:** CRÍTICA  
**Tempo Estimado:** 5-7 dias  
**Ação:** Reimplementar todas as APIs do Stripe (FASE 1)

### **2. Console.logs no CRM** ⚠️
**Status:** ⚠️ **IMPORTANTE** (não bloqueia, mas ruim)  
**Prioridade:** ALTA  
**Tempo Estimado:** 1 dia  
**Ação:** Remover 56+ console.logs (FASE 2 - Dia 8)

### **3. Real-time Updates no CRM** ⚠️
**Status:** ⚠️ **IMPORTANTE** (workaround funciona)  
**Prioridade:** MÉDIA  
**Tempo Estimado:** 2-3 dias (se resolver)  
**Ação:** Investigar e corrigir (FASE 2 - Dia 10)

---

## ✅ CHECKLIST GERAL DE VALIDAÇÃO

### **Antes de Considerar Pronto para Deploy:**

#### **BLOQUEADORES CRÍTICOS**
- [ ] 🔴 Todas as APIs do Stripe reimplementadas (FASE 1)
- [ ] 🔴 Checkout funcionando end-to-end (FASE 1)
- [ ] 🔴 Webhooks funcionando (FASE 1)
- [ ] 🔴 Invoices funcionando (FASE 1)

#### **IMPORTANTE**
- [ ] ⚠️ Console.logs removidos (FASE 2)
- [ ] ⚠️ Contatos buscados da tabela (FASE 2)
- [ ] ⚠️ Real-time corrigido ou documentado (FASE 2)

#### **TESTES**
- [ ] Testar CRM completo
- [ ] Testar Inbox completo
- [ ] Testar Agentes IA completo
- [ ] Testar Anúncios completo
- [ ] Testar Billing completo (após FASE 1)

#### **PREPARAÇÃO DEPLOY**
- [ ] Variáveis de ambiente configuradas
- [ ] Migrations aplicadas em produção
- [ ] RLS verificado
- [ ] Webhooks do Stripe configurados
- [ ] Backup automático configurado

---

## 📝 NOTAS E OBSERVAÇÕES DIÁRIAS

### **05/11/2025**
- **Status:** Iniciando FASE 1
- **Progresso:** 0%
- **Problemas:** Nenhum ainda
- **Próximos Passos:** Implementar checkout session real

### **06/11/2025**
- **Status:** 
- **Progresso:** 
- **Problemas:** 
- **Próximos Passos:** 

### **07/11/2025**
- **Status:** 
- **Progresso:** 
- **Problemas:** 
- **Próximos Passos:** 

### **08/11/2025**
- **Status:** 
- **Progresso:** 
- **Problemas:** 
- **Próximos Passos:** 

### **09/11/2025**
- **Status:** 
- **Progresso:** 
- **Problemas:** 
- **Próximos Passos:** 

### **10/11/2025**
- **Status:** 
- **Progresso:** 
- **Problemas:** 
- **Próximos Passos:** 

### **11/11/2025**
- **Status:** 
- **Progresso:** 
- **Problemas:** 
- **Próximos Passos:** 

### **12/11/2025**
- **Status:** 
- **Progresso:** 
- **Problemas:** 
- **Próximos Passos:** 

### **13/11/2025**
- **Status:** 
- **Progresso:** 
- **Problemas:** 
- **Próximos Passos:** 

### **14/11/2025**
- **Status:** 
- **Progresso:** 
- **Problemas:** 
- **Próximos Passos:** 

### **15/11/2025**
- **Status:** 
- **Progresso:** 
- **Problemas:** 
- **Próximos Passos:** 

### **16/11/2025**
- **Status:** 
- **Progresso:** 
- **Problemas:** 
- **Próximos Passos:** 

### **17/11/2025**
- **Status:** 
- **Progresso:** 
- **Problemas:** 
- **Próximos Passos:** 

### **18/11/2025**
- **Status:** 
- **Progresso:** 
- **Problemas:** 
- **Próximos Passos:** 

---

## 🎯 RESUMO DO PLANO

### **Tempo Total Estimado:** 14 dias

### **Fases:**
1. **FASE 1 (5-7 dias):** Resolver bloqueador crítico - Billing
2. **FASE 2 (3-4 dias):** Melhorias e polimento
3. **FASE 3 (2-3 dias):** Preparação para deploy Vercel

### **Status Atual:**
- **Dia:** 05/11/2025
- **Fase:** FASE 1 - DIA 1
- **Progresso Geral:** 0%
- **Próxima Tarefa:** Implementar checkout session real do Stripe

---

## 📚 REFERÊNCIAS E DOCUMENTAÇÃO

### **Documentos Relacionados:**
- `docs/Sistema-Karla360-Base.md` - Documentação base do sistema
- `docs/ANALISE-DEPLOY-VERCEL-CORE.md` - Análise para deploy
- `docs/ANALISE-REAL-CODIGO-CORE.md` - Análise real do código

### **APIs a Reimplementar:**
- `src/app/api/stripe/create-checkout-session/route.ts`
- `src/app/api/stripe/subscriptions/create/route.ts`
- `src/app/api/stripe/subscriptions/create-direct/route.ts`
- `src/app/api/stripe/subscriptions/update/route.ts`
- `src/app/api/stripe/subscriptions/cancel/route.ts`
- `src/app/api/stripe/products/route.ts`
- `src/app/api/stripe/prices/route.ts`
- `src/app/api/stripe/customers/me/route.ts`
- `src/app/api/stripe/customers/create/route.ts`
- `src/app/api/stripe/invoices/me/route.ts`
- `src/app/api/stripe/customer-portal/route.ts`
- `src/app/api/webhooks/stripe/route.ts`

---

## ✅ CONCLUSÃO

Este documento consolida **TUDO** que precisa ser feito para deixar os módulos CORE funcionando perfeitamente e prontos para deploy no Vercel.

**Próximo Passo:** Seguir o plano dia a dia, fazendo backup diário e marcando as tarefas conforme concluídas.

**Meta:** Deploy completo até **18/11/2025**

---

**📅 Documento criado em:** 05/11/2025  
**👤 Responsável:** Equipe de Desenvolvimento  
**🎯 Objetivo:** Plano completo passo a passo para deploy  
**🚀 Status:** Em execução - DIA 1

