/**
 * Tests for ConversationManager
 */

import { ConversationManager } from '../conversation-manager'
import { ConversationFilters, ConversationUpdate } from '@/types/conversation'

// Mock Supabase
const mockSupabase = {
  from: jest.fn(() => ({
    select: jest.fn(() => ({
      eq: jest.fn(() => ({
        eq: jest.fn(() => ({
          eq: jest.fn(() => ({
            eq: jest.fn(() => ({
              or: jest.fn(() => ({
                order: jest.fn(() => ({
                  range: jest.fn(() => ({
                    data: [],
                    error: null
                  }))
                }))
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
    })),
    insert: jest.fn(() => ({
      select: jest.fn(() => ({
        single: jest.fn(() => ({
          data: null,
          error: null
        }))
      }))
    }))
  }))
}

jest.mock('@/lib/supabase/server', () => ({
  createServiceClient: () => mockSupabase
}))

describe('ConversationManager', () => {
  let conversationManager: ConversationManager

  beforeEach(() => {
    conversationManager = new ConversationManager()
    jest.clearAllMocks()
  })

  describe('getConversationsWithAgentContext', () => {
    it('should fetch conversations with filters', async () => {
      const mockConversations = [
        {
          id: 'conv-1',
          contact_id: 'contact-1',
          agent_id: 'agent-1',
          status: 'ai_handling',
          priority: 'normal',
          tags: ['sales'],
          last_activity: new Date().toISOString(),
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          created_by: 'user-1',
          updated_by: 'user-1',
          contacts: {
            id: 'contact-1',
            name: 'John Doe',
            phone: '+1234567890',
            email: 'john@example.com',
            avatar_url: null,
            organization_id: 'org-1'
          },
          ai_agents: {
            id: 'agent-1',
            name: 'Sales Agent',
            avatar_url: null,
            role: 'Sales'
          }
        }
      ]

      mockSupabase.from.mockReturnValue({
        select: jest.fn(() => ({
          eq: jest.fn(() => ({
            eq: jest.fn(() => ({
              eq: jest.fn(() => ({
                eq: jest.fn(() => ({
                  or: jest.fn(() => ({
                    order: jest.fn(() => ({
                      range: jest.fn(() => ({
                        data: mockConversations,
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

      const filters: ConversationFilters = {
        organization_id: 'org-1',
        status: 'ai_handling',
        limit: 10,
        offset: 0
      }

      const result = await conversationManager.getConversationsWithAgentContext(filters)

      expect(result).toBeDefined()
      expect(mockSupabase.from).toHaveBeenCalledWith('conversations')
    })

    it('should handle errors gracefully', async () => {
      mockSupabase.from.mockReturnValue({
        select: jest.fn(() => ({
          eq: jest.fn(() => ({
            eq: jest.fn(() => ({
              eq: jest.fn(() => ({
                eq: jest.fn(() => ({
                  or: jest.fn(() => ({
                    order: jest.fn(() => ({
                      range: jest.fn(() => ({
                        data: null,
                        error: new Error('Database error')
                      }))
                    }))
                  }))
                }))
              }))
            }))
          }))
        }))
      })

      await expect(
        conversationManager.getConversationsWithAgentContext({})
      ).rejects.toThrow('Failed to fetch conversations')
    })
  })

  describe('updateConversationStatus', () => {
    it('should update conversation status', async () => {
      mockSupabase.from.mockReturnValue({
        update: jest.fn(() => ({
          eq: jest.fn(() => ({
            data: null,
            error: null
          }))
        }))
      })

      await conversationManager.updateConversationStatus(
        'conv-1',
        'human_handling',
        'user-1'
      )

      expect(mockSupabase.from).toHaveBeenCalledWith('conversations')
    })

    it('should handle update errors', async () => {
      mockSupabase.from.mockReturnValue({
        update: jest.fn(() => ({
          eq: jest.fn(() => ({
            data: null,
            error: new Error('Update failed')
          }))
        }))
      })

      await expect(
        conversationManager.updateConversationStatus(
          'conv-1',
          'human_handling',
          'user-1'
        )
      ).rejects.toThrow('Failed to update conversation status')
    })
  })

  describe('markAsAITransferred', () => {
    it('should mark conversation as AI transferred', async () => {
      mockSupabase.from.mockReturnValue({
        update: jest.fn(() => ({
          eq: jest.fn(() => ({
            data: null,
            error: null
          }))
        }))
      })

      await conversationManager.markAsAITransferred(
        'conv-1',
        'agent-1',
        'user-1'
      )

      expect(mockSupabase.from).toHaveBeenCalledWith('conversations')
    })
  })

  describe('updateConversation', () => {
    it('should update conversation with provided data', async () => {
      const mockUpdatedConversation = {
        id: 'conv-1',
        contact_id: 'contact-1',
        status: 'human_handling',
        priority: 'high',
        tags: ['urgent'],
        updated_at: new Date().toISOString(),
        updated_by: 'user-1'
      }

      mockSupabase.from.mockReturnValue({
        update: jest.fn(() => ({
          eq: jest.fn(() => ({
            select: jest.fn(() => ({
              single: jest.fn(() => ({
                data: mockUpdatedConversation,
                error: null
              }))
            }))
          }))
        }))
      })

      const updates: ConversationUpdate = {
        status: 'human_handling',
        priority: 'high',
        tags: ['urgent']
      }

      const result = await conversationManager.updateConversation(
        'conv-1',
        updates,
        'user-1'
      )

      expect(result).toEqual(mockUpdatedConversation)
    })
  })

  describe('getConversationById', () => {
    it('should get conversation by ID', async () => {
      const mockConversation = {
        id: 'conv-1',
        contact_id: 'contact-1',
        agent_id: 'agent-1',
        status: 'ai_handling',
        priority: 'normal',
        tags: [],
        last_activity: new Date().toISOString(),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        created_by: 'user-1',
        updated_by: 'user-1',
        contacts: {
          id: 'contact-1',
          name: 'John Doe',
          phone: '+1234567890',
          email: 'john@example.com',
          avatar_url: null,
          organization_id: 'org-1'
        },
        ai_agents: {
          id: 'agent-1',
          name: 'Sales Agent',
          avatar_url: null,
          role: 'Sales'
        }
      }

      mockSupabase.from.mockReturnValue({
        select: jest.fn(() => ({
          eq: jest.fn(() => ({
            single: jest.fn(() => ({
              data: mockConversation,
              error: null
            }))
          }))
        }))
      })

      const result = await conversationManager.getConversationById('conv-1')

      expect(result).toBeDefined()
      expect(result?.id).toBe('conv-1')
    })

    it('should return null for non-existent conversation', async () => {
      mockSupabase.from.mockReturnValue({
        select: jest.fn(() => ({
          eq: jest.fn(() => ({
            single: jest.fn(() => ({
              data: null,
              error: { code: 'PGRST116' } // Not found
            }))
          }))
        }))
      })

      const result = await conversationManager.getConversationById('non-existent')

      expect(result).toBeNull()
    })
  })

  describe('createConversation', () => {
    it('should create new conversation', async () => {
      const mockNewConversation = {
        id: 'conv-new',
        contact_id: 'contact-1',
        agent_id: 'agent-1',
        status: 'ai_handling',
        priority: 'normal',
        tags: [],
        last_activity: new Date().toISOString(),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        created_by: 'user-1',
        updated_by: 'user-1'
      }

      mockSupabase.from.mockReturnValue({
        insert: jest.fn(() => ({
          select: jest.fn(() => ({
            single: jest.fn(() => ({
              data: mockNewConversation,
              error: null
            }))
          }))
        }))
      })

      const result = await conversationManager.createConversation(
        'contact-1',
        'agent-1',
        'user-1',
        'normal'
      )

      expect(result).toEqual(mockNewConversation)
    })
  })

  describe('getConversationStats', () => {
    it('should get conversation statistics', async () => {
      const mockStats = {
        total: 100,
        ai_handling: 60,
        human_handling: 30,
        escalated: 8,
        closed: 2,
        by_priority: {
          low: 20,
          normal: 60,
          high: 15,
          urgent: 5
        },
        by_agent: [
          { agent_id: 'agent-1', agent_name: 'Sales Agent', count: 40 },
          { agent_id: 'agent-2', agent_name: 'Support Agent', count: 20 }
        ]
      }

      // Mock multiple database calls
      mockSupabase.from
        .mockReturnValueOnce({
          select: jest.fn(() => ({
            eq: jest.fn(() => ({
              data: null,
              error: null
            }))
          }))
        })
        .mockReturnValueOnce({
          select: jest.fn(() => ({
            eq: jest.fn(() => ({
              data: [
                { status: 'ai_handling' },
                { status: 'human_handling' },
                { status: 'escalated' }
              ],
              error: null
            }))
          }))
        })
        .mockReturnValueOnce({
          select: jest.fn(() => ({
            eq: jest.fn(() => ({
              data: [
                { priority: 'normal' },
                { priority: 'high' }
              ],
              error: null
            }))
          }))
        })
        .mockReturnValueOnce({
          select: jest.fn(() => ({
            eq: jest.fn(() => ({
              not: jest.fn(() => ({
                data: [
                  { agent_id: 'agent-1', ai_agents: { name: 'Sales Agent' } },
                  { agent_id: 'agent-2', ai_agents: { name: 'Support Agent' } }
                ],
                error: null
              }))
            }))
          }))
        })

      const result = await conversationManager.getConversationStats('org-1')

      expect(result).toBeDefined()
      expect(result.total).toBe(0) // Mock returns 0 for total count
    })
  })
})

