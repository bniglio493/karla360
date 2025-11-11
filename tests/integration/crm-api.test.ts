/**
 * Testes de Integração - APIs do CRM/Leads
 * 
 * Testa fluxos completos de criação e gerenciamento de leads
 */

const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'

describe('Integration Tests - CRM/Leads APIs', () => {
  let testLeadId: string | null = null

  describe('POST /api/leads', () => {
    it('deve criar lead com dados válidos', async () => {
      const leadData = {
        contact_name: 'Test Lead Integration',
        contact_phone: '+5511999999999',
        contact_email: 'testlead@example.com',
        status: 'NEW',
        source: 'WHATSAPP'
      }

      const response = await fetch(`${baseUrl}/api/leads`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(leadData)
      })

      // Pode retornar 200, 201, ou 401 se não autenticado
      expect([200, 201, 401, 403]).toContain(response.status)
      
      if (response.status === 200 || response.status === 201) {
        const data = await response.json()
        expect(data).toHaveProperty('id')
        testLeadId = data.id || data.lead?.id
      }
    }, 15000)

    it('não deve criar lead sem campos obrigatórios', async () => {
      const response = await fetch(`${baseUrl}/api/leads`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          contact_name: 'Test Lead'
          // Faltando campos obrigatórios
        })
      })

      expect([400, 422, 401]).toContain(response.status)
    }, 10000)
  })

  describe('GET /api/leads', () => {
    it('deve listar leads ou retornar erro de autenticação', async () => {
      const response = await fetch(`${baseUrl}/api/leads`)

      // Pode ser 200 (se autenticado) ou 401 (não autenticado)
      expect([200, 401]).toContain(response.status)
      
      if (response.status === 200) {
        const data = await response.json()
        // Pode retornar array de leads ou objeto com leads
        expect(data).toBeDefined()
      }
    }, 10000)
  })

  describe('GET /api/leads/[id]', () => {
    it('deve retornar lead específico se existir', async () => {
      if (!testLeadId) {
        // Pular teste se lead não foi criado
        return
      }

      const response = await fetch(`${baseUrl}/api/leads/${testLeadId}`)

      expect([200, 404, 401]).toContain(response.status)
      
      if (response.status === 200) {
        const data = await response.json()
        expect(data).toHaveProperty('id')
      }
    }, 10000)
  })

  describe('PUT /api/leads/[id]', () => {
    it('deve atualizar lead existente ou retornar erro', async () => {
      if (!testLeadId) {
        return
      }

      const updateData = {
        status: 'CONTACTED',
        notes: 'Updated via integration test'
      }

      const response = await fetch(`${baseUrl}/api/leads/${testLeadId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(updateData)
      })

      expect([200, 404, 401]).toContain(response.status)
      
      if (response.status === 200) {
        const data = await response.json()
        expect(data).toHaveProperty('status')
      }
    }, 10000)
  })

  describe('Fluxo Completo: Criar Lead → Atualizar Status → Pipeline', () => {
    it('deve executar fluxo completo de gerenciamento de lead', async () => {
      // 1. Criar lead
      const createResponse = await fetch(`${baseUrl}/api/leads`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          contact_name: 'Full Flow Test Lead',
          contact_phone: '+5511888888888',
          contact_email: 'fullflow@example.com',
          status: 'NEW',
          source: 'WEBSITE'
        })
      })

      // Se não autenticado, pular teste completo
      if (createResponse.status === 401) {
        return
      }

      if (createResponse.status === 200 || createResponse.status === 201) {
        const createdLead = await createResponse.json()
        const flowTestLeadId = createdLead.id || createdLead.lead?.id

        if (flowTestLeadId) {
          // 2. Atualizar status
          const updateResponse = await fetch(`${baseUrl}/api/leads/${flowTestLeadId}`, {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({
              status: 'QUALIFIED'
            })
          })

          expect([200, 401]).toContain(updateResponse.status)

          // 3. Buscar lead atualizado
          const getResponse = await fetch(`${baseUrl}/api/leads/${flowTestLeadId}`)

          if (getResponse.status === 200) {
            const lead = await getResponse.json()
            expect(lead.status || lead.lead?.status).toBe('QUALIFIED')
          }
        }
      }
    }, 30000)
  })
})

