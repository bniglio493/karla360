/**
 * Testes de Integração - APIs do WhatsApp
 * 
 * Testa fluxos de envio de mensagens e status
 */

const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'

describe('Integration Tests - WhatsApp APIs', () => {
  describe('GET /api/whatsapp/status', () => {
    it('deve retornar status do WhatsApp', async () => {
      const response = await fetch(`${baseUrl}/api/whatsapp/status`)

      expect(response.status).toBe(200)
      
      const data = await response.json()
      expect(data).toBeDefined()
      // Pode retornar connected, disconnected, qr_code, etc.
      expect(['connected', 'disconnected', 'qr_code', 'connecting']).toContain(data.status || 'unknown')
    }, 10000)
  })

  describe('GET /api/whatsapp/qr-code', () => {
    it('deve retornar QR code quando desconectado', async () => {
      const response = await fetch(`${baseUrl}/api/whatsapp/qr-code`)

      // Pode retornar 200 com QR code ou 404 se já conectado
      expect([200, 404, 500]).toContain(response.status)
      
      if (response.status === 200) {
        const data = await response.json()
        expect(data).toHaveProperty('qr')
      }
    }, 10000)
  })

  describe('POST /api/whatsapp/send', () => {
    it('deve rejeitar envio sem dados obrigatórios', async () => {
      const response = await fetch(`${baseUrl}/api/whatsapp/send`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({})
      })

      // Deve retornar erro de validação
      expect([400, 401, 422]).toContain(response.status)
    }, 10000)

    it('deve validar formato de telefone', async () => {
      const response = await fetch(`${baseUrl}/api/whatsapp/send`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          to: 'invalid-phone',
          message: 'Test message'
        })
      })

      expect([400, 422]).toContain(response.status)
    }, 10000)
  })

  describe('GET /api/whatsapp/health', () => {
    it('deve retornar health check', async () => {
      const response = await fetch(`${baseUrl}/api/whatsapp/health`)

      expect(response.status).toBe(200)
      
      const data = await response.json()
      expect(data).toBeDefined()
      // Health check deve ter status
      expect(data).toHaveProperty('status')
    }, 5000)
  })
})

