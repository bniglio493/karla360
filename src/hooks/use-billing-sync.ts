/**
 * Hook para sincronizar dados do billing com outras páginas
 * Sempre busca informações atualizadas do billing
 */

import { useState, useEffect } from 'react'
import { useSubscription } from './use-subscription'

export interface BillingPlan {
  id: string
  name: string
  price: number
  priceId: string
  description: string
}

// Planos do billing (fonte única de verdade)
const BILLING_PLANS: BillingPlan[] = [
  {
    id: 'CORRETOR_BASIC',
    name: 'Básico',
    price: 97,
    priceId: 'price_1SLMQAItIDC4tywO4GVSPaOK',
    description: 'Perfeito para corretores individuais',
  },
  {
    id: 'CORRETOR_PRO',
    name: 'Pro',
    price: 197,
    priceId: 'price_1SLMQAItIDC4tywO8uCJLvqM',
    description: 'Ideal para equipes pequenas',
  },
  {
    id: 'CORRETOR_PREMIUM',
    name: 'Premium',
    price: 397,
    priceId: 'price_1SLMQBItIDC4tywOv5LZSQh0',
    description: 'Para corretores experientes',
  },
  {
    id: 'CORRETOR_ENTERPRISE',
    name: 'Enterprise',
    price: 597,
    priceId: 'price_enterprise_123',
    description: 'Para grandes imobiliárias',
  },
]

export function useBillingSync() {
  const { subscription, loading } = useSubscription()
  const [currentPlan, setCurrentPlan] = useState<BillingPlan | null>(null)

  useEffect(() => {
    if (subscription) {
      const plan = BILLING_PLANS.find(p => p.id === subscription.plan_type)
      if (plan) {
        setCurrentPlan(plan)
        console.log('🔄 [Billing Sync] Plano sincronizado:', plan.name, '€', plan.price)
      } else {
        console.warn('⚠️ [Billing Sync] Plano não encontrado:', subscription.plan_type)
        setCurrentPlan(null)
      }
    } else {
      setCurrentPlan(null)
    }
  }, [subscription])

  return {
    currentPlan,
    allPlans: BILLING_PLANS,
    loading,
    subscription
  }
}
