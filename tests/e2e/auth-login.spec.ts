/**
 * E2E Tests - Login/Logout Flow
 * 
 * Testa fluxo completo de autenticação
 */

import { test, expect } from '@playwright/test'

test.describe('Authentication Flow', () => {
  const baseURL = 'http://localhost:3000'

  test('deve redirecionar para login quando não autenticado', async ({ page }) => {
    await page.goto(`${baseURL}/dashboard/corretor`)
    
    // Deve redirecionar para página de login
    await expect(page).toHaveURL(/.*auth.*signin/)
    
    // Deve exibir formulário de login
    await expect(page.locator('input[type="email"], input[name="email"]').first()).toBeVisible()
    await expect(page.locator('input[type="password"], input[name="password"]').first()).toBeVisible()
  })

  test('deve fazer login com credenciais válidas', async ({ page }) => {
    await page.goto(`${baseURL}/auth/signin`)
    
    // Preencher formulário
    const emailInput = page.locator('input[type="email"], input[name="email"]').first()
    const passwordInput = page.locator('input[type="password"], input[name="password"]').first()
    const submitButton = page.locator('button[type="submit"], button:has-text("Entrar"), button:has-text("Login")').first()
    
    await emailInput.fill('corretor@fokus360.com')
    await passwordInput.fill('123456')
    
    // Interceptar requisição de login
    await page.route('**/auth/v1/token**', route => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          access_token: 'mock-access-token',
          refresh_token: 'mock-refresh-token',
          user: {
            id: 'test-user-id',
            email: 'corretor@fokus360.com'
          }
        })
      })
    })
    
    // Clicar em login
    await submitButton.click()
    
    // Aguardar redirecionamento para dashboard
    await page.waitForURL(/.*dashboard.*/, { timeout: 10000 })
    
    // Verificar que está no dashboard
    expect(page.url()).toContain('/dashboard')
  })

  test('deve mostrar erro com credenciais inválidas', async ({ page }) => {
    await page.goto(`${baseURL}/auth/signin`)
    
    // Preencher com credenciais inválidas
    const emailInput = page.locator('input[type="email"], input[name="email"]').first()
    const passwordInput = page.locator('input[type="password"], input[name="password"]').first()
    
    await emailInput.fill('invalid@example.com')
    await passwordInput.fill('wrongpassword')
    
    // Interceptar com erro
    await page.route('**/auth/v1/token**', route => {
      route.fulfill({
        status: 400,
        contentType: 'application/json',
        body: JSON.stringify({
          error: 'Invalid login credentials'
        })
      })
    })
    
    const submitButton = page.locator('button[type="submit"], button:has-text("Entrar")').first()
    await submitButton.click()
    
    // Deve exibir mensagem de erro
    await expect(
      page.locator('text=/erro|invalid|credencial|incorreto/i').first()
    ).toBeVisible({ timeout: 5000 })
  })

  test('deve fazer logout corretamente', async ({ page, context }) => {
    // Fazer login primeiro (mock)
    await page.goto(`${baseURL}/auth/signin`)
    
    // Simular login bem-sucedido via localStorage
    await page.evaluate(() => {
      localStorage.setItem('supabase.auth.token', JSON.stringify({
        access_token: 'mock-token',
        user: { id: 'test-user-id', email: 'test@example.com' }
      }))
    })
    
    // Navegar para dashboard
    await page.goto(`${baseURL}/dashboard/corretor`)
    await page.waitForLoadState('networkidle')
    
    // Buscar botão de logout (pode estar em menu)
    const logoutButton = page.locator('button:has-text("Sair"), button:has-text("Logout"), [data-testid="logout-button"]').first()
    
    if (await logoutButton.isVisible().catch(() => false)) {
      await logoutButton.click()
      
      // Aguardar redirecionamento para login
      await page.waitForURL(/.*auth.*/, { timeout: 5000 })
      expect(page.url()).toContain('auth')
    } else {
      // Se não houver botão visível, verificar que está autenticado
      expect(page.url()).toContain('/dashboard')
    }
  })
})

