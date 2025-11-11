/**
 * E2E Tests for AI Agents Inbox Integration
 * Tests the complete flow from message reception to AI agent response
 */

import { test, expect } from '@playwright/test'

test.describe('AI Agents Inbox Integration', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to the inbox page
    await page.goto('/dashboard/corretor/inbox')
    
    // Wait for the page to load
    await page.waitForSelector('[data-testid="conversation-list"]')
  })

  test('should display conversation list with AI agent context', async ({ page }) => {
    // Check if conversation list is visible
    await expect(page.locator('[data-testid="conversation-list"]')).toBeVisible()
    
    // Check if AI agent indicators are present
    await expect(page.locator('[data-testid="agent-indicator"]')).toBeVisible()
    
    // Check if real-time status indicators are present
    await expect(page.locator('[data-testid="connection-status"]')).toBeVisible()
  })

  test('should filter conversations by channel', async ({ page }) => {
    // Open filters
    await page.click('[data-testid="filters-button"]')
    
    // Select WhatsApp channel
    await page.selectOption('[data-testid="channel-filter"]', 'WHATSAPP')
    
    // Apply filters
    await page.click('[data-testid="apply-filters"]')
    
    // Verify only WhatsApp conversations are shown
    const conversations = page.locator('[data-testid="conversation-item"]')
    const count = await conversations.count()
    
    for (let i = 0; i < count; i++) {
      await expect(conversations.nth(i).locator('[data-testid="channel-badge"]')).toContainText('WHATSAPP')
    }
  })

  test('should filter conversations by status', async ({ page }) => {
    // Open filters
    await page.click('[data-testid="filters-button"]')
    
    // Select AI handling status
    await page.selectOption('[data-testid="status-filter"]', 'ai_handling')
    
    // Apply filters
    await page.click('[data-testid="apply-filters"]')
    
    // Verify only AI handling conversations are shown
    const conversations = page.locator('[data-testid="conversation-item"]')
    const count = await conversations.count()
    
    for (let i = 0; i < count; i++) {
      await expect(conversations.nth(i).locator('[data-testid="status-badge"]')).toContainText('IA Atendendo')
    }
  })

  test('should search conversations by contact name', async ({ page }) => {
    // Enter search query
    await page.fill('[data-testid="search-input"]', 'João')
    
    // Wait for search results
    await page.waitForTimeout(500)
    
    // Verify search results
    const conversations = page.locator('[data-testid="conversation-item"]')
    const count = await conversations.count()
    
    for (let i = 0; i < count; i++) {
      await expect(conversations.nth(i).locator('[data-testid="contact-name"]')).toContainText('João')
    }
  })

  test('should select and display conversation details', async ({ page }) => {
    // Click on first conversation
    await page.click('[data-testid="conversation-item"]:first-child')
    
    // Verify chat interface is visible
    await expect(page.locator('[data-testid="chat-interface"]')).toBeVisible()
    
    // Verify conversation header shows contact info
    await expect(page.locator('[data-testid="conversation-header"]')).toBeVisible()
    
    // Verify agent context is displayed
    await expect(page.locator('[data-testid="agent-context"]')).toBeVisible()
  })

  test('should send message in chat interface', async ({ page }) => {
    // Select a conversation
    await page.click('[data-testid="conversation-item"]:first-child')
    
    // Wait for chat interface to load
    await page.waitForSelector('[data-testid="message-input"]')
    
    // Type a message
    await page.fill('[data-testid="message-input"]', 'Olá, como posso ajudar?')
    
    // Send message
    await page.click('[data-testid="send-button"]')
    
    // Verify message appears in chat
    await expect(page.locator('[data-testid="message-bubble"]').last()).toContainText('Olá, como posso ajudar?')
  })

  test('should transfer conversation to human', async ({ page }) => {
    // Select a conversation
    await page.click('[data-testid="conversation-item"]:first-child')
    
    // Wait for chat interface to load
    await page.waitForSelector('[data-testid="transfer-to-human-button"]')
    
    // Click transfer to human button
    await page.click('[data-testid="transfer-to-human-button"]')
    
    // Verify transfer confirmation
    await expect(page.locator('[data-testid="transfer-confirmation"]')).toBeVisible()
    
    // Confirm transfer
    await page.click('[data-testid="confirm-transfer"]')
    
    // Verify conversation status changed
    await expect(page.locator('[data-testid="conversation-status"]')).toContainText('Humano Atendendo')
  })

  test('should transfer conversation to AI agent', async ({ page }) => {
    // Select a conversation
    await page.click('[data-testid="conversation-item"]:first-child')
    
    // Wait for chat interface to load
    await page.waitForSelector('[data-testid="transfer-to-ai-button"]')
    
    // Click transfer to AI button
    await page.click('[data-testid="transfer-to-ai-button"]')
    
    // Select an AI agent
    await page.click('[data-testid="agent-option"]:first-child')
    
    // Confirm transfer
    await page.click('[data-testid="confirm-transfer"]')
    
    // Verify conversation status changed
    await expect(page.locator('[data-testid="conversation-status"]')).toContainText('IA Atendendo')
  })

  test('should display agent dashboard', async ({ page }) => {
    // Navigate to agent dashboard
    await page.goto('/dashboard/corretor/agents')
    
    // Wait for dashboard to load
    await page.waitForSelector('[data-testid="agent-dashboard"]')
    
    // Verify dashboard components
    await expect(page.locator('[data-testid="agent-dashboard"]')).toBeVisible()
    await expect(page.locator('[data-testid="stats-overview"]')).toBeVisible()
    await expect(page.locator('[data-testid="agents-list"]')).toBeVisible()
  })

  test('should show agent performance metrics', async ({ page }) => {
    // Navigate to agent dashboard
    await page.goto('/dashboard/corretor/agents')
    
    // Wait for dashboard to load
    await page.waitForSelector('[data-testid="agent-dashboard"]')
    
    // Verify performance metrics are displayed
    await expect(page.locator('[data-testid="performance-metrics"]')).toBeVisible()
    
    // Verify workload indicators
    await expect(page.locator('[data-testid="workload-indicator"]')).toBeVisible()
    
    // Verify status indicators
    await expect(page.locator('[data-testid="status-indicator"]')).toBeVisible()
  })

  test('should toggle agent status', async ({ page }) => {
    // Navigate to agent dashboard
    await page.goto('/dashboard/corretor/agents')
    
    // Wait for dashboard to load
    await page.waitForSelector('[data-testid="agent-dashboard"]')
    
    // Click on first agent's toggle button
    await page.click('[data-testid="agent-toggle"]:first-child')
    
    // Verify status changed
    await expect(page.locator('[data-testid="agent-status"]:first-child')).toContainText('Pausado')
    
    // Click again to activate
    await page.click('[data-testid="agent-toggle"]:first-child')
    
    // Verify status changed back
    await expect(page.locator('[data-testid="agent-status"]:first-child')).toContainText('Ativo')
  })

  test('should display real-time indicators', async ({ page }) => {
    // Navigate to inbox
    await page.goto('/dashboard/corretor/inbox')
    
    // Wait for page to load
    await page.waitForSelector('[data-testid="realtime-indicators"]')
    
    // Verify connection status
    await expect(page.locator('[data-testid="connection-status"]')).toBeVisible()
    
    // Verify system health
    await expect(page.locator('[data-testid="system-health"]')).toBeVisible()
    
    // Verify performance trend
    await expect(page.locator('[data-testid="performance-trend"]')).toBeVisible()
  })

  test('should show notifications', async ({ page }) => {
    // Navigate to inbox
    await page.goto('/dashboard/corretor/inbox')
    
    // Wait for page to load
    await page.waitForSelector('[data-testid="notifications-button"]')
    
    // Click notifications button
    await page.click('[data-testid="notifications-button"]')
    
    // Verify notifications dropdown
    await expect(page.locator('[data-testid="notifications-dropdown"]')).toBeVisible()
    
    // Verify notification items
    await expect(page.locator('[data-testid="notification-item"]')).toBeVisible()
  })

  test('should handle real-time updates', async ({ page }) => {
    // Navigate to inbox
    await page.goto('/dashboard/corretor/inbox')
    
    // Wait for page to load
    await page.waitForSelector('[data-testid="conversation-list"]')
    
    // Simulate real-time update (this would be triggered by WebSocket)
    await page.evaluate(() => {
      // Simulate new message notification
      window.dispatchEvent(new CustomEvent('realtime-update', {
        detail: {
          type: 'new_message',
          conversationId: 'conv-1',
          message: 'Nova mensagem recebida'
        }
      }))
    })
    
    // Verify notification appears
    await expect(page.locator('[data-testid="notification-item"]')).toBeVisible()
  })

  test('should handle agent routing', async ({ page }) => {
    // Navigate to inbox
    await page.goto('/dashboard/corretor/inbox')
    
    // Wait for page to load
    await page.waitForSelector('[data-testid="conversation-list"]')
    
    // Simulate incoming message
    await page.evaluate(() => {
      // Simulate message routing
      window.dispatchEvent(new CustomEvent('message-routing', {
        detail: {
          message: 'Preciso de ajuda com vendas',
          channel: 'WHATSAPP',
          contactId: 'contact-1'
        }
      }))
    })
    
    // Verify message is routed to appropriate agent
    await expect(page.locator('[data-testid="agent-context"]')).toBeVisible()
    
    // Verify routing reason is displayed
    await expect(page.locator('[data-testid="routing-reason"]')).toBeVisible()
  })

  test('should handle escalation', async ({ page }) => {
    // Navigate to inbox
    await page.goto('/dashboard/corretor/inbox')
    
    // Wait for page to load
    await page.waitForSelector('[data-testid="conversation-list"]')
    
    // Simulate escalation trigger
    await page.evaluate(() => {
      // Simulate escalation
      window.dispatchEvent(new CustomEvent('escalation', {
        detail: {
          conversationId: 'conv-1',
          reason: 'Cliente solicitou atendimento humano',
          priority: 'high'
        }
      }))
    })
    
    // Verify escalation notification
    await expect(page.locator('[data-testid="escalation-notification"]')).toBeVisible()
    
    // Verify conversation status changed
    await expect(page.locator('[data-testid="conversation-status"]')).toContainText('Escalada')
  })

  test('should handle agent overload', async ({ page }) => {
    // Navigate to agent dashboard
    await page.goto('/dashboard/corretor/agents')
    
    // Wait for dashboard to load
    await page.waitForSelector('[data-testid="agent-dashboard"]')
    
    // Simulate agent overload
    await page.evaluate(() => {
      // Simulate overload condition
      window.dispatchEvent(new CustomEvent('agent-overload', {
        detail: {
          agentId: 'agent-1',
          currentLoad: 9,
          maxLoad: 10,
          status: 'overloaded'
        }
      }))
    })
    
    // Verify overload warning
    await expect(page.locator('[data-testid="overload-warning"]')).toBeVisible()
    
    // Verify agent status changed
    await expect(page.locator('[data-testid="agent-status"]:first-child')).toContainText('Sobrecarregado')
  })

  test('should handle system errors gracefully', async ({ page }) => {
    // Navigate to inbox
    await page.goto('/dashboard/corretor/inbox')
    
    // Wait for page to load
    await page.waitForSelector('[data-testid="conversation-list"]')
    
    // Simulate system error
    await page.evaluate(() => {
      // Simulate error
      window.dispatchEvent(new CustomEvent('system-error', {
        detail: {
          type: 'database_error',
          message: 'Falha na conexão com o banco de dados',
          severity: 'high'
        }
      }))
    })
    
    // Verify error notification
    await expect(page.locator('[data-testid="error-notification"]')).toBeVisible()
    
    // Verify error message
    await expect(page.locator('[data-testid="error-message"]')).toContainText('Falha na conexão com o banco de dados')
  })

  test('should maintain state across page refreshes', async ({ page }) => {
    // Navigate to inbox
    await page.goto('/dashboard/corretor/inbox')
    
    // Wait for page to load
    await page.waitForSelector('[data-testid="conversation-list"]')
    
    // Apply filters
    await page.click('[data-testid="filters-button"]')
    await page.selectOption('[data-testid="channel-filter"]', 'WHATSAPP')
    await page.click('[data-testid="apply-filters"]')
    
    // Select a conversation
    await page.click('[data-testid="conversation-item"]:first-child')
    
    // Refresh page
    await page.reload()
    
    // Wait for page to load
    await page.waitForSelector('[data-testid="conversation-list"]')
    
    // Verify filters are maintained
    await expect(page.locator('[data-testid="channel-filter"]')).toHaveValue('WHATSAPP')
    
    // Verify conversation is still selected
    await expect(page.locator('[data-testid="chat-interface"]')).toBeVisible()
  })

  test('should handle multiple concurrent conversations', async ({ page }) => {
    // Navigate to inbox
    await page.goto('/dashboard/corretor/inbox')
    
    // Wait for page to load
    await page.waitForSelector('[data-testid="conversation-list"]')
    
    // Select first conversation
    await page.click('[data-testid="conversation-item"]:first-child')
    
    // Verify chat interface is visible
    await expect(page.locator('[data-testid="chat-interface"]')).toBeVisible()
    
    // Select second conversation
    await page.click('[data-testid="conversation-item"]:nth-child(2)')
    
    // Verify chat interface updated
    await expect(page.locator('[data-testid="chat-interface"]')).toBeVisible()
    
    // Verify conversation context changed
    await expect(page.locator('[data-testid="conversation-header"]')).toBeVisible()
  })

  test('should handle agent performance monitoring', async ({ page }) => {
    // Navigate to agent dashboard
    await page.goto('/dashboard/corretor/agents')
    
    // Wait for dashboard to load
    await page.waitForSelector('[data-testid="agent-dashboard"]')
    
    // Click on agent details
    await page.click('[data-testid="agent-details-button"]:first-child')
    
    // Verify detailed view
    await expect(page.locator('[data-testid="agent-details"]')).toBeVisible()
    
    // Verify performance charts
    await expect(page.locator('[data-testid="performance-chart"]')).toBeVisible()
    
    // Verify metrics
    await expect(page.locator('[data-testid="metrics-grid"]')).toBeVisible()
  })
})

