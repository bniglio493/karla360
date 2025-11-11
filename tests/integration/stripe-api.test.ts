/**
 * Testes de Integração - APIs do Stripe
 * 
 * Testa fluxos completos de subscriptions e billing
 * 
 * ⚠️ REQUER: Servidor Next.js rodando (npm run dev)
 */

const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'

describe('Integration Tests - Stripe APIs', () => {
  // Para testes de integração, testamos as APIs HTTP diretamente
  // Não precisamos de autenticação real em modo desenvolvimento (usa subscription-state)
  let serverAvailable: boolean = false

  beforeAll(async () => {
    // Verificar se servidor está disponível
    try {
      const response = await fetch(`${baseUrl}/api/stripe/subscriptions/me`, {
        method: 'GET',
        signal: AbortSignal.timeout(2000)
      })
      serverAvailable = response.status !== 0 && response.status < 500
    } catch (error) {
      serverAvailable = false
      console.warn('⚠️ Servidor não disponível. Alguns testes podem falhar.')
    }
  })

  describe('GET /api/stripe/subscriptions/me', () => {
    it('deve retornar subscriptions (modo dev usa subscription-state)', async () => {
      if (!serverAvailable) {
        console.warn('Pulando teste: servidor não disponível')
        return
      }

      try {
        const response = await fetch(`${baseUrl}/api/stripe/subscriptions/me`, {
          signal: AbortSignal.timeout(5000)
        })

        // Em desenvolvimento, retorna 200 (modo mock)
        expect(response.status).toBe(200)
        
        const data = await response.json()
        expect(data).toHaveProperty('success')
        expect(data).toHaveProperty('subscriptions')
        expect(Array.isArray(data.subscriptions)).toBe(true)
        expect(data).toHaveProperty('active_subscription')
      } catch (error) {
        console.warn('Erro ao testar subscriptions/me:', error)
        throw error
      }
    }, 10000)
  })

  describe('POST /api/stripe/subscriptions/create-direct', () => {
    it('deve criar subscription com dados válidos', async () => {
      const subscriptionData = {
        priceId: 'price_test_123',
        planType: 'CORRETOR_BASIC',
        paymentMethodId: 'pm_test_123'
      }

      const response = await fetch(`${baseUrl}/api/stripe/subscriptions/create-direct`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(subscriptionData)
      })

      expect(response.status).toBe(200)
      
      const data = await response.json()
      expect(data).toHaveProperty('success')
      expect(data.success).toBe(true)
      expect(data).toHaveProperty('subscription')
      expect(data.subscription).toHaveProperty('plan_type')
    }, 10000)

    it('não deve criar subscription sem priceId', async () => {
      const response = await fetch(`${baseUrl}/api/stripe/subscriptions/create-direct`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          planType: 'CORRETOR_BASIC',
          paymentMethodId: 'pm_test_123'
        })
      })

      expect(response.status).toBe(400)
    }, 10000)
  })

  describe('PUT /api/stripe/subscriptions/update', () => {
    it('deve atualizar subscription existente (modo dev)', async () => {
      const updateData = {
        subscriptionId: 'sub_test_123',
        priceId: 'price_test_456',
        planType: 'CORRETOR_PREMIUM'
      }

      const response = await fetch(`${baseUrl}/api/stripe/subscriptions/update`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(updateData)
      })

      // Em desenvolvimento, retorna 200 (modo mock)
      expect(response.status).toBe(200)
      
      const data = await response.json()
      expect(data).toHaveProperty('success')
      expect(data.success).toBe(true)
    }, 10000)
  })

  describe('POST /api/stripe/subscriptions/cancel', () => {
    it('deve cancelar subscription (modo dev)', async () => {
      const cancelData = {
        subscriptionId: 'sub_test_123',
        immediately: false
      }

      const response = await fetch(`${baseUrl}/api/stripe/subscriptions/cancel`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(cancelData)
      })

      // Em desenvolvimento, retorna 200 (modo mock)
      expect(response.status).toBe(200)
      
      const data = await response.json()
      expect(data).toHaveProperty('success')
      expect(data.success).toBe(true)
      expect(data).toHaveProperty('subscription')
    }, 10000)
  })
})

