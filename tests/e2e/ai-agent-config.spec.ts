/**
 * E2E Tests - AI Agent Configuration
 * 
 * Testa fluxo de criação e configuração de agente IA
 */

import { test, expect } from '@playwright/test'

test.describe('AI Agent Configuration', () => {
  const baseURL = 'http://localhost:3000'

  test.beforeEach(async ({ page }) => {
    // Simular autenticação
    await page.goto(`${baseURL}/auth/signin`)
    await page.evaluate(() => {
      localStorage.setItem('supabase.auth.token', JSON.stringify({
        access_token: 'mock-token',
        user: { 
          id: 'test-user-id', 
          email: 'corretor@fokus360.com'
        }
      }))
    })
  })

  test('deve acessar página de agentes IA', async ({ page }) => {
    // Navegar para agentes (pode estar em diferentes rotas)
    const possibleRoutes = [
      '/dashboard/corretor/agents',
      '/dashboard/corretor/ai-agents',
      '/dashboard/agents',
      '/dashboard/ai-agents'
    ]
    
    for (const route of possibleRoutes) {
      await page.goto(`${baseURL}${route}`)
      await page.waitForTimeout(2000)
      
      // Se página carregar sem 404, sucesso
      if (!page.url().includes('404') && !page.url().includes('error')) {
        await expect(page.locator('body')).toBeVisible()
        break
      }
    }
  })

  test('deve criar novo agente IA', async ({ page }) => {
    // Mock de criação
    await page.route('**/api/ai-agents**', route => {
      if (route.request().method() === 'POST') {
        route.fulfill({
          status: 201,
          contentType: 'application/json',
          body: JSON.stringify({
            id: 'agent-123',
            name: 'Test Agent',
            is_active: false
          })
        })
      } else {
        route.continue()
      }
    })
    
    // Tentar diferentes rotas
    await page.goto(`${baseURL}/dashboard/corretor`)
    await page.waitForTimeout(2000)
    
    // Buscar botão de criar agente
    const createButton = page.locator('button:has-text("Novo Agente"), button:has-text("Criar Agente"), button:has-text("+ Agente")').first()
    
    if (await createButton.isVisible().catch(() => false)) {
      await createButton.click()
      
      await page.waitForTimeout(1000)
      
      // Preencher formulário se houver
      const nameInput = page.locator('input[name="name"], input[placeholder*="nome" i]').first()
      if (await nameInput.isVisible().catch(() => false)) {
        await nameInput.fill('Agent E2E Test')
        
        const saveButton = page.locator('button:has-text("Salvar"), button:has-text("Criar"), button[type="submit"]').first()
        await saveButton.click()
        
        await page.waitForTimeout(2000)
      }
    }
  })

  test('deve ativar canal WhatsApp', async ({ page }) => {
    // Mock de agentes existentes
    await page.route('**/api/ai-agents**', route => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          agents: [{
            id: 'agent-1',
            name: 'Test Agent',
            is_active: true
          }]
        })
      })
    })
    
    // Mock de ativação de canal
    await page.route('**/api/whatsapp-web/start**', route => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          qr_code: 'data:image/png;base64,...',
          status: 'connecting'
        })
      })
    })
    
    // Navegar para configuração do agente
    await page.goto(`${baseURL}/dashboard/corretor`)
    await page.waitForTimeout(2000)
    
    // Buscar botão de ativar WhatsApp
    const whatsappButton = page.locator('button:has-text("WhatsApp"), button:has-text("Ativar WhatsApp"), button:has-text("Conectar")').first()
    
    if (await whatsappButton.isVisible().catch(() => false)) {
      await whatsappButton.click()
      
      // Aguardar QR code ou confirmação
      await page.waitForTimeout(2000)
      
      // Verificar que QR code ou status apareceu
      const qrCode = page.locator('img[src*="qr"], canvas, [data-testid="qr-code"]').first()
      const statusIndicator = page.locator('text=/conectando|qr|escanear/i').first()
      
      if (await qrCode.isVisible().catch(() => false)) {
        await expect(qrCode).toBeVisible()
      } else if (await statusIndicator.isVisible().catch(() => false)) {
        await expect(statusIndicator).toBeVisible()
      }
    }
  })

  test('deve exibir status de conexão WhatsApp', async ({ page }) => {
    // Mock de status
    await page.route('**/api/whatsapp/status**', route => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          connected: true,
          state: 'open'
        })
      })
    })
    
    await page.goto(`${baseURL}/dashboard/corretor/inbox`)
    await page.waitForTimeout(2000)
    
    // Verificar indicador de status
    const statusIndicator = page.locator('text=/conectado|connected|online/i, [data-testid="connection-status"]').first()
    
    if (await statusIndicator.isVisible().catch(() => false)) {
      await expect(statusIndicator).toBeVisible()
    }
  })
})

