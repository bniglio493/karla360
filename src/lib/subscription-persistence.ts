/**
 * Persistência de estado de subscription
 * Em produção, isso seria substituído por um banco de dados
 */

import { SubscriptionData } from './subscription-state'
import fs from 'fs'
import path from 'path'

const PERSISTENCE_FILE = path.join(process.cwd(), '.subscription-state.json')

// Função para carregar estado persistente
export function loadPersistentState(): SubscriptionData | null {
  try {
    if (fs.existsSync(PERSISTENCE_FILE)) {
      const data = fs.readFileSync(PERSISTENCE_FILE, 'utf8')
      const state = JSON.parse(data)
      console.log('📁 [Persistence] Estado carregado:', state.plan_type)
      return state
    }
  } catch (error) {
    console.error('❌ [Persistence] Erro ao carregar estado:', error)
  }
  return null
}

// Função para salvar estado persistente
export function savePersistentState(state: SubscriptionData): void {
  try {
    fs.writeFileSync(PERSISTENCE_FILE, JSON.stringify(state, null, 2))
    console.log('💾 [Persistence] Estado salvo:', state.plan_type)
  } catch (error) {
    console.error('❌ [Persistence] Erro ao salvar estado:', error)
  }
}

// Função para obter estado inicial
export function getInitialState(): SubscriptionData {
  const persistentState = loadPersistentState()
  
  if (persistentState) {
    return persistentState
  }
  
  // Estado padrão se não houver persistência
  return {
    id: 'sub_demo_123',
    organization_id: 'org_demo_123',
    stripe_subscription_id: 'sub_stripe_demo_123',
    stripe_customer_id: 'cus_demo_123',
    status: 'active',
    plan_type: 'CORRETOR_BASIC',
    price_id: 'price_1SLMQAItIDC4tywO4GVSPaOK',
    product_id: 'prod_demo_123',
    current_period_start: new Date().toISOString(),
    current_period_end: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
    cancel_at_period_end: false,
    metadata: {},
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  }
}
