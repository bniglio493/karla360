/**
 * Performance and Load Tests for AI Agents Inbox Integration
 * Tests system performance under various load conditions
 */

import { test, expect } from '@playwright/test'

test.describe('Performance and Load Tests', () => {
  test('should handle 100 concurrent conversations', async ({ page }) => {
    // Navigate to inbox
    await page.goto('/dashboard/corretor/inbox')
    
    // Wait for page to load
    await page.waitForSelector('[data-testid="conversation-list"]')
    
    // Simulate 100 concurrent conversations
    await page.evaluate(() => {
      // Create 100 mock conversations
      const conversations = Array.from({ length: 100 }, (_, i) => ({
        id: `conv-${i}`,
        contact_id: `contact-${i}`,
        agent_id: `agent-${i % 5}`, // 5 agents handling 100 conversations
        status: 'ai_handling',
        priority: 'normal',
        last_activity: new Date().toISOString(),
        contact: {
          id: `contact-${i}`,
          name: `Cliente ${i}`,
          phone: `+551199999${i.toString().padStart(4, '0')}`,
          email: `cliente${i}@example.com`
        },
        agent: {
          id: `agent-${i % 5}`,
          name: `Agente ${i % 5 + 1}`
        },
        last_message: {
          content: `Mensagem ${i}`,
          created_at: new Date().toISOString()
        },
        unread_count: Math.floor(Math.random() * 5),
        channel: 'WHATSAPP'
      }))
      
      // Dispatch event to simulate real-time update
      window.dispatchEvent(new CustomEvent('conversations-loaded', {
        detail: { conversations }
      }))
    })
    
    // Wait for conversations to load
    await page.waitForTimeout(1000)
    
    // Verify all conversations are displayed
    const conversationItems = page.locator('[data-testid="conversation-item"]')
    await expect(conversationItems).toHaveCount(100)
    
    // Verify performance metrics
    const performanceMetrics = await page.evaluate(() => {
      return {
        renderTime: performance.now(),
        memoryUsage: (performance as any).memory?.usedJSHeapSize || 0,
        conversationCount: document.querySelectorAll('[data-testid="conversation-item"]').length
      }
    })
    
    // Verify render time is acceptable (< 2 seconds)
    expect(performanceMetrics.renderTime).toBeLessThan(2000)
    
    // Verify memory usage is reasonable (< 100MB)
    expect(performanceMetrics.memoryUsage).toBeLessThan(100 * 1024 * 1024)
  })

  test('should handle rapid message updates', async ({ page }) => {
    // Navigate to inbox
    await page.goto('/dashboard/corretor/inbox')
    
    // Wait for page to load
    await page.waitForSelector('[data-testid="conversation-list"]')
    
    // Select a conversation
    await page.click('[data-testid="conversation-item"]:first-child')
    
    // Wait for chat interface
    await page.waitForSelector('[data-testid="chat-interface"]')
    
    // Simulate rapid message updates
    const startTime = Date.now()
    
    for (let i = 0; i < 50; i++) {
      await page.evaluate((messageIndex) => {
        // Simulate new message
        window.dispatchEvent(new CustomEvent('new-message', {
          detail: {
            conversationId: 'conv-1',
            message: {
              id: `msg-${messageIndex}`,
              content: `Mensagem rápida ${messageIndex}`,
              created_at: new Date().toISOString(),
              direction: 'INBOUND'
            }
          }
        }))
      }, i)
      
      // Small delay to simulate real-time updates
      await page.waitForTimeout(10)
    }
    
    const endTime = Date.now()
    const totalTime = endTime - startTime
    
    // Verify all messages were processed quickly (< 1 second)
    expect(totalTime).toBeLessThan(1000)
    
    // Verify messages are displayed
    const messageBubbles = page.locator('[data-testid="message-bubble"]')
    await expect(messageBubbles).toHaveCount(50)
  })

  test('should handle agent status changes efficiently', async ({ page }) => {
    // Navigate to agent dashboard
    await page.goto('/dashboard/corretor/agents')
    
    // Wait for dashboard to load
    await page.waitForSelector('[data-testid="agent-dashboard"]')
    
    // Simulate rapid agent status changes
    const startTime = Date.now()
    
    for (let i = 0; i < 20; i++) {
      await page.evaluate((agentIndex) => {
        // Simulate agent status change
        window.dispatchEvent(new CustomEvent('agent-status-change', {
          detail: {
            agentId: `agent-${agentIndex % 5}`,
            status: agentIndex % 2 === 0 ? 'idle' : 'busy',
            timestamp: new Date().toISOString()
          }
        }))
      }, i)
      
      // Small delay
      await page.waitForTimeout(5)
    }
    
    const endTime = Date.now()
    const totalTime = endTime - startTime
    
    // Verify status changes were processed quickly (< 500ms)
    expect(totalTime).toBeLessThan(500)
    
    // Verify agent statuses are updated
    const agentStatuses = page.locator('[data-testid="agent-status"]')
    await expect(agentStatuses).toHaveCount(5)
  })

  test('should handle filter operations efficiently', async ({ page }) => {
    // Navigate to inbox
    await page.goto('/dashboard/corretor/inbox')
    
    // Wait for page to load
    await page.waitForSelector('[data-testid="conversation-list"]')
    
    // Simulate rapid filter changes
    const startTime = Date.now()
    
    const filters = [
      { channel: 'WHATSAPP', status: 'ai_handling' },
      { channel: 'INSTAGRAM', status: 'human_handling' },
      { channel: 'EMAIL', status: 'escalated' },
      { channel: 'all', status: 'all' }
    ]
    
    for (const filter of filters) {
      await page.evaluate((filterData) => {
        // Simulate filter change
        window.dispatchEvent(new CustomEvent('filter-change', {
          detail: filterData
        }))
      }, filter)
      
      // Wait for filter to apply
      await page.waitForTimeout(100)
    }
    
    const endTime = Date.now()
    const totalTime = endTime - startTime
    
    // Verify filter operations were processed quickly (< 1 second)
    expect(totalTime).toBeLessThan(1000)
    
    // Verify final filter state
    await expect(page.locator('[data-testid="conversation-list"]')).toBeVisible()
  })

  test('should handle search operations efficiently', async ({ page }) => {
    // Navigate to inbox
    await page.goto('/dashboard/corretor/inbox')
    
    // Wait for page to load
    await page.waitForSelector('[data-testid="conversation-list"]')
    
    // Simulate rapid search operations
    const startTime = Date.now()
    
    const searchTerms = ['João', 'Maria', 'Pedro', 'Ana', 'Carlos']
    
    for (const term of searchTerms) {
      await page.fill('[data-testid="search-input"]', term)
      
      // Wait for search to complete
      await page.waitForTimeout(50)
    }
    
    const endTime = Date.now()
    const totalTime = endTime - startTime
    
    // Verify search operations were processed quickly (< 500ms)
    expect(totalTime).toBeLessThan(500)
    
    // Verify search input has last term
    await expect(page.locator('[data-testid="search-input"]')).toHaveValue('Carlos')
  })

  test('should handle real-time updates efficiently', async ({ page }) => {
    // Navigate to inbox
    await page.goto('/dashboard/corretor/inbox')
    
    // Wait for page to load
    await page.waitForSelector('[data-testid="conversation-list"]')
    
    // Simulate high-frequency real-time updates
    const startTime = Date.now()
    
    for (let i = 0; i < 100; i++) {
      await page.evaluate((updateIndex) => {
        // Simulate various real-time updates
        const updateTypes = ['new_message', 'status_change', 'agent_update', 'notification']
        const updateType = updateTypes[updateIndex % updateTypes.length]
        
        window.dispatchEvent(new CustomEvent(updateType, {
          detail: {
            id: `update-${updateIndex}`,
            timestamp: new Date().toISOString(),
            data: { index: updateIndex }
          }
        }))
      }, i)
      
      // Very small delay to simulate high frequency
      await page.waitForTimeout(1)
    }
    
    const endTime = Date.now()
    const totalTime = endTime - startTime
    
    // Verify updates were processed quickly (< 2 seconds)
    expect(totalTime).toBeLessThan(2000)
    
    // Verify system is still responsive
    await expect(page.locator('[data-testid="conversation-list"]')).toBeVisible()
  })

  test('should handle memory usage efficiently', async ({ page }) => {
    // Navigate to inbox
    await page.goto('/dashboard/corretor/inbox')
    
    // Wait for page to load
    await page.waitForSelector('[data-testid="conversation-list"]')
    
    // Get initial memory usage
    const initialMemory = await page.evaluate(() => {
      return (performance as any).memory?.usedJSHeapSize || 0
    })
    
    // Simulate heavy operations
    await page.evaluate(() => {
      // Create large data structures
      const largeData = Array.from({ length: 1000 }, (_, i) => ({
        id: `item-${i}`,
        data: new Array(100).fill(`data-${i}`)
      }))
      
      // Store in global scope to simulate memory usage
      (window as any).largeData = largeData
    })
    
    // Get memory usage after heavy operations
    const afterMemory = await page.evaluate(() => {
      return (performance as any).memory?.usedJSHeapSize || 0
    })
    
    // Calculate memory increase
    const memoryIncrease = afterMemory - initialMemory
    
    // Verify memory increase is reasonable (< 50MB)
    expect(memoryIncrease).toBeLessThan(50 * 1024 * 1024)
    
    // Clean up
    await page.evaluate(() => {
      delete (window as any).largeData
    })
  })

  test('should handle concurrent user interactions', async ({ page }) => {
    // Navigate to inbox
    await page.goto('/dashboard/corretor/inbox')
    
    // Wait for page to load
    await page.waitForSelector('[data-testid="conversation-list"]')
    
    // Simulate concurrent user interactions
    const startTime = Date.now()
    
    // Start multiple concurrent operations
    const operations = [
      // Filter conversations
      page.click('[data-testid="filters-button"]'),
      // Search conversations
      page.fill('[data-testid="search-input"]', 'test'),
      // Select conversation
      page.click('[data-testid="conversation-item"]:first-child'),
      // Toggle star
      page.click('[data-testid="star-button"]:first-child'),
      // Toggle archive
      page.click('[data-testid="archive-button"]:first-child')
    ]
    
    // Execute all operations concurrently
    await Promise.all(operations)
    
    const endTime = Date.now()
    const totalTime = endTime - startTime
    
    // Verify operations completed quickly (< 1 second)
    expect(totalTime).toBeLessThan(1000)
    
    // Verify all operations were successful
    await expect(page.locator('[data-testid="conversation-list"]')).toBeVisible()
  })

  test('should handle large message history efficiently', async ({ page }) => {
    // Navigate to inbox
    await page.goto('/dashboard/corretor/inbox')
    
    // Wait for page to load
    await page.waitForSelector('[data-testid="conversation-list"]')
    
    // Select a conversation
    await page.click('[data-testid="conversation-item"]:first-child')
    
    // Wait for chat interface
    await page.waitForSelector('[data-testid="chat-interface"]')
    
    // Simulate large message history
    await page.evaluate(() => {
      // Create 1000 messages
      const messages = Array.from({ length: 1000 }, (_, i) => ({
        id: `msg-${i}`,
        content: `Mensagem ${i}`,
        created_at: new Date(Date.now() - (1000 - i) * 60000).toISOString(), // 1 minute apart
        direction: i % 2 === 0 ? 'INBOUND' : 'OUTBOUND',
        status: 'delivered'
      }))
      
      // Dispatch event to simulate message history load
      window.dispatchEvent(new CustomEvent('message-history-loaded', {
        detail: { messages }
      }))
    })
    
    // Wait for messages to load
    await page.waitForTimeout(1000)
    
    // Verify messages are displayed
    const messageBubbles = page.locator('[data-testid="message-bubble"]')
    await expect(messageBubbles).toHaveCount(1000)
    
    // Verify scroll performance
    await page.evaluate(() => {
      const chatContainer = document.querySelector('[data-testid="chat-container"]')
      if (chatContainer) {
        chatContainer.scrollTop = chatContainer.scrollHeight
      }
    })
    
    // Verify scroll completed quickly
    await page.waitForTimeout(100)
    
    // Verify system is still responsive
    await expect(page.locator('[data-testid="message-input"]')).toBeVisible()
  })

  test('should handle agent dashboard performance', async ({ page }) => {
    // Navigate to agent dashboard
    await page.goto('/dashboard/corretor/agents')
    
    // Wait for dashboard to load
    await page.waitForSelector('[data-testid="agent-dashboard"]')
    
    // Simulate heavy dashboard operations
    const startTime = Date.now()
    
    // Load performance data
    await page.evaluate(() => {
      // Simulate performance data load
      window.dispatchEvent(new CustomEvent('performance-data-loaded', {
        detail: {
          agents: Array.from({ length: 20 }, (_, i) => ({
            id: `agent-${i}`,
            name: `Agente ${i + 1}`,
            status: 'idle',
            performance: {
              messages_processed: Math.floor(Math.random() * 1000),
              average_response_time: Math.floor(Math.random() * 5000),
              success_rate: Math.random()
            }
          }))
        }
      }))
    })
    
    // Wait for data to load
    await page.waitForTimeout(500)
    
    const endTime = Date.now()
    const totalTime = endTime - startTime
    
    // Verify dashboard loaded quickly (< 1 second)
    expect(totalTime).toBeLessThan(1000)
    
    // Verify all agents are displayed
    const agentCards = page.locator('[data-testid="agent-card"]')
    await expect(agentCards).toHaveCount(20)
    
    // Verify performance metrics are visible
    await expect(page.locator('[data-testid="performance-metrics"]')).toBeVisible()
  })
})

