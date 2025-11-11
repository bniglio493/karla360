/**
 * Tests for AgentDashboard component
 */

import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { AgentDashboard } from '../agent-dashboard'

// Mock the hooks
jest.mock('@/hooks/conversation/use-agent-routing', () => ({
  useAgentRouting: jest.fn(() => ({
    availableAgents: [
      {
        agent_id: 'agent-1',
        name: 'Sales Agent',
        is_available: true,
        current_conversations: 2,
        max_conversations: 10,
        last_activity: new Date().toISOString(),
        processing_stats: {
          messages_processed: 150,
          average_response_time_ms: 1200,
          success_rate: 0.95
        }
      }
    ],
    agentWorkloads: [
      {
        agent_id: 'agent-1',
        active_conversations: 2,
        queued_messages: 0,
        processing_time_ms: 1200,
        last_activity: new Date().toISOString(),
        status: 'idle'
      }
    ],
    agentPerformance: [
      {
        agent_id: 'agent-1',
        period: 'day',
        metrics: {
          messages_processed: 45,
          average_response_time_ms: 1200,
          escalation_rate: 0.05,
          success_rate: 0.95,
          customer_satisfaction: 4.8
        },
        trends: {
          messages_processed_trend: 'up',
          response_time_trend: 'stable',
          escalation_rate_trend: 'down'
        }
      }
    ],
    loading: false,
    error: null,
    findActiveAgent: jest.fn(),
    updateAgentProcessingStatus: jest.fn(),
    fetchAvailableAgents: jest.fn(),
    fetchAgentWorkloads: jest.fn(),
    fetchAgentPerformance: jest.fn(),
    getAgentStatus: jest.fn(() => ({
      agent_id: 'agent-1',
      is_online: true,
      is_processing: false,
      current_conversations: 2,
      max_conversations: 10,
      last_activity: new Date().toISOString(),
      error_count: 0,
      last_error: undefined
    }))
  }))
}))

jest.mock('@/hooks/conversation/use-conversation-management', () => ({
  useConversationManagement: jest.fn(() => ({
    stats: {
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
    },
    fetchStats: jest.fn()
  }))
}))

jest.mock('@/hooks/conversation/use-realtime-conversations', () => ({
  useRealtimeConversations: jest.fn(() => ({
    isConnected: true,
    notifications: []
  }))
}))

