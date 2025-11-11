/**
 * Tests for EscalationEngine
 */

import { EscalationEngine } from '../escalation-engine'
import { ProcessedMessage } from '@/types/message-processing'
import { AIAgent } from '@/types/ai-agent'

// Mock Supabase
const mockSupabase = {
  from: jest.fn(() => ({
    select: jest.fn(() => ({
      eq: jest.fn(() => ({
        not: jest.fn(() => ({
          gte: jest.fn(() => ({
            order: jest.fn(() => ({
              limit: jest.fn(() => ({
                data: [],
                error: null
              }))
            }))
          }))
        }))
      }))
    })),
    update: jest.fn(() => ({
      eq: jest.fn(() => ({
        data: null,
        error: null
      }))
    }))
  }))
}

jest.mock('@/lib/supabase/server', () => ({
  createServiceClient: () => mockSupabase
}))

describe('EscalationEngine', () => {
  let escalationEngine: EscalationEngine

  beforeEach(() => {
    escalationEngine = new EscalationEngine()
    jest.clearAllMocks()
  })

  describe('checkEscalationTriggers', () => {
    it('should escalate when AI insights indicate escalation', async () => {
      const message: ProcessedMessage = {
        id: 'msg-1',
        content: 'Test message',
        channel: 'WHATSAPP',
        contact_id: 'contact-1',
        ai_insights: {
          confidence: 0.8,
          intent: 'general_inquiry',
          should_escalate: true
        },
        created_at: new Date().toISOString()
      }

      const agent: AIAgent = {
        id: 'agent-1',
        name: 'Test Agent',
        organization_id: 'org-1',
        user_id: 'user-1',
        is_active: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        created_by: 'user-1',
        updated_by: 'user-1'
      }

      const result = await escalationEngine.checkEscalationTriggers(message, agent)

      expect(result.should_escalate).toBe(true)
      expect(result.reason).toBe('AI detected escalation need')
      expect(result.priority).toBe('high')
    })

    it('should escalate when escalation keywords are present', async () => {
      const message: ProcessedMessage = {
        id: 'msg-2',
        content: 'Preciso falar com um atendente',
        channel: 'WHATSAPP',
        contact_id: 'contact-1',
        created_at: new Date().toISOString()
      }

      const agent: AIAgent = {
        id: 'agent-1',
        name: 'Test Agent',
        organization_id: 'org-1',
        user_id: 'user-1',
        is_active: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        created_by: 'user-1',
        updated_by: 'user-1'
      }

      const result = await escalationEngine.checkEscalationTriggers(message, agent)

      expect(result.should_escalate).toBe(true)
      expect(result.reason).toContain('Escalation keyword detected')
    })

    it('should escalate for negative sentiment', async () => {
      const message: ProcessedMessage = {
        id: 'msg-3',
        content: 'Péssimo atendimento',
        channel: 'WHATSAPP',
        contact_id: 'contact-1',
        ai_insights: {
          confidence: 0.8,
          intent: 'complaint',
          sentiment: 'negative',
          should_escalate: false
        },
        created_at: new Date().toISOString()
      }

      const agent: AIAgent = {
        id: 'agent-1',
        name: 'Test Agent',
        organization_id: 'org-1',
        user_id: 'user-1',
        is_active: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        created_by: 'user-1',
        updated_by: 'user-1'
      }

      const result = await escalationEngine.checkEscalationTriggers(message, agent)

      expect(result.should_escalate).toBe(true)
      expect(result.reason).toBe('Negative sentiment detected')
      expect(result.priority).toBe('high')
    })

    it('should not escalate for normal messages', async () => {
      const message: ProcessedMessage = {
        id: 'msg-4',
        content: 'Olá, gostaria de informações',
        channel: 'WHATSAPP',
        contact_id: 'contact-1',
        ai_insights: {
          confidence: 0.8,
          intent: 'information_request',
          sentiment: 'neutral',
          should_escalate: false
        },
        created_at: new Date().toISOString()
      }

      const agent: AIAgent = {
        id: 'agent-1',
        name: 'Test Agent',
        organization_id: 'org-1',
        user_id: 'user-1',
        is_active: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        created_by: 'user-1',
        updated_by: 'user-1'
      }

      const result = await escalationEngine.checkEscalationTriggers(message, agent)

      expect(result.should_escalate).toBe(false)
      expect(result.reason).toBe('No escalation triggers detected')
    })
  })

  describe('escalateToHuman', () => {
    it('should escalate conversation to human', async () => {
      const conversationId = 'conv-1'
      const reason = 'Test escalation'
      const priority = 'high'

      // Mock the database calls
      mockSupabase.from.mockReturnValue({
        update: jest.fn(() => ({
          eq: jest.fn(() => ({
            data: null,
            error: null
          }))
        }))
      })

      await escalationEngine.escalateToHuman(conversationId, reason, priority)

      // Verify that update was called
      expect(mockSupabase.from).toHaveBeenCalledWith('conversations')
      expect(mockSupabase.from).toHaveBeenCalledWith('messages')
    })

    it('should handle escalation errors gracefully', async () => {
      const conversationId = 'conv-1'
      const reason = 'Test escalation'
      const priority = 'high'

      // Mock database error
      mockSupabase.from.mockReturnValue({
        update: jest.fn(() => ({
          eq: jest.fn(() => ({
            data: null,
            error: new Error('Database error')
          }))
        }))
      })

      await expect(
        escalationEngine.escalateToHuman(conversationId, reason, priority)
      ).rejects.toThrow('Failed to escalate conversation')
    })
  })

  describe('getEscalationStats', () => {
    it('should return escalation statistics', async () => {
      const mockEscalations = [
        { escalation_reason: 'Keyword detected', created_at: new Date().toISOString() },
        { escalation_reason: 'Negative sentiment', created_at: new Date().toISOString() },
        { escalation_reason: 'Keyword detected', created_at: new Date().toISOString() }
      ]

      mockSupabase.from.mockReturnValue({
        select: jest.fn(() => ({
          not: jest.fn(() => ({
            gte: jest.fn(() => ({
              eq: jest.fn(() => ({
                data: mockEscalations,
                error: null
              }))
            }))
          }))
        }))
      })

      const stats = await escalationEngine.getEscalationStats('org-1', '24h')

      expect(stats.total_escalations).toBe(3)
      expect(stats.top_reasons).toHaveLength(2) // Two unique reasons
      expect(stats.top_reasons[0].reason).toBe('Keyword detected')
      expect(stats.top_reasons[0].count).toBe(2)
    })

    it('should handle empty escalation data', async () => {
      mockSupabase.from.mockReturnValue({
        select: jest.fn(() => ({
          not: jest.fn(() => ({
            gte: jest.fn(() => ({
              eq: jest.fn(() => ({
                data: [],
                error: null
              }))
            }))
          }))
        }))
      })

      const stats = await escalationEngine.getEscalationStats('org-1', '24h')

      expect(stats.total_escalations).toBe(0)
      expect(stats.escalation_rate).toBe(0)
      expect(stats.top_reasons).toHaveLength(0)
    })
  })
})

