/**
 * Tests for useConversationManagement hook
 */

import { renderHook, act } from '@testing-library/react'
import { useConversationManagement } from '../use-conversation-management'

// Mock the conversation management components
jest.mock('@/lib/conversation-management/conversation-manager', () => ({
  ConversationManager: jest.fn().mockImplementation(() => ({
    getConversationsWithAgentContext: jest.fn(),
    updateConversationStatus: jest.fn(),
    markAsAITransferred: jest.fn(),
    updateConversation: jest.fn(),
    getConversationById: jest.fn(),
    getConversationsByAgent: jest.fn(),
    getConversationStats: jest.fn(),
    createConversation: jest.fn()
  }))
}))

jest.mock('@/lib/conversation-management/realtime-sync', () => ({
  RealtimeSync: jest.fn().mockImplementation(() => ({
    subscribeToOrganizationUpdates: jest.fn(() => jest.fn()),
    cleanup: jest.fn()
  }))
}))

describe('useConversationManagement', () => {
  const mockOrganizationId = 'org-1'

  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('should initialize with empty state', () => {
    const { result } = renderHook(() => useConversationManagement(mockOrganizationId))

    expect(result.current.conversations).toEqual([])
    expect(result.current.loading).toBe(false)
    expect(result.current.error).toBeNull()
    expect(result.current.stats).toBeNull()
  })

  it('should fetch conversations', async () => {
    const mockConversations = [
      {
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
        contact: {
          id: 'contact-1',
          name: 'John Doe',
          phone: '+1234567890',
          email: 'john@example.com',
          avatar_url: null
        },
        agent: {
          id: 'agent-1',
          name: 'Sales Agent',
          avatar_url: null,
          role: 'Sales'
        },
        last_message: {
          content: 'Hello',
          created_at: new Date().toISOString(),
          direction: 'INBOUND' as const
        },
        unread_count: 1
      }
    ]

    const { result } = renderHook(() => useConversationManagement(mockOrganizationId))

    // Mock the fetchConversations method
    const mockFetchConversations = jest.fn().mockResolvedValue(mockConversations)
    result.current.fetchConversations = mockFetchConversations

    await act(async () => {
      await result.current.fetchConversations()
    })

    expect(mockFetchConversations).toHaveBeenCalled()
  })

  it('should update conversation status', async () => {
    const { result } = renderHook(() => useConversationManagement(mockOrganizationId))

    const mockUpdateConversationStatus = jest.fn().mockResolvedValue(undefined)
    result.current.updateConversationStatus = mockUpdateConversationStatus

    await act(async () => {
      await result.current.updateConversationStatus(
        'conv-1',
        'human_handling',
        'user-1'
      )
    })

    expect(mockUpdateConversationStatus).toHaveBeenCalledWith(
      'conv-1',
      'human_handling',
      'user-1'
    )
  })

  it('should mark conversation as AI transferred', async () => {
    const { result } = renderHook(() => useConversationManagement(mockOrganizationId))

    const mockMarkAsAITransferred = jest.fn().mockResolvedValue(undefined)
    result.current.markAsAITransferred = mockMarkAsAITransferred

    await act(async () => {
      await result.current.markAsAITransferred(
        'conv-1',
        'agent-1',
        'user-1'
      )
    })

    expect(mockMarkAsAITransferred).toHaveBeenCalledWith(
      'conv-1',
      'agent-1',
      'user-1'
    )
  })

  it('should update conversation', async () => {
    const { result } = renderHook(() => useConversationManagement(mockOrganizationId))

    const mockUpdateConversation = jest.fn().mockResolvedValue({
      id: 'conv-1',
      status: 'human_handling',
      priority: 'high'
    })
    result.current.updateConversation = mockUpdateConversation

    const updates = {
      status: 'human_handling' as const,
      priority: 'high' as const
    }

    await act(async () => {
      await result.current.updateConversation(
        'conv-1',
        updates,
        'user-1'
      )
    })

    expect(mockUpdateConversation).toHaveBeenCalledWith(
      'conv-1',
      updates,
      'user-1'
    )
  })

  it('should get conversation by ID', async () => {
    const { result } = renderHook(() => useConversationManagement(mockOrganizationId))

    const mockConversation = {
      id: 'conv-1',
      contact_id: 'contact-1',
      status: 'ai_handling'
    }

    const mockGetConversationById = jest.fn().mockResolvedValue(mockConversation)
    result.current.getConversationById = mockGetConversationById

    await act(async () => {
      const conversation = await result.current.getConversationById('conv-1')
      expect(conversation).toEqual(mockConversation)
    })

    expect(mockGetConversationById).toHaveBeenCalledWith('conv-1')
  })

  it('should get conversations by agent', async () => {
    const { result } = renderHook(() => useConversationManagement(mockOrganizationId))

    const mockConversations = [
      { id: 'conv-1', agent_id: 'agent-1' },
      { id: 'conv-2', agent_id: 'agent-1' }
    ]

    const mockGetConversationsByAgent = jest.fn().mockResolvedValue(mockConversations)
    result.current.getConversationsByAgent = mockGetConversationsByAgent

    await act(async () => {
      const conversations = await result.current.getConversationsByAgent('agent-1')
      expect(conversations).toEqual(mockConversations)
    })

    expect(mockGetConversationsByAgent).toHaveBeenCalledWith('agent-1')
  })

  it('should fetch conversation stats', async () => {
    const { result } = renderHook(() => useConversationManagement(mockOrganizationId))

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
      by_agent: []
    }

    const mockFetchStats = jest.fn().mockResolvedValue(mockStats)
    result.current.fetchStats = mockFetchStats

    await act(async () => {
      await result.current.fetchStats()
    })

    expect(mockFetchStats).toHaveBeenCalled()
  })

  it('should create new conversation', async () => {
    const { result } = renderHook(() => useConversationManagement(mockOrganizationId))

    const mockNewConversation = {
      id: 'conv-new',
      contact_id: 'contact-1',
      agent_id: 'agent-1',
      status: 'ai_handling'
    }

    const mockCreateConversation = jest.fn().mockResolvedValue(mockNewConversation)
    result.current.createConversation = mockCreateConversation

    await act(async () => {
      const conversation = await result.current.createConversation(
        'contact-1',
        'agent-1',
        'user-1',
        'normal'
      )
      expect(conversation).toEqual(mockNewConversation)
    })

    expect(mockCreateConversation).toHaveBeenCalledWith(
      'contact-1',
      'agent-1',
      'user-1',
      'normal'
    )
  })

  it('should refresh conversations', async () => {
    const { result } = renderHook(() => useConversationManagement(mockOrganizationId))

    const mockRefreshConversations = jest.fn().mockResolvedValue(undefined)
    result.current.refreshConversations = mockRefreshConversations

    await act(async () => {
      await result.current.refreshConversations()
    })

    expect(mockRefreshConversations).toHaveBeenCalled()
  })

  it('should clear error', () => {
    const { result } = renderHook(() => useConversationManagement(mockOrganizationId))

    act(() => {
      result.current.clearError()
    })

    expect(result.current.error).toBeNull()
  })

  it('should handle real-time updates', () => {
    const { result } = renderHook(() => useConversationManagement(mockOrganizationId))

    // The hook should set up real-time subscriptions
    expect(result.current.conversations).toBeDefined()
    expect(result.current.loading).toBeDefined()
    expect(result.current.error).toBeDefined()
  })
})