describe('AgentDashboard', () => {
  const mockOnAgentSelect = jest.fn()

  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('should render agent dashboard', () => {
    render(
      <AgentDashboard
        organizationId="org-1"
        onAgentSelect={mockOnAgentSelect}
      />
    )

    expect(screen.getByText('Painel de Agentes IA')).toBeInTheDocument()
    expect(screen.getByText('Monitoramento e controle em tempo real')).toBeInTheDocument()
  })

  it('should show connection status', () => {
    render(
      <AgentDashboard
        organizationId="org-1"
        onAgentSelect={mockOnAgentSelect}
      />
    )

    expect(screen.getByText('Conectado')).toBeInTheDocument()
  })

  it('should show stats overview', () => {
    render(
      <AgentDashboard
        organizationId="org-1"
        onAgentSelect={mockOnAgentSelect}
      />
    )

    expect(screen.getByText('Total de Conversas')).toBeInTheDocument()
    expect(screen.getByText('100')).toBeInTheDocument()
    expect(screen.getByText('IA Atendendo')).toBeInTheDocument()
    expect(screen.getByText('60')).toBeInTheDocument()
    expect(screen.getByText('Humano Atendendo')).toBeInTheDocument()
    expect(screen.getByText('30')).toBeInTheDocument()
    expect(screen.getByText('Escaladas')).toBeInTheDocument()
    expect(screen.getByText('8')).toBeInTheDocument()
  })

  it('should show available agents', () => {
    render(
      <AgentDashboard
        organizationId="org-1"
        onAgentSelect={mockOnAgentSelect}
      />
    )

    expect(screen.getByText('Sales Agent')).toBeInTheDocument()
    expect(screen.getByText('ID: agent-1')).toBeInTheDocument()
  })

  it('should show agent status', () => {
    render(
      <AgentDashboard
        organizationId="org-1"
        onAgentSelect={mockOnAgentSelect}
      />
    )

    expect(screen.getByText('Disponível')).toBeInTheDocument()
  })

  it('should show agent workload', () => {
    render(
      <AgentDashboard
        organizationId="org-1"
        onAgentSelect={mockOnAgentSelect}
      />
    )

    expect(screen.getByText('Carga de Trabalho')).toBeInTheDocument()
    expect(screen.getByText('2/10')).toBeInTheDocument()
  })

  it('should show agent performance', () => {
    render(
      <AgentDashboard
        organizationId="org-1"
        onAgentSelect={mockOnAgentSelect}
      />
    )

    expect(screen.getByText('Performance')).toBeInTheDocument()
    expect(screen.getByText('95%')).toBeInTheDocument()
  })

  it('should handle agent selection', () => {
    render(
      <AgentDashboard
        organizationId="org-1"
        onAgentSelect={mockOnAgentSelect}
      />
    )

    const settingsButton = screen.getByRole('button', { name: /settings/i })
    fireEvent.click(settingsButton)

    expect(mockOnAgentSelect).toHaveBeenCalledWith('agent-1')
  })

  it('should handle time range change', () => {
    render(
      <AgentDashboard
        organizationId="org-1"
        onAgentSelect={mockOnAgentSelect}
      />
    )

    const timeRangeSelect = screen.getByDisplayValue('Hoje')
    fireEvent.change(timeRangeSelect, { target: { value: 'week' } })

    expect(timeRangeSelect).toHaveValue('week')
  })

  it('should show loading state', () => {
    const { useAgentRouting } = require('@/hooks/conversation/use-agent-routing')
    useAgentRouting.mockReturnValue({
      availableAgents: [],
      agentWorkloads: [],
      agentPerformance: [],
      loading: true,
      error: null,
      findActiveAgent: jest.fn(),
      updateAgentProcessingStatus: jest.fn(),
      fetchAvailableAgents: jest.fn(),
      fetchAgentWorkloads: jest.fn(),
      fetchAgentPerformance: jest.fn(),
      getAgentStatus: jest.fn()
    })

    render(
      <AgentDashboard
        organizationId="org-1"
        onAgentSelect={mockOnAgentSelect}
      />
    )

    expect(screen.getByRole('status')).toBeInTheDocument()
  })

  it('should show error state', () => {
    const { useAgentRouting } = require('@/hooks/conversation/use-agent-routing')
    useAgentRouting.mockReturnValue({
      availableAgents: [],
      agentWorkloads: [],
      agentPerformance: [],
      loading: false,
      error: 'Failed to load agents',
      findActiveAgent: jest.fn(),
      updateAgentProcessingStatus: jest.fn(),
      fetchAvailableAgents: jest.fn(),
      fetchAgentWorkloads: jest.fn(),
      fetchAgentPerformance: jest.fn(),
      getAgentStatus: jest.fn()
    })

    render(
      <AgentDashboard
        organizationId="org-1"
        onAgentSelect={mockOnAgentSelect}
      />
    )

    expect(screen.getByText('Erro ao carregar agentes')).toBeInTheDocument()
  })

  it('should show empty state', () => {
    const { useAgentRouting } = require('@/hooks/conversation/use-agent-routing')
    useAgentRouting.mockReturnValue({
      availableAgents: [],
      agentWorkloads: [],
      agentPerformance: [],
      loading: false,
      error: null,
      findActiveAgent: jest.fn(),
      updateAgentProcessingStatus: jest.fn(),
      fetchAvailableAgents: jest.fn(),
      fetchAgentWorkloads: jest.fn(),
      fetchAgentPerformance: jest.fn(),
      getAgentStatus: jest.fn()
    })

    render(
      <AgentDashboard
        organizationId="org-1"
        onAgentSelect={mockOnAgentSelect}
      />
    )

    expect(screen.getByText('Nenhum agente disponível')).toBeInTheDocument()
  })

  it('should handle agent toggle', async () => {
    const mockUpdateAgentProcessingStatus = jest.fn()
    const { useAgentRouting } = require('@/hooks/conversation/use-agent-routing')
    useAgentRouting.mockReturnValue({
      availableAgents: [
        {
          agent_id: 'agent-1',
          name: 'Sales Agent',
          is_available: true,
          current_conversations: 2,
          max_conversations: 10,
          last_activity: new Date().toISOString(),
          processing_stats: {
            messages_processed: 150,
            average_response_time_ms: 1200,
            success_rate: 0.95
          }
        }
      ],
      agentWorkloads: [
        {
          agent_id: 'agent-1',
          active_conversations: 2,
          queued_messages: 0,
          processing_time_ms: 1200,
          last_activity: new Date().toISOString(),
          status: 'idle'
        }
      ],
      agentPerformance: [],
      loading: false,
      error: null,
      findActiveAgent: jest.fn(),
      updateAgentProcessingStatus: mockUpdateAgentProcessingStatus,
      fetchAvailableAgents: jest.fn(),
      fetchAgentWorkloads: jest.fn(),
      fetchAgentPerformance: jest.fn(),
      getAgentStatus: jest.fn(() => ({
        agent_id: 'agent-1',
        is_online: true,
        is_processing: false,
        current_conversations: 2,
        max_conversations: 10,
        last_activity: new Date().toISOString(),
        error_count: 0,
        last_error: undefined
      }))
    })

    render(
      <AgentDashboard
        organizationId="org-1"
        onAgentSelect={mockOnAgentSelect}
      />
    )

    const toggleButton = screen.getByText('Ativar')
    fireEvent.click(toggleButton)

    expect(mockUpdateAgentProcessingStatus).toHaveBeenCalledWith('agent-1', true)
  })

  it('should show detailed view when agent is selected', () => {
    render(
      <AgentDashboard
        organizationId="org-1"
        selectedAgentId="agent-1"
        onAgentSelect={mockOnAgentSelect}
      />
    )

    const detailsButton = screen.getByRole('button', { name: /bar chart/i })
    fireEvent.click(detailsButton)

    expect(screen.getByText('Detalhes do Agente')).toBeInTheDocument()
  })
})

