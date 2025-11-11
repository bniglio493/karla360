# 📋 FASE 1.4 - Análise Completa do Billing UI

## ✅ O QUE JÁ EXISTE E FUNCIONA

### 1. **Página de Billing** (`/dashboard/corretor/billing`)
- ✅ Aba "Plans" com 3 planos (Básico, Pro, Premium)
- ✅ Visualização do plano atual
- ✅ Seleção de planos para novos usuários
- ✅ Função `handleSelectPlan()` que cria assinatura via `/api/stripe/subscriptions/create-direct`

**Problema identificado:**
- ❌ Não detecta se usuário já tem plano ativo
- ❌ Sempre cria nova assinatura (não faz upgrade/downgrade)
- ❌ Sem verificação de plano atual antes de selecionar

### 2. **Página de Settings** (`/dashboard/corretor/settings`)
- ✅ Aba "Cobrança" (billing tab)
- ✅ Exibe plano atual com nome e preço
- ✅ Botão "Alterar Plano" (redireciona para `/dashboard/corretor/billing`)
- ✅ Componente `PaymentMethodsManager` **FUNCIONAL** para gerenciar cartões
- ✅ Botão "Cancelar Assinatura" **SEM IMPLEMENTAÇÃO**

**Componente PaymentMethodsManager:**
- ✅ Lista métodos de pagamento
- ✅ Adicionar novo cartão
- ✅ Remover cartão
- ✅ Indicar cartão padrão

### 3. **Bibliotecas Stripe (src/lib/stripe/)**
- ✅ `updateSubscription()` - Função REAL para atualizar plano
- ✅ `cancelSubscription()` - Função REAL para cancelar
- ✅ `reactivateSubscription()` - Função REAL para reativar

### 4. **APIs Existentes**
- ✅ `/api/stripe/subscriptions/update` - Atualmente em MODO MOCK
- ✅ `/api/stripe/subscriptions/cancel` - Atualmente em MODO MOCK
- ✅ `/api/stripe/subscriptions/create-direct` - Funcional (usa `subscription-state`)

## 🎯 O QUE PRECISA SER FEITO

### 1. **Adicionar Upgrade/Downgrade na Página de Billing**

**Localização:** `src/app/dashboard/corretor/billing/page.tsx`

**Modificar `handleSelectPlan()` para:**
- Verificar se usuário já tem assinatura ativa (`hasActiveSubscription`)
- Se SIM: Chamar `/api/stripe/subscriptions/update` (upgrade/downgrade)
- Se NÃO: Manter comportamento atual (criar nova)

**Mudanças necessárias:**
```typescript
const handleSelectPlan = async (priceId: string, planType: string) => {
  // Se já tem plano ativo → fazer upgrade/downgrade
  if (hasActiveSubscription && subscription) {
    await updateSubscriptionPlan(subscription.id, priceId, planType)
  } else {
    // Criar nova assinatura (comportamento atual)
    await createNewSubscription(priceId, planType)
  }
}
```

### 2. **Implementar Cancelamento na Página de Settings**

**Localização:** `src/app/dashboard/corretor/settings/page.tsx`

**Adicionar função `handleCancelSubscription()`:**
- Confirmação antes de cancelar
- Chamar `/api/stripe/subscriptions/cancel`
- Atualizar estado local
- Mostrar feedback ao usuário

### 3. **Conectar APIs Mock às Funções Reais**

**APIs a implementar:**
- `/api/stripe/subscriptions/update/route.ts` → usar `updateSubscription()` de `src/lib/stripe/subscriptions.ts`
- `/api/stripe/subscriptions/cancel/route.ts` → usar `cancelSubscription()` de `src/lib/stripe/subscriptions.ts`

## 📝 ESTRUTURA DE ARQUIVOS

```
src/app/dashboard/corretor/
├── billing/
│   └── page.tsx                    ← MODIFICAR: Adicionar upgrade/downgrade
└── settings/
    └── page.tsx                    ← MODIFICAR: Implementar cancelamento

src/app/api/stripe/subscriptions/
├── update/
│   └── route.ts                    ← MODIFICAR: Conectar função real
└── cancel/
    └── route.ts                    ← MODIFICAR: Conectar função real

src/components/billing/
└── payment-methods-manager.tsx    ← ✅ MANTER (já funciona)

src/lib/stripe/
└── subscriptions.ts                ← ✅ MANTER (funções reais prontas)
```

## ⚠️ CUIDADOS E VALIDAÇÕES

1. **Não criar novo código** - Usar apenas o que existe
2. **Manter layout original** - Não alterar UI/UX
3. **Manter componentes existentes** - `PaymentMethodsManager` está perfeito
4. **Validar assinatura antes de operações** - Verificar `hasActiveSubscription`
5. **Feedback ao usuário** - Toasts informativos em todas operações
6. **Atualizar estado após operações** - Chamar `refreshSubscriptions()`

## 🔄 FLUXO DE OPERAÇÕES

### Upgrade/Downgrade:
1. Usuário clica em plano diferente na página `/dashboard/corretor/billing`
2. Sistema detecta plano atual ativo
3. Chama `/api/stripe/subscriptions/update` com novo `priceId`
4. API usa `updateSubscription()` do Stripe
5. Atualiza banco via webhook ou diretamente
6. Atualiza UI localmente

### Cancelamento:
1. Usuário clica "Cancelar Assinatura" em `/dashboard/corretor/settings`
2. Confirmação modal
3. Chama `/api/stripe/subscriptions/cancel` com `immediately: false`
4. API usa `cancelSubscription()` do Stripe
5. Assinatura marcada para cancelar no final do período
6. Atualiza UI

## ✅ CHECKLIST DE IMPLEMENTAÇÃO

- [ ] Modificar `handleSelectPlan()` em `billing/page.tsx` para detectar plano ativo
- [ ] Criar função `updateSubscriptionPlan()` em `billing/page.tsx`
- [ ] Implementar `handleCancelSubscription()` em `settings/page.tsx`
- [ ] Conectar `/api/stripe/subscriptions/update` à função real
- [ ] Conectar `/api/stripe/subscriptions/cancel` à função real
- [ ] Adicionar confirmação antes de cancelar
- [ ] Testar upgrade (Básico → Pro)
- [ ] Testar downgrade (Pro → Básico)
- [ ] Testar cancelamento
- [ ] Validar que `PaymentMethodsManager` continua funcionando

