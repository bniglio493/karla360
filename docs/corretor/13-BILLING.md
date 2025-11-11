# 💳 BILLING - CORRETOR
**Rota:** `/dashboard/corretor/billing` | **Status:** 🔴 30% | **Prioridade:** 🟡 ALTA

## 📋 RESUMO
Gestão de assinatura, pagamentos e invoices do corretor.

## ✅ FUNCIONANDO (30%)
- ✅ Estrutura de banco (`user_subscriptions`)
- ✅ UI de billing
- ✅ Webhook handler do Stripe (estrutura)

## 🔴 MOCKS (70%)
- Dados de assinatura mockados
- Histórico de pagamentos mockado
- Planos e preços mockados

## ⚠️ A IMPLEMENTAR
1. **Stripe Integration Completa**
   - Criar Customer
   - Criar Subscription
   - Processar pagamentos
   - Webhooks funcionais
   
2. **Planos**
   - CORRETOR: R$ 97/mês
   - Features por plano
   - Limites de uso
   
3. **Histórico**
   - Invoices reais
   - Download de recibos
   - Histórico de cobranças
   
4. **Upgrade/Downgrade**
   - Mudar plano
   - Pro-rata
   - Preview de valores
   
5. **Método de Pagamento**
   - Cartão de crédito
   - Boleto
   - PIX

## 🤖 IA PLANEJADA
- Sugestão de upgrade baseado em uso
- Alertas de limite próximo
- Otimização de custos

## 🎯 ROADMAP
**FASE 1 - Stripe Básico (3 dias)**
1. Criar customer no Stripe
2. Criar subscription
3. Processar primeiro pagamento

**FASE 2 - Webhooks (2 dias)**
4. payment_succeeded
5. payment_failed
6. subscription_updated

**FASE 3 - UI (2 dias)**
7. Histórico de invoices
8. Download de recibos
9. Atualizar método de pagamento

**Tempo Total:** 1 semana

---
**Status:** 30% | **Para 100%:** 1 semana | **CRÍTICO para receita!**

