/**
 * Hook: useSubscription
 * Gerenciar subscriptions do Stripe no frontend
 */

import { useState, useEffect, useCallback } from 'react'
import { useAuth } from '@/hooks/use-auth'
import { createClient } from '@/lib/supabase/client'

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

export interface UseSubscriptionReturn {
  subscription: Subscription | null
  subscriptions: Subscription[]
  loading: boolean
  error: string | null
  hasSubscription: boolean
  hasActiveSubscription: boolean
  createSubscription: (priceId: string, planType: string) => Promise<any>
  updateSubscription: (subscriptionId: string, priceId?: string) => Promise<any>
  cancelSubscription: (subscriptionId: string, immediately?: boolean) => Promise<any>
  reactivateSubscription: (subscriptionId: string) => Promise<any>
  refreshSubscriptions: () => Promise<void>
}

export function useSubscription(): UseSubscriptionReturn {
  const { user } = useAuth()
  const [subscription, setSubscription] = useState<Subscription | null>(null)
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [hasSubscription, setHasSubscription] = useState(false)
  const [hasActiveSubscription, setHasActiveSubscription] = useState(false)

  // Buscar subscriptions do usuário
  const fetchSubscriptions = useCallback(async () => {
    console.log('🔍 [useSubscription] fetchSubscriptions called, user:', !!user)
    
    if (!user) {
      console.log('🔍 [useSubscription] No user, setting loading to false')
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      setError(null)
      console.log('🔍 [useSubscription] Fetching subscriptions...')

      const response = await fetch('/api/stripe/subscriptions/me')
      const data = await response.json()
      
      console.log('🔍 [useSubscription] API response:', {
        status: response.status,
        ok: response.ok,
        data: data
      })

      if (response.ok) {
        setSubscriptions(data.subscriptions || [])
        setSubscription(data.active_subscription || null)
        setHasSubscription(data.has_subscription)
        setHasActiveSubscription(data.has_active_subscription)
        console.log('🔍 [useSubscription] Data set successfully:', {
          subscriptions: data.subscriptions?.length,
          activeSubscription: data.active_subscription?.plan_type
        })
      } else {
        console.log('🔍 [useSubscription] API error, clearing data')
        setSubscriptions([])
        setSubscription(null)
        setHasSubscription(false)
        setHasActiveSubscription(false)
      }
    } catch (err: any) {
      console.error('❌ [useSubscription] Error fetching subscriptions:', err)
      setError(err.message || 'Erro ao buscar subscriptions')
      setSubscriptions([])
      setSubscription(null)
      setHasSubscription(false)
      setHasActiveSubscription(false)
    } finally {
      setLoading(false)
    }
  }, [user])

  // Criar subscription
  const createSubscription = useCallback(
    async (priceId: string, planType: string) => {
      if (!user) {
        throw new Error('Usuário não autenticado')
      }

      try {
        setLoading(true)
        setError(null)

        const response = await fetch('/api/stripe/subscriptions/create', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ priceId, planType }),
        })

        const result = await response.json()

        if (!response.ok) {
          throw new Error(result.error || 'Erro ao criar subscription')
        }

        // Refresh subscriptions
        await fetchSubscriptions()

        return result
      } catch (err: any) {
        console.error('Erro ao criar subscription:', err)
        setError(err.message || 'Erro ao criar subscription')
        throw err
      } finally {
        setLoading(false)
      }
    },
    [user, fetchSubscriptions]
  )

  // Atualizar subscription
  const updateSubscription = useCallback(
    async (subscriptionId: string, priceId?: string) => {
      if (!user) {
        throw new Error('Usuário não autenticado')
      }

      try {
        setLoading(true)
        setError(null)

        const response = await fetch('/api/stripe/subscriptions/update', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ subscriptionId, priceId }),
        })

        const result = await response.json()

        if (!response.ok) {
          throw new Error(result.error || 'Erro ao atualizar subscription')
        }

        // Refresh subscriptions
        await fetchSubscriptions()

        return result
      } catch (err: any) {
        console.error('Erro ao atualizar subscription:', err)
        setError(err.message || 'Erro ao atualizar subscription')
        throw err
      } finally {
        setLoading(false)
      }
    },
    [user, fetchSubscriptions]
  )

  // Cancelar subscription
  const cancelSubscription = useCallback(
    async (subscriptionId: string, immediately = false) => {
      if (!user) {
        throw new Error('Usuário não autenticado')
      }

      try {
        setLoading(true)
        setError(null)

        const response = await fetch('/api/stripe/subscriptions/cancel', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ subscriptionId, immediately }),
        })

        const result = await response.json()

        if (!response.ok) {
          throw new Error(result.error || 'Erro ao cancelar subscription')
        }

        // Refresh subscriptions
        await fetchSubscriptions()

        return result
      } catch (err: any) {
        console.error('Erro ao cancelar subscription:', err)
        setError(err.message || 'Erro ao cancelar subscription')
        throw err
      } finally {
        setLoading(false)
      }
    },
    [user, fetchSubscriptions]
  )

  // Reativar subscription
  const reactivateSubscription = useCallback(
    async (subscriptionId: string) => {
      if (!user) {
        throw new Error('Usuário não autenticado')
      }

      try {
        setLoading(true)
        setError(null)

        const response = await fetch('/api/stripe/subscriptions/reactivate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ subscriptionId }),
        })

        const result = await response.json()

        if (!response.ok) {
          throw new Error(result.error || 'Erro ao reativar subscription')
        }

        // Refresh subscriptions
        await fetchSubscriptions()

        return result
      } catch (err: any) {
        console.error('Erro ao reativar subscription:', err)
        setError(err.message || 'Erro ao reativar subscription')
        throw err
      } finally {
        setLoading(false)
      }
    },
    [user, fetchSubscriptions]
  )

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
    createSubscription,
    updateSubscription,
    cancelSubscription,
    reactivateSubscription,
    refreshSubscriptions,
  }
}
