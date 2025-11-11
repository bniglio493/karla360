/**
 * Serviço: Stripe Integration
 * Integração completa com Stripe para assinaturas
 */

import { createClient } from '@/lib/supabase/client'
import { loadStripe } from '@stripe/stripe-js'

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!)

export interface StripeProduct {
  id: string
  name: string
  description: string
  price: number
  priceId: string
  features: string[]
  popular?: boolean
  planType: string
}

export interface StripeSubscription {
  id: string
  status: 'active' | 'canceled' | 'past_due' | 'unpaid'
  current_period_start: number
  current_period_end: number
  cancel_at_period_end: boolean
  product: StripeProduct
}

export interface StripeCustomer {
  id: string
  email: string
  name: string
  phone?: string
  metadata: Record<string, string>
}

export class StripeService {
  private supabase = createClient()

  /**
   * Criar checkout session
   */
  async createCheckoutSession(
    priceId: string,
    customerId?: string,
    successUrl?: string,
    cancelUrl?: string
  ) {
    try {
      const { data, error } = await this.supabase.functions.invoke('stripe-create-checkout', {
        body: {
          priceId,
          customerId,
          successUrl: successUrl || `${window.location.origin}/dashboard/corretor/billing?success=true`,
          cancelUrl: cancelUrl || `${window.location.origin}/dashboard/corretor/billing?canceled=true`
        }
      })

      if (error) throw error
      return data
    } catch (error) {
      console.error('Error creating checkout session:', error)
      throw error
    }
  }

  /**
   * Criar customer portal session
   */
  async createCustomerPortalSession(customerId: string, returnUrl?: string) {
    try {
      const { data, error } = await this.supabase.functions.invoke('stripe-customer-portal', {
        body: {
          customerId,
          returnUrl: returnUrl || `${window.location.origin}/dashboard/corretor/billing`
        }
      })

      if (error) throw error
      return data
    } catch (error) {
      console.error('Error creating customer portal session:', error)
      throw error
    }
  }

  /**
   * Obter produtos do Stripe
   */
  async getProducts(): Promise<StripeProduct[]> {
    try {
      const { data, error } = await this.supabase.functions.invoke('stripe-get-products')

      if (error) throw error
      return data.products || []
    } catch (error) {
      console.error('Error fetching products:', error)
      // Fallback para produtos mock
      return this.getMockProducts()
    }
  }

  /**
   * Obter assinatura do usuário
   */
  async getUserSubscription(userId: string): Promise<StripeSubscription | null> {
    try {
      const { data, error } = await this.supabase.functions.invoke('stripe-get-subscription', {
        body: { userId }
      })

      if (error) throw error
      return data.subscription
    } catch (error) {
      console.error('Error fetching subscription:', error)
      return null
    }
  }

  /**
   * Cancelar assinatura
   */
  async cancelSubscription(subscriptionId: string, immediately = false) {
    try {
      const { data, error } = await this.supabase.functions.invoke('stripe-cancel-subscription', {
        body: {
          subscriptionId,
          immediately
        }
      })

      if (error) throw error
      return data
    } catch (error) {
      console.error('Error canceling subscription:', error)
      throw error
    }
  }

  /**
   * Obter produtos mock (fallback)
   */
  private getMockProducts(): StripeProduct[] {
    return [
      {
        id: 'CORRETOR_BASIC',
        name: 'Básico',
        description: 'Perfeito para corretores individuais',
        price: 97,
        priceId: 'price_1SLMQAItIDC4tywO4GVSPaOK',
        features: [
          'Até 100 leads',
          'Até 50 propriedades',
          'CRM completo',
          'IA básica',
          'WhatsApp integrado',
          'Relatórios básicos'
        ],
        planType: 'CORRETOR_BASIC'
      },
      {
        id: 'CORRETOR_PRO',
        name: 'Pro',
        description: 'Para corretores que querem crescer',
        price: 197,
        priceId: 'price_1SLMQAItIDC4tywO8uCJLvqM',
        features: [
          'Até 500 leads',
          'Até 200 propriedades',
          'CRM avançado',
          'IA completa',
          'WhatsApp + Email',
          'Analytics avançados',
          'Automação de follow-up',
          'Integração portais'
        ],
        popular: true,
        planType: 'CORRETOR_PRO'
      },
      {
        id: 'CORRETOR_PREMIUM',
        name: 'Premium',
        description: 'Para corretores de alto desempenho',
        price: 397,
        priceId: 'price_1SLMQBItIDC4tywOv5LZSQh0',
        features: [
          'Leads ilimitados',
          'Propriedades ilimitadas',
          'CRM completo',
          'IA avançada',
          'Todas as integrações',
          'Analytics premium',
          'Suporte prioritário',
          'API personalizada'
        ],
        planType: 'CORRETOR_PREMIUM'
      }
    ]
  }

  /**
   * Redirecionar para checkout
   */
  async redirectToCheckout(priceId: string, customerId?: string) {
    try {
      const session = await this.createCheckoutSession(priceId, customerId)
      
      if (session?.url) {
        window.location.href = session.url
      } else {
        throw new Error('Checkout session não criada')
      }
    } catch (error) {
      console.error('Error redirecting to checkout:', error)
      throw error
    }
  }

  /**
   * Redirecionar para customer portal
   */
  async redirectToCustomerPortal(customerId: string) {
    try {
      const session = await this.createCustomerPortalSession(customerId)
      
      if (session?.url) {
        window.location.href = session.url
      } else {
        throw new Error('Customer portal session não criada')
      }
    } catch (error) {
      console.error('Error redirecting to customer portal:', error)
      throw error
    }
  }
}

export const stripeService = new StripeService()
