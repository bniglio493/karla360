/**
 * Performance Tests for Analytics Dashboard
 * Testa performance e otimizações do analytics
 */

import { test, expect } from '@playwright/test'

test.describe('Analytics Performance', () => {
  test('deve carregar a página em menos de 3 segundos', async ({ page }) => {
    const startTime = Date.now()
    
    await page.goto('/dashboard/corretor/analytics')
    await page.waitForLoadState('networkidle')
    
    const loadTime = Date.now() - startTime
    
    expect(loadTime).toBeLessThan(3000)
  })

  test('deve carregar métricas em tempo real rapidamente', async ({ page }) => {
    await page.goto('/dashboard/corretor/analytics')
    
    const startTime = Date.now()
    
    // Aguardar carregamento das métricas
    await page.waitForSelector('[data-testid="real-time-metrics"]', { timeout: 10000 })
    
    const loadTime = Date.now() - startTime
    
    expect(loadTime).toBeLessThan(2000)
  })

  test('deve carregar gráficos interativos rapidamente', async ({ page }) => {
    await page.goto('/dashboard/corretor/analytics')
    
    const startTime = Date.now()
    
    // Aguardar carregamento dos gráficos
    await page.waitForSelector('[data-testid="interactive-chart"]', { timeout: 10000 })
    
    const loadTime = Date.now() - startTime
    
    expect(loadTime).toBeLessThan(2000)
  })

  test('deve carregar insights de IA rapidamente', async ({ page }) => {
    await page.goto('/dashboard/corretor/analytics')
    
    // Navegar para aba Insights IA
    await page.click('button:has-text("Insights IA")')
    
    const startTime = Date.now()
    
    // Aguardar carregamento dos insights
    await page.waitForSelector('[data-testid="insights-panel"]', { timeout: 10000 })
    
    const loadTime = Date.now() - startTime
    
    expect(loadTime).toBeLessThan(3000)
  })

  test('deve carregar exportador de relatórios rapidamente', async ({ page }) => {
    await page.goto('/dashboard/corretor/analytics')
    
    // Navegar para aba Relatórios
    await page.click('button:has-text("Relatórios")')
    
    const startTime = Date.now()
    
    // Aguardar carregamento do exportador
    await page.waitForSelector('[data-testid="report-exporter"]', { timeout: 10000 })
    
    const loadTime = Date.now() - startTime
    
    expect(loadTime).toBeLessThan(1000)
  })

  test('deve ter boa performance com dados grandes', async ({ page }) => {
    // Simular dados grandes
    await page.route('**/api/analytics/**', route => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          metrics: Array(1000).fill(0).map((_, i) => ({
            id: `metric-${i}`,
            label: `Métrica ${i}`,
            value: Math.random() * 1000,
            trend: Math.random() * 20 - 10
          }))
        })
      })
    })
    
    const startTime = Date.now()
    
    await page.goto('/dashboard/corretor/analytics')
    await page.waitForLoadState('networkidle')
    
    const loadTime = Date.now() - startTime
    
    // Deve carregar em menos de 5 segundos mesmo com dados grandes
    expect(loadTime).toBeLessThan(5000)
  })

  test('deve ter boa performance em dispositivos móveis', async ({ page }) => {
    // Simular dispositivo móvel
    await page.setViewportSize({ width: 375, height: 667 })
    
    const startTime = Date.now()
    
    await page.goto('/dashboard/corretor/analytics')
    await page.waitForLoadState('networkidle')
    
    const loadTime = Date.now() - startTime
    
    expect(loadTime).toBeLessThan(3000)
  })

  test('deve ter boa performance com múltiplas abas', async ({ page }) => {
    await page.goto('/dashboard/corretor/analytics')
    
    const startTime = Date.now()
    
    // Navegar entre todas as abas
    await page.click('button:has-text("Insights IA")')
    await page.waitForSelector('[data-testid="insights-panel"]', { timeout: 10000 })
    
    await page.click('button:has-text("Relatórios")')
    await page.waitForSelector('[data-testid="report-exporter"]', { timeout: 10000 })
    
    await page.click('button:has-text("Visão Geral")')
    await page.waitForSelector('[data-testid="real-time-metrics"]', { timeout: 10000 })
    
    const totalTime = Date.now() - startTime
    
    expect(totalTime).toBeLessThan(5000)
  })

  test('deve ter boa performance com atualizações frequentes', async ({ page }) => {
    await page.goto('/dashboard/corretor/analytics')
    await page.waitForLoadState('networkidle')
    
    const startTime = Date.now()
    
    // Simular múltiplas atualizações
    for (let i = 0; i < 5; i++) {
      await page.click('button:has-text("Atualizar")')
      await page.waitForTimeout(100) // Aguardar um pouco entre atualizações
    }
    
    const totalTime = Date.now() - startTime
    
    expect(totalTime).toBeLessThan(3000)
  })

  test('deve ter boa performance com exportação de relatórios', async ({ page }) => {
    await page.goto('/dashboard/corretor/analytics')
    
    // Navegar para aba Relatórios
    await page.click('button:has-text("Relatórios")')
    await page.waitForSelector('[data-testid="report-exporter"]', { timeout: 10000 })
    
    const startTime = Date.now()
    
    // Configurar e exportar relatório
    await page.click('text=PDF')
    await page.click('text=Incluir Gráficos')
    await page.click('button:has-text("Exportar Relatório")')
    
    // Aguardar conclusão da exportação
    await page.waitForSelector('text=Exportando...', { timeout: 10000 })
    
    const exportTime = Date.now() - startTime
    
    expect(exportTime).toBeLessThan(5000)
  })

  test('deve ter boa performance com filtros', async ({ page }) => {
    await page.goto('/dashboard/corretor/analytics')
    await page.waitForLoadState('networkidle')
    
    const startTime = Date.now()
    
    // Testar múltiplos filtros
    await page.click('button:has-text("7 dias")')
    await page.click('button:has-text("Leads")')
    await page.click('button:has-text("30 dias")')
    await page.click('button:has-text("Receita")')
    
    const filterTime = Date.now() - startTime
    
    expect(filterTime).toBeLessThan(1000)
  })

  test('deve ter boa performance com interações de gráficos', async ({ page }) => {
    await page.goto('/dashboard/corretor/analytics')
    await page.waitForLoadState('networkidle')
    
    const startTime = Date.now()
    
    // Testar interações com gráficos
    await page.click('text=WhatsApp')
    await page.click('text=Instagram')
    await page.click('text=Email')
    
    const interactionTime = Date.now() - startTime
    
    expect(interactionTime).toBeLessThan(1000)
  })

  test('deve ter boa performance com navegação entre abas', async ({ page }) => {
    await page.goto('/dashboard/corretor/analytics')
    await page.waitForLoadState('networkidle')
    
    const startTime = Date.now()
    
    // Navegar entre abas rapidamente
    await page.click('button:has-text("Insights IA")')
    await page.click('button:has-text("Relatórios")')
    await page.click('button:has-text("Visão Geral")')
    await page.click('button:has-text("Insights IA")')
    
    const navigationTime = Date.now() - startTime
    
    expect(navigationTime).toBeLessThan(2000)
  })

  test('deve ter boa performance com dados em tempo real', async ({ page }) => {
    await page.goto('/dashboard/corretor/analytics')
    await page.waitForLoadState('networkidle')
    
    const startTime = Date.now()
    
    // Simular atualizações em tempo real
    for (let i = 0; i < 10; i++) {
      await page.click('button:has-text("Atualizar")')
      await page.waitForTimeout(50) // Aguardar um pouco entre atualizações
    }
    
    const realTimeTime = Date.now() - startTime
    
    expect(realTimeTime).toBeLessThan(3000)
  })

  test('deve ter boa performance com múltiplos usuários', async ({ page }) => {
    // Simular múltiplos usuários
    const contexts = await Promise.all([
      page.context().browser()?.newContext(),
      page.context().browser()?.newContext(),
      page.context().browser()?.newContext()
    ])
    
    const startTime = Date.now()
    
    // Navegar para a página em múltiplos contextos
    await Promise.all(contexts.map(async (context) => {
      if (context) {
        const newPage = await context.newPage()
        await newPage.goto('/dashboard/corretor/analytics')
        await newPage.waitForLoadState('networkidle')
      }
    }))
    
    const multiUserTime = Date.now() - startTime
    
    expect(multiUserTime).toBeLessThan(5000)
    
    // Limpar contextos
    await Promise.all(contexts.map(context => context?.close()))
  })
})
