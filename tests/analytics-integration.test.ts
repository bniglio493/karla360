/**
 * Integration Tests for Analytics Components
 * Testa integração entre componentes de analytics
 */

import { test, expect } from '@playwright/test'

test.describe('Analytics Integration', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/dashboard/corretor/analytics')
    await page.waitForLoadState('networkidle')
  })

  test('deve integrar métricas em tempo real com gráficos', async ({ page }) => {
    // Aguardar carregamento
    await page.waitForSelector('[data-testid="real-time-metrics"]', { timeout: 10000 })
    await page.waitForSelector('[data-testid="interactive-chart"]', { timeout: 10000 })
    
    // Verificar se as métricas estão sincronizadas com os gráficos
    const revenueMetric = await page.locator('text=R$ 2.8M').textContent()
    expect(revenueMetric).toBeTruthy()
    
    // Verificar se os gráficos refletem as métricas
    await expect(page.locator('text=Performance por Canal')).toBeVisible()
    await expect(page.locator('text=Funil de Vendas')).toBeVisible()
  })

  test('deve integrar insights de IA com dados reais', async ({ page }) => {
    // Navegar para aba Insights IA
    await page.click('button:has-text("Insights IA")')
    
    // Aguardar carregamento
    await page.waitForSelector('[data-testid="insights-panel"]', { timeout: 10000 })
    
    // Verificar se os insights estão baseados em dados reais
    await expect(page.locator('text=Insights de IA')).toBeVisible()
    
    // Verificar se há filtros funcionais
    await page.click('button:has-text("Conversão")')
    await expect(page.locator('text=Conversão')).toBeVisible()
  })

  test('deve integrar exportação com dados atuais', async ({ page }) => {
    // Navegar para aba Relatórios
    await page.click('button:has-text("Relatórios")')
    
    // Aguardar carregamento
    await page.waitForSelector('[data-testid="report-exporter"]', { timeout: 10000 })
    
    // Configurar relatório com dados atuais
    await page.click('text=PDF')
    await page.click('text=Incluir Gráficos')
    await page.click('text=Incluir Insights de IA')
    
    // Verificar se o preview mostra dados atuais
    await expect(page.locator('text=Formato: PDF')).toBeVisible()
    await expect(page.locator('text=Gráficos: Incluídos')).toBeVisible()
    await expect(page.locator('text=Insights: Incluídos')).toBeVisible()
  })

  test('deve manter estado entre navegação de abas', async ({ page }) => {
    // Configurar filtros na aba Visão Geral
    await page.click('button:has-text("7 dias")')
    await page.click('button:has-text("Leads")')
    
    // Navegar para outras abas
    await page.click('button:has-text("Insights IA")')
    await page.click('button:has-text("Relatórios")')
    
    // Voltar para Visão Geral
    await page.click('button:has-text("Visão Geral")')
    
    // Verificar se os filtros foram mantidos
    await expect(page.locator('button:has-text("7 dias")')).toHaveClass(/bg-blue-600/)
    await expect(page.locator('button:has-text("Leads")')).toHaveClass(/bg-blue-600/)
  })

  test('deve sincronizar dados entre componentes', async ({ page }) => {
    // Aguardar carregamento
    await page.waitForSelector('[data-testid="real-time-metrics"]', { timeout: 10000 })
    
    // Verificar se os dados são consistentes
    const leadsMetric = await page.locator('text=1,247').textContent()
    expect(leadsMetric).toBeTruthy()
    
    // Verificar se os gráficos mostram dados consistentes
    await expect(page.locator('text=Performance por Canal')).toBeVisible()
    
    // Verificar se os insights refletem os dados
    await page.click('button:has-text("Insights IA")')
    await page.waitForSelector('[data-testid="insights-panel"]', { timeout: 10000 })
    
    // Verificar se há insights baseados nos dados
    await expect(page.locator('text=Insights de IA')).toBeVisible()
  })

  test('deve permitir atualização de dados em tempo real', async ({ page }) => {
    // Aguardar carregamento
    await page.waitForSelector('[data-testid="real-time-metrics"]', { timeout: 10000 })
    
    // Clicar no botão de atualização
    await page.click('button:has-text("Atualizar")')
    
    // Verificar se os dados foram atualizados
    await expect(page.locator('text=Última atualização')).toBeVisible()
    
    // Verificar se os gráficos foram atualizados
    await expect(page.locator('text=Performance por Canal')).toBeVisible()
  })

  test('deve exibir loading states adequadamente', async ({ page }) => {
    // Simular carregamento lento
    await page.route('**/api/analytics/**', route => {
      setTimeout(() => route.continue(), 2000)
    })
    
    // Navegar para a página
    await page.goto('/dashboard/corretor/analytics')
    
    // Verificar se há indicadores de loading
    await expect(page.locator('text=Gerando insights automáticos')).toBeVisible()
  })

  test('deve tratar erros de forma integrada', async ({ page }) => {
    // Simular erro de API
    await page.route('**/api/analytics/**', route => route.fulfill({
      status: 500,
      contentType: 'application/json',
      body: JSON.stringify({ error: 'Erro interno do servidor' })
    }))
    
    // Navegar para a página
    await page.goto('/dashboard/corretor/analytics')
    
    // Verificar se o erro é exibido em todos os componentes
    await expect(page.locator('text=Erro ao carregar analytics')).toBeVisible()
  })

  test('deve permitir interação completa do usuário', async ({ page }) => {
    // Testar fluxo completo: métricas -> insights -> relatórios
    
    // 1. Verificar métricas
    await page.waitForSelector('[data-testid="real-time-metrics"]', { timeout: 10000 })
    await expect(page.locator('text=Receita Total')).toBeVisible()
    
    // 2. Navegar para insights
    await page.click('button:has-text("Insights IA")')
    await page.waitForSelector('[data-testid="insights-panel"]', { timeout: 10000 })
    await expect(page.locator('text=Insights de IA')).toBeVisible()
    
    // 3. Navegar para relatórios
    await page.click('button:has-text("Relatórios")')
    await page.waitForSelector('[data-testid="report-exporter"]', { timeout: 10000 })
    await expect(page.locator('text=Exportar Relatório')).toBeVisible()
    
    // 4. Configurar e exportar relatório
    await page.click('text=PDF')
    await page.click('text=Incluir Gráficos')
    await page.click('button:has-text("Exportar Relatório")')
    
    // Verificar se o fluxo foi concluído
    await expect(page.locator('text=Exportando...')).toBeVisible()
  })

  test('deve manter performance com dados grandes', async ({ page }) => {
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
    
    // Navegar para a página
    await page.goto('/dashboard/corretor/analytics')
    
    // Verificar se a página ainda é responsiva
    await expect(page.locator('text=Analytics Avançado')).toBeVisible()
    
    // Verificar se os componentes ainda funcionam
    await page.click('button:has-text("Insights IA")')
    await expect(page.locator('text=Insights de IA')).toBeVisible()
  })

  test('deve funcionar offline', async ({ page }) => {
    // Simular offline
    await page.context().setOffline(true)
    
    // Navegar para a página
    await page.goto('/dashboard/corretor/analytics')
    
    // Verificar se há tratamento de erro offline
    await expect(page.locator('text=Erro ao carregar analytics')).toBeVisible()
    
    // Restaurar conexão
    await page.context().setOffline(false)
    
    // Verificar se a página se recupera
    await page.reload()
    await expect(page.locator('text=Analytics Avançado')).toBeVisible()
  })
})
