import { test, expect } from '@playwright/test'

test.describe('Dashboard', () => {
  test.beforeEach(async ({ page }) => {
    // Mock authentication
    await page.goto('/dashboard')
    
    // Mock user session
    await page.evaluate(() => {
      localStorage.setItem('supabase.auth.token', JSON.stringify({
        access_token: 'mock-token',
        refresh_token: 'mock-refresh-token',
        expires_at: Date.now() + 3600000,
        user: {
          id: 'mock-user-id',
          email: 'test@example.com',
          user_metadata: {
            organization_id: 'mock-org-id',
            role: 'AGENT'
          }
        }
      }))
    })
  })

  test('should display dashboard with main components', async ({ page }) => {
    await page.goto('/dashboard')
    
    // Check if main elements are present
    await expect(page.locator('h1')).toContainText('Dashboard')
    await expect(page.locator('[data-testid="stats-cards"]')).toBeVisible()
    await expect(page.locator('[data-testid="recent-activities"]')).toBeVisible()
    await expect(page.locator('[data-testid="quick-actions"]')).toBeVisible()
  })

  test('should navigate to different sections', async ({ page }) => {
    await page.goto('/dashboard')
    
    // Test navigation to CRM
    await page.click('[href="/dashboard/crm"]')
    await expect(page).toHaveURL('/dashboard/crm')
    await expect(page.locator('h1')).toContainText('CRM')
    
    // Test navigation to Inbox
    await page.click('[href="/dashboard/inbox"]')
    await expect(page).toHaveURL('/dashboard/inbox')
    await expect(page.locator('h1')).toContainText('Inbox')
    
    // Test navigation to Analytics
    await page.click('[href="/dashboard/analytics"]')
    await expect(page).toHaveURL('/dashboard/analytics')
    await expect(page.locator('h1')).toContainText('Analytics')
  })

  test('should display stats cards with data', async ({ page }) => {
    await page.goto('/dashboard')
    
    // Check if stats cards are visible and contain data
    const statsCards = page.locator('[data-testid="stats-cards"] .card')
    await expect(statsCards).toHaveCount(4)
    
    // Check individual stats
    await expect(page.locator('[data-testid="total-leads"]')).toContainText('1,247')
    await expect(page.locator('[data-testid="conversion-rate"]')).toContainText('12.5%')
    await expect(page.locator('[data-testid="monthly-revenue"]')).toContainText('R$ 180.000')
    await expect(page.locator('[data-testid="active-properties"]')).toContainText('89')
  })

  test('should be responsive on mobile', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 })
    await page.goto('/dashboard')
    
    // Check if mobile layout is applied
    await expect(page.locator('[data-testid="mobile-menu"]')).toBeVisible()
    await expect(page.locator('[data-testid="stats-cards"]')).toBeVisible()
  })

  test('should handle dark mode toggle', async ({ page }) => {
    await page.goto('/dashboard')
    
    // Check initial theme
    const html = page.locator('html')
    await expect(html).toHaveAttribute('class', /light/)
    
    // Toggle dark mode
    await page.click('[data-testid="theme-toggle"]')
    await expect(html).toHaveAttribute('class', /dark/)
  })
})

test.describe('Authentication', () => {
  test('should redirect to signin when not authenticated', async ({ page }) => {
    await page.goto('/dashboard')
    
    // Should redirect to signin page
    await expect(page).toHaveURL('/auth/signin')
    await expect(page.locator('h1')).toContainText('Entrar')
  })

  test('should allow signin with valid credentials', async ({ page }) => {
    await page.goto('/auth/signin')
    
    // Fill signin form
    await page.fill('[data-testid="email-input"]', 'test@example.com')
    await page.fill('[data-testid="password-input"]', 'password123')
    
    // Mock successful signin
    await page.route('**/auth/v1/token', route => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          access_token: 'mock-token',
          refresh_token: 'mock-refresh-token',
          user: {
            id: 'mock-user-id',
            email: 'test@example.com'
          }
        })
      })
    })
    
    await page.click('[data-testid="signin-button"]')
    
    // Should redirect to dashboard
    await expect(page).toHaveURL('/dashboard')
  })
})

test.describe('CRM', () => {
  test.beforeEach(async ({ page }) => {
    // Mock authentication and navigate to CRM
    await page.goto('/dashboard/crm')
  })

  test('should display leads in pipeline', async ({ page }) => {
    await expect(page.locator('[data-testid="pipeline-columns"]')).toBeVisible()
    await expect(page.locator('[data-testid="lead-card"]')).toHaveCount(4)
  })

  test('should allow creating new lead', async ({ page }) => {
    await page.click('[data-testid="new-lead-button"]')
    
    // Fill lead form
    await page.fill('[data-testid="lead-name"]', 'João Silva')
    await page.fill('[data-testid="lead-email"]', 'joao@example.com')
    await page.fill('[data-testid="lead-phone"]', '+55 11 99999-9999')
    
    // Mock API call
    await page.route('**/api/leads', route => {
      route.fulfill({
        status: 201,
        contentType: 'application/json',
        body: JSON.stringify({
          lead: {
            id: 'new-lead-id',
            name: 'João Silva',
            email: 'joao@example.com',
            phone: '+55 11 99999-9999'
          }
        })
      })
    })
    
    await page.click('[data-testid="save-lead-button"]')
    
    // Should show success message
    await expect(page.locator('[data-testid="success-message"]')).toBeVisible()
  })

  test('should allow moving lead between stages', async ({ page }) => {
    const leadCard = page.locator('[data-testid="lead-card"]').first()
    
    // Drag and drop to next stage
    await leadCard.dragTo(page.locator('[data-testid="pipeline-stage"]').nth(1))
    
    // Should update lead position
    await expect(leadCard).toBeVisible()
  })
})

test.describe('AI Chat', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/dashboard/ai-chat')
  })

  test('should display chat interface', async ({ page }) => {
    await expect(page.locator('[data-testid="chat-messages"]')).toBeVisible()
    await expect(page.locator('[data-testid="chat-input"]')).toBeVisible()
    await expect(page.locator('[data-testid="send-button"]')).toBeVisible()
  })

  test('should send message and receive response', async ({ page }) => {
    const chatInput = page.locator('[data-testid="chat-input"]')
    const sendButton = page.locator('[data-testid="send-button"]')
    
    // Send message
    await chatInput.fill('Preciso de ajuda com um lead')
    await sendButton.click()
    
    // Should show user message
    await expect(page.locator('[data-testid="user-message"]')).toContainText('Preciso de ajuda com um lead')
    
    // Should show typing indicator
    await expect(page.locator('[data-testid="typing-indicator"]')).toBeVisible()
    
    // Mock AI response
    await page.route('**/api/ai/chat', route => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          message: 'Como posso te ajudar com esse lead?',
          suggestions: ['Qualificar lead', 'Análise de mercado']
        })
      })
    })
    
    // Should show AI response
    await expect(page.locator('[data-testid="ai-message"]')).toContainText('Como posso te ajudar com esse lead?')
  })

  test('should display quick actions', async ({ page }) => {
    await expect(page.locator('[data-testid="quick-actions"]')).toBeVisible()
    await expect(page.locator('[data-testid="quick-action"]')).toHaveCount(6)
  })
})

