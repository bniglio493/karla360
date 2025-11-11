/**
 * E2E Tests for Analytics Dashboard
 * Testa funcionalidades completas do analytics avançado
 */

import { test, expect } from '@playwright/test'

test.describe('Analytics Dashboard', () => {
  test.beforeEach(async ({ page }) => {
    // Navegar para a página de analytics
    await page.goto('/dashboard/corretor/analytics')
    
    // Aguardar carregamento
    await page.waitForLoadState('networkidle')
  })

  test('deve carregar a página de analytics com sucesso', async ({ page }) => {
    // Verificar título
    await expect(page.locator('h1')).toContainText('Analytics Avançado')
    
    // Verificar descrição
    await expect(page.locator('p')).toContainText('Dashboards interativos, insights de IA e relatórios automáticos')
    
    // Verificar navegação por abas
    await expect(page.locator('button:has-text("Visão Geral")')).toBeVisible()
    await expect(page.locator('button:has-text("Insights IA")')).toBeVisible()
    await expect(page.locator('button:has-text("Relatórios")')).toBeVisible()
  })

  test('deve exibir métricas em tempo real', async ({ page }) => {
    // Aguardar carregamento das métricas
    await page.waitForSelector('[data-testid="real-time-metrics"]', { timeout: 10000 })
    
    // Verificar se as métricas estão visíveis
    await expect(page.locator('text=Receita Total')).toBeVisible()
    await expect(page.locator('text=Leads Totais')).toBeVisible()
    await expect(page.locator('text=Taxa de Conversão')).toBeVisible()
    await expect(page.locator('text=Tempo de Resposta')).toBeVisible()
    
    // Verificar se os valores estão sendo exibidos
    await expect(page.locator('text=R$ 2.8M')).toBeVisible()
    await expect(page.locator('text=1,247')).toBeVisible()
    await expect(page.locator('text=24.2%')).toBeVisible()
    await expect(page.locator('text=2.3 min')).toBeVisible()
  })

  test('deve permitir navegação entre abas', async ({ page }) => {
    // Testar aba Insights IA
    await page.click('button:has-text("Insights IA")')
    await expect(page.locator('text=Insights de IA')).toBeVisible()
    
    // Testar aba Relatórios
    await page.click('button:has-text("Relatórios")')
    await expect(page.locator('text=Exportar Relatório')).toBeVisible()
    
    // Voltar para Visão Geral
    await page.click('button:has-text("Visão Geral")')
    await expect(page.locator('text=Métricas em Tempo Real')).toBeVisible()
  })

  test('deve exibir gráficos interativos', async ({ page }) => {
    // Aguardar carregamento dos gráficos
    await page.waitForSelector('[data-testid="interactive-chart"]', { timeout: 10000 })
    
    // Verificar gráfico de Performance por Canal
    await expect(page.locator('text=Performance por Canal')).toBeVisible()
    
    // Verificar gráfico de Funil de Vendas
    await expect(page.locator('text=Funil de Vendas')).toBeVisible()
    
    // Verificar gráfico de Performance da Equipe
    await expect(page.locator('text=Performance da Equipe')).toBeVisible()
    
    // Verificar gráfico de Tendência Mensal
    await expect(page.locator('text=Tendência Mensal')).toBeVisible()
  })

  test('deve permitir interação com gráficos', async ({ page }) => {
    // Aguardar carregamento
    await page.waitForSelector('[data-testid="interactive-chart"]', { timeout: 10000 })
    
    // Clicar em um ponto do gráfico
    await page.click('text=WhatsApp')
    
    // Verificar se o detalhe foi exibido
    await expect(page.locator('text=WhatsApp')).toBeVisible()
  })

  test('deve exibir insights de IA', async ({ page }) => {
    // Navegar para aba Insights IA
    await page.click('button:has-text("Insights IA")')
    
    // Aguardar carregamento dos insights
    await page.waitForSelector('[data-testid="insights-panel"]', { timeout: 10000 })
    
    // Verificar se os insights estão sendo exibidos
    await expect(page.locator('text=Insights de IA')).toBeVisible()
    
    // Verificar filtros
    await expect(page.locator('button:has-text("Todas")')).toBeVisible()
    await expect(page.locator('button:has-text("Conversão")')).toBeVisible()
    await expect(page.locator('button:has-text("Receita")')).toBeVisible()
  })

  test('deve permitir exportação de relatórios', async ({ page }) => {
    // Navegar para aba Relatórios
    await page.click('button:has-text("Relatórios")')
    
    // Aguardar carregamento
    await page.waitForSelector('[data-testid="report-exporter"]', { timeout: 10000 })
    
    // Verificar se o exportador está visível
    await expect(page.locator('text=Exportar Relatório')).toBeVisible()
    
    // Verificar formatos disponíveis
    await expect(page.locator('text=PDF')).toBeVisible()
    await expect(page.locator('text=Excel')).toBeVisible()
    await expect(page.locator('text=CSV')).toBeVisible()
    
    // Verificar opções de conteúdo
    await expect(page.locator('text=Incluir Gráficos')).toBeVisible()
    await expect(page.locator('text=Incluir Insights de IA')).toBeVisible()
    await expect(page.locator('text=Incluir Dados Brutos')).toBeVisible()
  })

  test('deve permitir seleção de formato de relatório', async ({ page }) => {
    // Navegar para aba Relatórios
    await page.click('button:has-text("Relatórios")')
    
    // Aguardar carregamento
    await page.waitForSelector('[data-testid="report-exporter"]', { timeout: 10000 })
    
    // Selecionar formato Excel
    await page.click('text=Excel')
    
    // Verificar se foi selecionado
    await expect(page.locator('text=Excel').locator('..')).toHaveClass(/border-blue-500/)
    
    // Selecionar formato CSV
    await page.click('text=CSV')
    
    // Verificar se foi selecionado
    await expect(page.locator('text=CSV').locator('..')).toHaveClass(/border-blue-500/)
  })

  test('deve permitir configuração de opções de relatório', async ({ page }) => {
    // Navegar para aba Relatórios
    await page.click('button:has-text("Relatórios")')
    
    // Aguardar carregamento
    await page.waitForSelector('[data-testid="report-exporter"]', { timeout: 10000 })
    
    // Testar toggle de gráficos
    await page.click('text=Incluir Gráficos')
    
    // Testar toggle de insights
    await page.click('text=Incluir Insights de IA')
    
    // Testar toggle de dados brutos
    await page.click('text=Incluir Dados Brutos')
    
    // Verificar se as opções foram aplicadas
    await expect(page.locator('text=Gráficos: Incluídos')).toBeVisible()
    await expect(page.locator('text=Insights: Incluídos')).toBeVisible()
    await expect(page.locator('text=Dados brutos: Incluídos')).toBeVisible()
  })

  test('deve permitir exportação de relatório', async ({ page }) => {
    // Navegar para aba Relatórios
    await page.click('button:has-text("Relatórios")')
    
    // Aguardar carregamento
    await page.waitForSelector('[data-testid="report-exporter"]', { timeout: 10000 })
    
    // Configurar relatório
    await page.click('text=PDF')
    await page.click('text=Incluir Gráficos')
    await page.click('text=Incluir Insights de IA')
    
    // Aguardar download (simulado)
    const downloadPromise = page.waitForEvent('download')
    await page.click('button:has-text("Exportar Relatório")')
    
    // Verificar se o download foi iniciado
    const download = await downloadPromise
    expect(download.suggestedFilename()).toContain('.pdf')
  })

  test('deve exibir filtros de período e métricas', async ({ page }) => {
    // Verificar se os filtros estão visíveis na aba Visão Geral
    await expect(page.locator('button:has-text("7 dias")')).toBeVisible()
    await expect(page.locator('button:has-text("30 dias")')).toBeVisible()
    await expect(page.locator('button:has-text("90 dias")')).toBeVisible()
    await expect(page.locator('button:has-text("1 ano")')).toBeVisible()
    
    await expect(page.locator('button:has-text("Receita")')).toBeVisible()
    await expect(page.locator('button:has-text("Leads")')).toBeVisible()
    await expect(page.locator('button:has-text("Conversão")')).toBeVisible()
    await expect(page.locator('button:has-text("Resposta")')).toBeVisible()
  })

  test('deve permitir seleção de período', async ({ page }) => {
    // Selecionar período de 7 dias
    await page.click('button:has-text("7 dias")')
    
    // Verificar se foi selecionado
    await expect(page.locator('button:has-text("7 dias")')).toHaveClass(/bg-blue-600/)
    
    // Selecionar período de 90 dias
    await page.click('button:has-text("90 dias")')
    
    // Verificar se foi selecionado
    await expect(page.locator('button:has-text("90 dias")')).toHaveClass(/bg-blue-600/)
  })

  test('deve permitir seleção de métricas', async ({ page }) => {
    // Selecionar métrica de Leads
    await page.click('button:has-text("Leads")')
    
    // Verificar se foi selecionado
    await expect(page.locator('button:has-text("Leads")')).toHaveClass(/bg-blue-600/)
    
    // Selecionar métrica de Conversão
    await page.click('button:has-text("Conversão")')
    
    // Verificar se foi selecionado
    await expect(page.locator('button:has-text("Conversão")')).toHaveClass(/bg-blue-600/)
  })

  test('deve exibir botão de WhatsApp Analytics', async ({ page }) => {
    // Verificar se o botão está visível
    await expect(page.locator('text=Analytics WhatsApp')).toBeVisible()
    
    // Verificar se o botão tem o ícone correto
    await expect(page.locator('text=📱')).toBeVisible()
  })

  test('deve ser responsivo em dispositivos móveis', async ({ page }) => {
    // Simular dispositivo móvel
    await page.setViewportSize({ width: 375, height: 667 })
    
    // Verificar se a navegação por abas ainda funciona
    await page.click('button:has-text("Insights IA")')
    await expect(page.locator('text=Insights de IA')).toBeVisible()
    
    // Verificar se os gráficos são responsivos
    await page.click('button:has-text("Visão Geral")')
    await expect(page.locator('text=Performance por Canal')).toBeVisible()
  })

  test('deve carregar dados em tempo real', async ({ page }) => {
    // Aguardar carregamento das métricas
    await page.waitForSelector('[data-testid="real-time-metrics"]', { timeout: 10000 })
    
    // Verificar se há indicador de "Live"
    await expect(page.locator('text=Live')).toBeVisible()
    
    // Verificar se há botão de atualização
    await expect(page.locator('button:has-text("Atualizar")')).toBeVisible()
  })

  test('deve exibir erros de forma adequada', async ({ page }) => {
    // Simular erro de rede
    await page.route('**/api/analytics/**', route => route.abort())
    
    // Navegar para a página
    await page.goto('/dashboard/corretor/analytics')
    
    // Verificar se o erro é exibido adequadamente
    await expect(page.locator('text=Erro ao carregar analytics')).toBeVisible()
  })
})
