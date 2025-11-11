/**
 * Tests for ConversationList component
 */

import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { ConversationList } from '../conversation-list'

// Mock the integrated messages hook
jest.mock('@/hooks/use-messages-integrated', () => ({
  useMessagesIntegrated: jest.fn(() => ({
    conversations: [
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
          avatar_url: null,
          is_starred: false,
          is_archived: false
        },
        agent: {
          id: 'agent-1',
          name: 'Sales Agent',
          avatar_url: null,
          role: 'Sales'
        },
        last_message: {
          content: 'Hello, how can I help you?',
          created_at: new Date().toISOString(),
          direction: 'INBOUND' as const
        },
        unread_count: 2,
        channel: 'WHATSAPP'
      }
    ],
    loading: false,
    error: null,
    toggleStar: jest.fn(),
    toggleArchive: jest.fn(),
    transferToHuman: jest.fn(),
    transferToAI: jest.fn(),
    conversationManagement: {},
    realtimeConversations: {
      isConnected: true,
      notifications: []
    }
  }))
}))

describe('ConversationList', () => {
  const mockOnSelectConversation = jest.fn()

  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('should render conversation list', () => {
    render(
      <ConversationList
        organizationId="org-1"
        onSelectConversation={mockOnSelectConversation}
      />
    )

    expect(screen.getByText('Conversas')).toBeInTheDocument()
    expect(screen.getByText('John Doe')).toBeInTheDocument()
    expect(screen.getByText('Hello, how can I help you?')).toBeInTheDocument()
  })

  it('should show connection status', () => {
    render(
      <ConversationList
        organizationId="org-1"
        onSelectConversation={mockOnSelectConversation}
      />
    )

    expect(screen.getByText('Conectado')).toBeInTheDocument()
  })

  it('should handle conversation selection', () => {
    render(
      <ConversationList
        organizationId="org-1"
        onSelectConversation={mockOnSelectConversation}
      />
    )

    const conversationItem = screen.getByText('John Doe')
    fireEvent.click(conversationItem)

    expect(mockOnSelectConversation).toHaveBeenCalledWith('conv-1')
  })

  it('should show unread count', () => {
    render(
      <ConversationList
        organizationId="org-1"
        onSelectConversation={mockOnSelectConversation}
      />
    )

    expect(screen.getByText('2 não lidas')).toBeInTheDocument()
  })

  it('should show agent information', () => {
    render(
      <ConversationList
        organizationId="org-1"
        onSelectConversation={mockOnSelectConversation}
      />
    )

    expect(screen.getByText('Sales Agent')).toBeInTheDocument()
  })

  it('should handle search', () => {
    render(
      <ConversationList
        organizationId="org-1"
        onSelectConversation={mockOnSelectConversation}
      />
    )

    const searchInput = screen.getByPlaceholderText('Buscar conversas...')
    fireEvent.change(searchInput, { target: { value: 'John' } })

    expect(searchInput).toHaveValue('John')
  })

  it('should handle channel filter', () => {
    render(
      <ConversationList
        organizationId="org-1"
        onSelectConversation={mockOnSelectConversation}
      />
    )

    const filtersButton = screen.getByText('Filtros')
    fireEvent.click(filtersButton)

    expect(screen.getByText('Filtros')).toBeInTheDocument()
  })

  it('should handle status filter', () => {
    render(
      <ConversationList
        organizationId="org-1"
        onSelectConversation={mockOnSelectConversation}
      />
    )

    const filtersButton = screen.getByText('Filtros')
    fireEvent.click(filtersButton)

    expect(screen.getByText('Status')).toBeInTheDocument()
  })

  it('should handle priority filter', () => {
    render(
      <ConversationList
        organizationId="org-1"
        onSelectConversation={mockOnSelectConversation}
      />
    )

    const filtersButton = screen.getByText('Filtros')
    fireEvent.click(filtersButton)

    expect(screen.getByText('Prioridade')).toBeInTheDocument()
  })

  it('should show loading state', () => {
    const { useMessagesIntegrated } = require('@/hooks/use-messages-integrated')
    useMessagesIntegrated.mockReturnValue({
      conversations: [],
      loading: true,
      error: null,
      toggleStar: jest.fn(),
      toggleArchive: jest.fn(),
      transferToHuman: jest.fn(),
      transferToAI: jest.fn(),
      conversationManagement: {},
      realtimeConversations: {
        isConnected: true,
        notifications: []
      }
    })

    render(
      <ConversationList
        organizationId="org-1"
        onSelectConversation={mockOnSelectConversation}
      />
    )

    expect(screen.getByRole('status')).toBeInTheDocument()
  })

  it('should show error state', () => {
    const { useMessagesIntegrated } = require('@/hooks/use-messages-integrated')
    useMessagesIntegrated.mockReturnValue({
      conversations: [],
      loading: false,
      error: 'Failed to load conversations',
      toggleStar: jest.fn(),
      toggleArchive: jest.fn(),
      transferToHuman: jest.fn(),
      transferToAI: jest.fn(),
      conversationManagement: {},
      realtimeConversations: {
        isConnected: true,
        notifications: []
      }
    })

    render(
      <ConversationList
        organizationId="org-1"
        onSelectConversation={mockOnSelectConversation}
      />
    )

    expect(screen.getByText('Erro ao carregar conversas')).toBeInTheDocument()
  })

  it('should show empty state', () => {
    const { useMessagesIntegrated } = require('@/hooks/use-messages-integrated')
    useMessagesIntegrated.mockReturnValue({
      conversations: [],
      loading: false,
      error: null,
      toggleStar: jest.fn(),
      toggleArchive: jest.fn(),
      transferToHuman: jest.fn(),
      transferToAI: jest.fn(),
      conversationManagement: {},
      realtimeConversations: {
        isConnected: true,
        notifications: []
      }
    })

    render(
      <ConversationList
        organizationId="org-1"
        onSelectConversation={mockOnSelectConversation}
      />
    )

    expect(screen.getByText('Nenhuma conversa encontrada')).toBeInTheDocument()
  })

  it('should handle star toggle', async () => {
    const mockToggleStar = jest.fn()
    const { useMessagesIntegrated } = require('@/hooks/use-messages-integrated')
    useMessagesIntegrated.mockReturnValue({
      conversations: [
        {
          id: 'conv-1',
          contact_id: 'contact-1',
          status: 'ai_handling',
          priority: 'normal',
          contact: {
            id: 'contact-1',
            name: 'John Doe',
            is_starred: false,
            is_archived: false
          },
          agent: null,
          last_message: null,
          unread_count: 0,
          channel: 'WHATSAPP'
        }
      ],
      loading: false,
      error: null,
      toggleStar: mockToggleStar,
      toggleArchive: jest.fn(),
      transferToHuman: jest.fn(),
      transferToAI: jest.fn(),
      conversationManagement: {},
      realtimeConversations: {
        isConnected: true,
        notifications: []
      }
    })

    render(
      <ConversationList
        organizationId="org-1"
        onSelectConversation={mockOnSelectConversation}
      />
    )

    const starButton = screen.getByRole('button', { name: /star/i })
    fireEvent.click(starButton)

    expect(mockToggleStar).toHaveBeenCalledWith('contact-1')
  })

  it('should handle archive toggle', async () => {
    const mockToggleArchive = jest.fn()
    const { useMessagesIntegrated } = require('@/hooks/use-messages-integrated')
    useMessagesIntegrated.mockReturnValue({
      conversations: [
        {
          id: 'conv-1',
          contact_id: 'contact-1',
          status: 'ai_handling',
          priority: 'normal',
          contact: {
            id: 'contact-1',
            name: 'John Doe',
            is_starred: false,
            is_archived: false
          },
          agent: null,
          last_message: null,
          unread_count: 0,
          channel: 'WHATSAPP'
        }
      ],
      loading: false,
      error: null,
      toggleStar: jest.fn(),
      toggleArchive: mockToggleArchive,
      transferToHuman: jest.fn(),
      transferToAI: jest.fn(),
      conversationManagement: {},
      realtimeConversations: {
        isConnected: true,
        notifications: []
      }
    })

    render(
      <ConversationList
        organizationId="org-1"
        onSelectConversation={mockOnSelectConversation}
      />
    )

    const archiveButton = screen.getByRole('button', { name: /archive/i })
    fireEvent.click(archiveButton)

    expect(mockToggleArchive).toHaveBeenCalledWith('contact-1')
  })
})

