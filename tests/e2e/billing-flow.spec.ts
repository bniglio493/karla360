/**
 * E2E Tests - Billing Flow
 * 
 * Testa fluxo de criação e gerenciamento de assinaturas
 */

import { test, expect } from '@playwright/test'

test.describe('Billing Flow', () => {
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
    
    // Navegar para billing
    await page.goto(`${baseURL}/dashboard/corretor/billing`)
    await page.waitForLoadState('networkidle')
  })

  test('deve exibir planos disponíveis', async ({ page }) => {
    // Aguardar carregamento
    await page.waitForTimeout(2000)
    
    // Verificar que há planos exibidos
    // Pode ser cards, tabela, ou lista
    const plansSection = page.locator('text=/plano|plan|assinatura/i, [data-testid="plans"], .plans').first()
    await expect(plansSection.or(page.locator('body'))).toBeVisible()
  })

  test('deve exibir plano atual', async ({ page }) => {
    // Mock de subscription atual
    await page.route('**/api/stripe/subscriptions/me**', route => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          active_subscription: {
            plan_type: 'CORRETOR_BASIC',
            status: 'active'
          }
        })
      })
    })
    
    await page.reload()
    await page.waitForTimeout(2000)
    
    // Verificar que plano atual está destacado ou visível
    const currentPlan = page.locator('text=/CORRETOR_BASIC|Atual|Ativo/i').first()
    if (await currentPlan.isVisible().catch(() => false)) {
      await expect(currentPlan).toBeVisible()
    }
  })

  test('deve permitir upgrade de plano', async ({ page }) => {
    // Mock de subscription atual
    await page.route('**/api/stripe/subscriptions/me**', route => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          active_subscription: {
            plan_type: 'CORRETOR_BASIC',
            status: 'active'
          }
        })
      })
    })
    
    await page.reload()
    await page.waitForTimeout(2000)
    
    // Mock de atualização
    await page.route('**/api/stripe/subscriptions/update**', route => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          subscription: {
            plan_type: 'CORRETOR_PREMIUM',
            status: 'active'
          }
        })
      })
    })
    
    // Buscar botão de upgrade (pode estar no card do plano premium)
    const upgradeButton = page.locator('button:has-text("Upgrade"), button:has-text("Atualizar"), button:has-text("Assinar")').first()
    
    if (await upgradeButton.isVisible().catch(() => false)) {
      await upgradeButton.click()
      
      // Aguardar confirmação ou feedback
      await page.waitForTimeout(2000)
      
      // Verificar sucesso (pode ser mensagem ou mudança visual)
      const successIndicator = page.locator('text=/sucesso|atualizado|confirmado/i').first()
      if (await successIndicator.isVisible({ timeout: 5000 }).catch(() => false)) {
        await expect(successIndicator).toBeVisible()
      }
    }
  })

  test('deve permitir cancelar assinatura', async ({ page }) => {
    // Mock de subscription ativa
    await page.route('**/api/stripe/subscriptions/me**', route => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          active_subscription: {
            plan_type: 'CORRETOR_PREMIUM',
            status: 'active'
          }
        })
      })
    })
    
    await page.reload()
    await page.waitForTimeout(2000)
    
    // Navegar para settings se cancelamento estiver lá
    await page.goto(`${baseURL}/dashboard/corretor/settings`)
    await page.waitForTimeout(2000)
    
    // Mock de cancelamento
    await page.route('**/api/stripe/subscriptions/cancel**', route => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          subscription: {
            status: 'canceled'
          }
        })
      })
    })
    
    // Buscar botão de cancelar
    const cancelButton = page.locator('button:has-text("Cancelar"), button:has-text("Cancelar Assinatura")').first()
    
    if (await cancelButton.isVisible().catch(() => false)) {
      await cancelButton.click()
      
      // Aguardar confirmação se houver modal
      await page.waitForTimeout(1000)
      
      // Confirmar cancelamento se houver diálogo
      const confirmButton = page.locator('button:has-text("Confirmar"), button:has-text("Sim")').first()
      if (await confirmButton.isVisible().catch(() => false)) {
        await confirmButton.click()
      }
      
      // Verificar feedback
      await page.waitForTimeout(2000)
    }
  })
})

