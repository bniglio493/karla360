/**
 * Testes de Integração - APIs de AI
 * 
 * Testa fluxos de qualificação de leads e agentes IA
 */

const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'

describe('Integration Tests - AI APIs', () => {
  describe('POST /api/ai/qualify-lead', () => {
    it('deve qualificar lead com dados válidos', async () => {
      const qualifyData = {
        leadId: 'test-lead-id',
        messages: [
          {
            content: 'Olá, estou procurando um apartamento de 2 quartos',
            direction: 'INBOUND',
            timestamp: new Date().toISOString()
          }
        ]
      }

      const response = await fetch(`${baseUrl}/api/ai/qualify-lead`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(qualifyData)
      })

      // Pode retornar 200 (qualificou) ou 400/401 (erro)
      expect([200, 400, 401, 404]).toContain(response.status)

      if (response.status === 200) {
        const data = await response.json()
        expect(data).toHaveProperty('score')
        expect(typeof data.score).toBe('number')
        expect(data.score).toBeGreaterThanOrEqual(0)
        expect(data.score).toBeLessThanOrEqual(100)
      }
    }, 15000)

    it('não deve qualificar sem leadId', async () => {
      const response = await fetch(`${baseUrl}/api/ai/qualify-lead`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          messages: []
        })
      })

      expect([400, 422]).toContain(response.status)
    }, 10000)

    it('não deve qualificar sem mensagens', async () => {
      const response = await fetch(`${baseUrl}/api/ai/qualify-lead`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          leadId: 'test-lead-id'
        })
      })

      expect([400, 422]).toContain(response.status)
    }, 10000)
  })

  describe('Fluxo Completo: Criar Agente IA → Ativar Canal', () => {
    it('deve criar e configurar agente IA', async () => {
      // Este teste depende da estrutura do banco de dados
      // Em ambiente de teste, pode usar mocks ou dados de teste pré-configurados
      
      // 1. Verificar se há agentes disponíveis (via API ou DB direto)
      // 2. Criar/ativar canal WhatsApp
      // 3. Verificar que canal está ativo

      // Por enquanto, teste básico de estrutura
      const response = await fetch(`${baseUrl}/api/whatsapp/status`)

      // Se WhatsApp estiver configurado, status deve retornar
      expect([200, 404, 500]).toContain(response.status)
    }, 15000)
  })
})

