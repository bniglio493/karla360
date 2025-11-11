/**
 * Hook: useSubscriptionSimple
 * Versão simplificada para debug - não depende de autenticação
 */

import { useState, useEffect, useCallback } from 'react'

export interface Subscription {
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
  canceled_at?: string
  metadata: Record<string, any>
  created_at: string
  updated_at: string
}

export interface UseSubscriptionSimpleReturn {
  subscription: Subscription | null
  subscriptions: Subscription[]
  loading: boolean
  error: string | null
  hasSubscription: boolean
  hasActiveSubscription: boolean
  refreshSubscriptions: () => Promise<void>
}

export function useSubscriptionSimple(): UseSubscriptionSimpleReturn {
  const [subscription, setSubscription] = useState<Subscription | null>(null)
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [hasSubscription, setHasSubscription] = useState(false)
  const [hasActiveSubscription, setHasActiveSubscription] = useState(false)

  // Buscar subscriptions
  const fetchSubscriptions = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      console.log('🔍 [useSubscriptionSimple] Fetching subscriptions...')

      const response = await fetch('/api/stripe/subscriptions/me')
      const data = await response.json()
      
      console.log('🔍 [useSubscriptionSimple] API response:', {
        status: response.status,
        ok: response.ok,
        data: data
      })

      if (response.ok) {
        setSubscriptions(data.subscriptions || [])
        setSubscription(data.active_subscription || null)
        setHasSubscription(data.has_subscription)
        setHasActiveSubscription(data.has_active_subscription)
        console.log('🔍 [useSubscriptionSimple] Data set successfully:', {
          subscriptions: data.subscriptions?.length,
          activeSubscription: data.active_subscription?.plan_type
        })
      } else {
        console.log('🔍 [useSubscriptionSimple] API error, clearing data')
        setSubscriptions([])
        setSubscription(null)
        setHasSubscription(false)
        setHasActiveSubscription(false)
      }
    } catch (err: any) {
      console.error('❌ [useSubscriptionSimple] Error fetching subscriptions:', err)
      setError(err.message || 'Erro ao buscar subscriptions')
      setSubscriptions([])
      setSubscription(null)
      setHasSubscription(false)
      setHasActiveSubscription(false)
    } finally {
      setLoading(false)
    }
  }, [])

  // Refresh subscriptions
  const refreshSubscriptions = useCallback(async () => {
    await fetchSubscriptions()
  }, [fetchSubscriptions])

  // Carregar subscriptions ao montar
  useEffect(() => {
    fetchSubscriptions()
  }, [fetchSubscriptions])

  return {
    subscription,
    subscriptions,
    loading,
    error,
    hasSubscription,
    hasActiveSubscription,
    refreshSubscriptions,
  }
}
