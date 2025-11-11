/**
 * Estado global compartilhado para subscriptions
 * Em produção, isso seria substituído por um banco de dados
 */

import { getInitialState, savePersistentState } from './subscription-persistence'

export interface SubscriptionData {
  id: string
  organization_id: string
  stripe_subscription_id: string
  stripe_customer_id: string
  status: string
  plan_type: string
  price_id: string
  product_id: string
  current_period_start: string
  current_period_end: string
  cancel_at_period_end: boolean
  metadata: Record<string, any>
  created_at: string
  updated_at: string
}

// Estado global compartilhado - Inicializar com plano atual ou criar novo
let activePlan: SubscriptionData | null = null

// Função para inicializar o estado se não existir
function initializeActivePlan(): SubscriptionData {
  if (!activePlan) {
    activePlan = getInitialState()
    console.log('🔄 [Subscription State] Estado inicializado com:', activePlan.plan_type)
  }
  return activePlan
}

export function getActivePlan(): SubscriptionData {
  return initializeActivePlan()
}

export function updateActivePlan(planType: string, priceId: string): SubscriptionData {
  const currentPlan = initializeActivePlan()
  activePlan = {
    ...currentPlan,
    plan_type: planType,
    price_id: priceId,
    updated_at: new Date().toISOString()
  }
  
  // Salvar estado persistente
  savePersistentState(activePlan)
  
  console.log('🔄 [Subscription State] Plano atualizado para:', planType)
  return activePlan
}

export function getSubscriptions(): SubscriptionData[] {
  return [initializeActivePlan()]
}
