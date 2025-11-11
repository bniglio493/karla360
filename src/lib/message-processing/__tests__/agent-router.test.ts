/**
 * Tests for AgentRouter
 */

import { AgentRouter } from '../agent-router'
import { ProcessedMessage } from '@/types/message-processing'
import { AIAgent } from '@/types/ai-agent'

// Mock Supabase
const mockSupabase = {
  from: jest.fn(() => ({
    select: jest.fn(() => ({
      eq: jest.fn(() => ({
        eq: jest.fn(() => ({
          eq: jest.fn(() => ({
            eq: jest.fn(() => ({
              order: jest.fn(() => ({
                limit: jest.fn(() => ({
                  single: jest.fn(() => ({
                    data: null,
                    error: null
                  }))
                }))
              }))
            }))
          }))
        }))
      }))
    }))
  }))
}

jest.mock('@/lib/supabase/server', () => ({
  createServiceClient: () => mockSupabase
}))

describe('AgentRouter', () => {
  let agentRouter: AgentRouter

  beforeEach(() => {
    agentRouter = new AgentRouter()
    jest.clearAllMocks()
  })

  describe('findActiveAgent', () => {
    it('should return null when no agents are available', async () => {
      mockSupabase.from.mockReturnValue({
        select: jest.fn(() => ({
          eq: jest.fn(() => ({
            eq: jest.fn(() => ({
              eq: jest.fn(() => ({
                eq: jest.fn(() => ({
                  order: jest.fn(() => ({
                    limit: jest.fn(() => ({
                      single: jest.fn(() => ({
                        data: null,
                        error: null
                      }))
                    }))
                  }))
                }))
              }))
            }))
          }))
        }))
      })

      const result = await agentRouter.findActiveAgent('WHATSAPP', 'org-1')
      expect(result).toBeNull()
    })

    it('should return agent when available', async () => {
      const mockAgent = {
        id: 'agent-1',
        name: 'Test Agent',
        avatar_url: 'avatar.jpg',
        role: 'Sales Agent',
        is_active: true,
        organization_id: 'org-1'
      }

      mockSupabase.from.mockReturnValue({
        select: jest.fn(() => ({
          eq: jest.fn(() => ({
            eq: jest.fn(() => ({
              eq: jest.fn(() => ({
                eq: jest.fn(() => ({
                  order: jest.fn(() => ({
                    limit: jest.fn(() => ({
                      single: jest.fn(() => ({
                        data: [{
                          agent_id: 'agent-1',
                          channel_type: 'WHATSAPP',
                          is_active: true,
                          is_processing: false,
                          last_activity: new Date().toISOString(),
                          processing_stats: {},
                          ai_agents: mockAgent
                        }],
                        error: null
                      }))
                    }))
                  }))
                }))
              }))
            }))
          }))
        }))
      })

      const result = await agentRouter.findActiveAgent('WHATSAPP', 'org-1')
      expect(result).toEqual(mockAgent)
    })
  })

  describe('shouldEscalateToHuman', () => {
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

      const result = await agentRouter.shouldEscalateToHuman(message, agent)
      expect(result).toBe(true)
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

      const result = await agentRouter.shouldEscalateToHuman(message, agent)
      expect(result).toBe(true)
    })

    it('should not escalate for normal messages', async () => {
      const message: ProcessedMessage = {
        id: 'msg-3',
        content: 'Olá, gostaria de informações',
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

      const result = await agentRouter.shouldEscalateToHuman(message, agent)
      expect(result).toBe(false)
    })
  })

  describe('processAgentResponse', () => {
    it('should process agent response correctly', async () => {
      const response = {
        content: 'Obrigado pelo seu interesse!',
        confidence: 0.9,
        should_escalate: false,
        processing_time_ms: 1500
      }

      const result = await agentRouter.processAgentResponse(response)

      expect(result).toBeDefined()
      expect(result.content).toBe(response.content)
      expect(result.ai_insights?.confidence).toBe(response.confidence)
      expect(result.ai_insights?.should_escalate).toBe(response.should_escalate)
      expect(result.ai_insights?.processing_time_ms).toBe(response.processing_time_ms)
    })
  })

  describe('getRoutingDecision', () => {
    it('should return routing decision with agent when available', async () => {
      const message: ProcessedMessage = {
        id: 'msg-1',
        content: 'Test message',
        channel: 'WHATSAPP',
        contact_id: 'contact-1',
        created_at: new Date().toISOString()
      }

      // Mock findActiveAgent to return an agent
      jest.spyOn(agentRouter, 'findActiveAgent').mockResolvedValue({
        id: 'agent-1',
        name: 'Test Agent',
        organization_id: 'org-1',
        user_id: 'user-1',
        is_active: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        created_by: 'user-1',
        updated_by: 'user-1'
      })

      // Mock shouldEscalateToHuman to return false
      jest.spyOn(agentRouter, 'shouldEscalateToHuman').mockResolvedValue(false)

      const result = await agentRouter.getRoutingDecision(message, 'org-1')

      expect(result.agent_id).toBe('agent-1')
      expect(result.confidence).toBeGreaterThan(0)
    })

    it('should return routing decision without agent when escalation needed', async () => {
      const message: ProcessedMessage = {
        id: 'msg-2',
        content: 'Preciso falar com um atendente',
        channel: 'WHATSAPP',
        contact_id: 'contact-1',
        created_at: new Date().toISOString()
      }

      // Mock findActiveAgent to return an agent
      jest.spyOn(agentRouter, 'findActiveAgent').mockResolvedValue({
        id: 'agent-1',
        name: 'Test Agent',
        organization_id: 'org-1',
        user_id: 'user-1',
        is_active: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        created_by: 'user-1',
        updated_by: 'user-1'
      })

      // Mock shouldEscalateToHuman to return true
      jest.spyOn(agentRouter, 'shouldEscalateToHuman').mockResolvedValue(true)

      const result = await agentRouter.getRoutingDecision(message, 'org-1')

      expect(result.agent_id).toBeNull()
      expect(result.reason).toContain('human intervention')
    })
  })
})

