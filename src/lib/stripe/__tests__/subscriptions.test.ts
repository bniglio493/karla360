/**
 * Testes unitários para src/lib/stripe/subscriptions.ts
 */

import {
  updateSubscription,
  cancelSubscription
} from '../subscriptions'
import Stripe from 'stripe'

// Mock do Stripe - mockar o módulo client que exporta stripe
jest.mock('../client', () => {
  const mockStripeInstance = {
    subscriptions: {
      retrieve: jest.fn(),
      update: jest.fn(),
      cancel: jest.fn(),
      modify: jest.fn()
    },
    subscriptionItems: {
      list: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      del: jest.fn()
    }
  }

  return {
    stripe: mockStripeInstance,
    StripeMetadata: {}
  }
})

// Criar referência ao mock instance
const getMockStripe = () => {
  const { stripe } = require('../client')
  return stripe
}

// Mock do Supabase
const mockSupabaseUpdate = jest.fn().mockResolvedValue({
  data: { id: 'sub-123' },
  error: null
})

jest.mock('@/lib/supabase/server', () => ({
  createServiceClient: jest.fn(() => ({
    from: jest.fn(() => ({
      select: jest.fn(() => ({
        eq: jest.fn(() => ({
          single: jest.fn().mockResolvedValue({
            data: {
              id: 'sub-123',
              stripe_subscription_id: 'sub_stripe_123',
              organization_id: 'org-123'
            }
          })
        }))
      })),
      update: jest.fn(() => ({
        eq: jest.fn(() => mockSupabaseUpdate)
      }))
    }))
  }))
}))

