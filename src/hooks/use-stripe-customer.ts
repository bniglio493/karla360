/**
 * Hook: useStripeCustomer
 * Gerenciar customer do Stripe no frontend
 */

import { useState, useEffect, useCallback } from 'react'
import { useAuth } from '@/hooks/use-auth'
import { createClient } from '@/lib/supabase/client'

export interface StripeCustomer {
  id: string
  email: string | null
  name: string | null
  phone: string | null
  metadata: Record<string, string>
  created: number
}

export interface UseStripeCustomerReturn {
  customer: StripeCustomer | null
  loading: boolean
  error: string | null
  hasCustomer: boolean
  createCustomer: (data?: {
    email?: string
    name?: string
    phone?: string
  }) => Promise<StripeCustomer>
  updateCustomer: (data: {
    email?: string
    name?: string
    phone?: string
  }) => Promise<StripeCustomer>
  refreshCustomer: () => Promise<void>
}

export function useStripeCustomer(): UseStripeCustomerReturn {
  const { user } = useAuth()
  const [customer, setCustomer] = useState<StripeCustomer | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [hasCustomer, setHasCustomer] = useState(false)

  // Buscar customer do Stripe
  const fetchCustomer = useCallback(async () => {
    if (!user) {
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      setError(null)

      // Obter token de autenticação
      const supabase = createClient()
      const { data: { session } } = await supabase.auth.getSession()
      
      if (!session) {
        setError('Não autenticado')
        setLoading(false)
        return
      }

      const response = await fetch('/api/stripe/customers/me', {
        headers: {
          'Authorization': `Bearer ${session.access_token}`
        }
      })
      const data = await response.json()

      console.log('🔍 [Stripe Customer] Resposta da API:', { status: response.status, data })

      if (response.ok && data.success) {
        setCustomer(data.customer)
        setHasCustomer(true)
      } else {
        setCustomer(null)
        setHasCustomer(false)
      }
    } catch (err: any) {
      console.error('Erro ao buscar customer:', err)
      setError(err.message || 'Erro ao buscar customer')
      setCustomer(null)
      setHasCustomer(false)
    } finally {
      setLoading(false)
    }
  }, [user])

  // Criar customer
  const createCustomer = useCallback(
    async (data?: { email?: string; name?: string; phone?: string }) => {
      if (!user) {
        throw new Error('Usuário não autenticado')
      }

      try {
        setLoading(true)
        setError(null)

        const response = await fetch('/api/stripe/customers/create', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data || {}),
        })

        const result = await response.json()

        if (!response.ok) {
          throw new Error(result.error || 'Erro ao criar customer')
        }

        setCustomer(result.customer)
        setHasCustomer(true)

        return result.customer
      } catch (err: any) {
        console.error('Erro ao criar customer:', err)
        setError(err.message || 'Erro ao criar customer')
        throw err
      } finally {
        setLoading(false)
      }
    },
    [user]
  )

  // Atualizar customer
  const updateCustomer = useCallback(
    async (data: { email?: string; name?: string; phone?: string }) => {
      if (!user) {
        throw new Error('Usuário não autenticado')
      }

      if (!hasCustomer) {
        throw new Error('Customer não existe. Crie primeiro.')
      }

      try {
        setLoading(true)
        setError(null)

        const response = await fetch('/api/stripe/customers/update', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data),
        })

        const result = await response.json()

        if (!response.ok) {
          throw new Error(result.error || 'Erro ao atualizar customer')
        }

        setCustomer(result.customer)

        return result.customer
      } catch (err: any) {
        console.error('Erro ao atualizar customer:', err)
        setError(err.message || 'Erro ao atualizar customer')
        throw err
      } finally {
        setLoading(false)
      }
    },
    [user, hasCustomer]
  )

  // Refresh customer
  const refreshCustomer = useCallback(async () => {
    await fetchCustomer()
  }, [fetchCustomer])

  // Carregar customer ao montar
  useEffect(() => {
    fetchCustomer()
  }, [fetchCustomer])

  return {
    customer,
    loading,
    error,
    hasCustomer,
    createCustomer,
    updateCustomer,
    refreshCustomer,
  }
}