describe('Stripe Subscriptions', () => {
  let mockSupabaseClient: any
  let mockStripe: any

  beforeEach(() => {
    // Reset mocks
    jest.clearAllMocks()
    mockSupabaseUpdate.mockResolvedValue({
      data: { id: 'sub-123' },
      error: null
    })

    // Obter instância mockada do Stripe
    mockStripe = getMockStripe()
    
    // Resetar mocks do Stripe
    mockStripe.subscriptions.retrieve.mockReset()
    mockStripe.subscriptions.update.mockReset()
    mockStripe.subscriptions.cancel.mockReset()

      mockSupabaseClient = {
      from: jest.fn((table: string) => {
        if (table === 'subscriptions') {
          return {
            select: jest.fn(() => ({
              eq: jest.fn(() => ({
                single: jest.fn().mockResolvedValue({
                  data: {
                    id: 'sub-123',
                    stripe_subscription_id: 'sub_stripe_123',
                    organization_id: 'org-123'
                  }
                })
              }))
            })),
            update: jest.fn((data: any) => ({
              eq: jest.fn(() => mockSupabaseUpdate)
            }))
          }
        }
        return {
          select: jest.fn(),
          update: jest.fn(() => ({
            eq: jest.fn()
          }))
        }
      })
    }
  })

  describe('updateSubscription', () => {
    it('deve atualizar subscription no Stripe e no Supabase', async () => {
      const mockSubscription = {
        id: 'sub_stripe_123',
        status: 'active',
        items: {
          data: [{
            id: 'si_123',
            price: { id: 'price_new' }
          }]
        },
        current_period_start: Math.floor(Date.now() / 1000),
        current_period_end: Math.floor(Date.now() / 1000) + 86400,
        cancel_at_period_end: false
      }

      mockStripe.subscriptions.retrieve.mockResolvedValue(mockSubscription as any)
      mockStripe.subscriptions.update.mockResolvedValue({
        ...mockSubscription,
        items: {
          data: [{
            id: 'si_123',
            price: { id: 'price_new' }
          }]
        }
      })

      const result = await updateSubscription({
        subscriptionId: 'sub_stripe_123',
        priceId: 'price_new',
        planType: 'CORRETOR_PREMIUM',
        supabaseClient: mockSupabaseClient
      })

      expect(mockStripe.subscriptions.retrieve).toHaveBeenCalledWith('sub_stripe_123')
      expect(mockStripe.subscriptions.update).toHaveBeenCalled()
      expect(result).toBeDefined()
      expect(result.id).toBe('sub_stripe_123')
    })

    it('deve lidar com erro ao buscar subscription', async () => {
      mockStripe.subscriptions.retrieve.mockRejectedValue(
        new Error('Subscription not found')
      )

      await expect(
        updateSubscription({
          subscriptionId: 'invalid',
          priceId: 'price_new',
          planType: 'CORRETOR_PREMIUM',
          supabaseClient: mockSupabaseClient
        })
      ).rejects.toThrow()
    })

    it('deve atualizar plan_type no Supabase quando fornecido', async () => {
      const mockSubscription = {
        id: 'sub_stripe_123',
        items: {
          data: [{
            id: 'si_123',
            price: { id: 'price_new' }
          }]
        }
      }

      const mockUpdatedSubscription = {
        ...mockSubscription,
        status: 'active',
        current_period_start: Math.floor(Date.now() / 1000),
        current_period_end: Math.floor(Date.now() / 1000) + 86400,
        cancel_at_period_end: false
      }

      mockStripe.subscriptions.retrieve.mockResolvedValue(mockSubscription as any)
      mockStripe.subscriptions.update.mockResolvedValue(mockUpdatedSubscription as any)

      await updateSubscription({
        subscriptionId: 'sub_stripe_123',
        priceId: 'price_new',
        planType: 'CORRETOR_PREMIUM',
        supabaseClient: mockSupabaseClient
      })

      // Verificar que update foi chamado no Supabase
      expect(mockSupabaseClient.from).toHaveBeenCalledWith('subscriptions')
    })
  })

  describe('cancelSubscription', () => {
    it('deve cancelar subscription imediatamente', async () => {
      const mockCanceledSubscription = {
        id: 'sub_stripe_123',
        status: 'canceled',
        canceled_at: Math.floor(Date.now() / 1000),
        items: {
          data: [{
            id: 'si_123',
            price: { id: 'price_123' }
          }]
        },
        current_period_start: Math.floor(Date.now() / 1000),
        current_period_end: Math.floor(Date.now() / 1000) + 86400
      }

      mockStripe.subscriptions.cancel.mockResolvedValue(mockCanceledSubscription as any)

      const result = await cancelSubscription(
        'sub_stripe_123',
        true, // immediately
        mockSupabaseClient
      )

      expect(mockStripe.subscriptions.cancel).toHaveBeenCalledWith('sub_stripe_123')
      expect(result).toBeDefined()
      expect(result.id).toBe('sub_stripe_123')
    })

    it('deve cancelar subscription no final do período', async () => {
      const mockUpdatedSubscription = {
        id: 'sub_stripe_123',
        cancel_at_period_end: true,
        status: 'active',
        items: {
          data: [{
            id: 'si_123',
            price: { id: 'price_123' }
          }]
        },
        current_period_start: Math.floor(Date.now() / 1000),
        current_period_end: Math.floor(Date.now() / 1000) + 86400
      }

      mockStripe.subscriptions.update.mockResolvedValue(mockUpdatedSubscription as any)

      const result = await cancelSubscription(
        'sub_stripe_123',
        false, // not immediately
        mockSupabaseClient
      )

      expect(mockStripe.subscriptions.update).toHaveBeenCalledWith(
        'sub_stripe_123',
        { cancel_at_period_end: true }
      )
      expect(result).toBeDefined()
      expect(result.cancel_at_period_end).toBe(true)
    })

    it('deve lidar com erro ao cancelar', async () => {
      mockStripe.subscriptions.cancel.mockRejectedValue(
        new Error('Cannot cancel subscription')
      )

      await expect(
        cancelSubscription('invalid', true, mockSupabaseClient)
      ).rejects.toThrow('Falha ao cancelar subscription')
    })

    it('deve atualizar Supabase após cancelamento', async () => {
      const mockCanceledSubscription = {
        id: 'sub_stripe_123',
        status: 'canceled',
        canceled_at: Math.floor(Date.now() / 1000),
        items: {
          data: [{
            id: 'si_123',
            price: { id: 'price_123' }
          }]
        },
        current_period_start: Math.floor(Date.now() / 1000),
        current_period_end: Math.floor(Date.now() / 1000) + 86400
      }

      mockStripe.subscriptions.cancel.mockResolvedValue(mockCanceledSubscription as any)

      await cancelSubscription(
        'sub_stripe_123',
        true,
        mockSupabaseClient
      )

      expect(mockSupabaseClient.from).toHaveBeenCalledWith('subscriptions')
    })
  })
})

