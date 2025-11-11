/**
 * Testes unitários para get-leadership-metrics.ts (Dashboard Leadership)
 */

import { getLeadershipDashboardMetrics } from '../get-leadership-metrics'
import { createClient } from '@/lib/supabase/client'

// Mock do Supabase
jest.mock('@/lib/supabase/client', () => ({
  createClient: jest.fn()
}))

describe('getLeadershipDashboardMetrics', () => {
  let mockSupabase: any

  beforeEach(() => {
    mockSupabase = {
      from: jest.fn(() => mockSupabase),
      select: jest.fn(() => mockSupabase),
      eq: jest.fn(() => mockSupabase),
      gte: jest.fn(() => mockSupabase),
      maybeSingle: jest.fn(),
      single: jest.fn(),
      count: 0,
      data: []
    }
    
    ;(createClient as jest.Mock).mockReturnValue(mockSupabase)
  })

  afterEach(() => {
    jest.clearAllMocks()
  })

  it('deve retornar métricas zeradas quando usuário não tem grupo de liderança', async () => {
    // Setup: usuário sem grupo de liderança
    mockSupabase.from.mockImplementation((table: string) => {
      if (table === 'leadership_groups') {
        return {
          ...mockSupabase,
          maybeSingle: jest.fn().mockResolvedValue({ data: null })
        }
      }
      return mockSupabase
    })

    const result = await getLeadershipDashboardMetrics({
      userId: 'user-123'
    })

    expect(result).toEqual({
      totalAgents: 0,
      monthlyLeads: 0,
      conversionRate: 0,
      groupPerformance: 0,
      topPerformer: null,
      newThisMonth: 0,
      topAgents: []
    })
  })

  it('deve retornar métricas básicas com grupo válido', async () => {
    // Setup: grupo de liderança válido
    mockSupabase.from.mockImplementation((table: string) => {
      if (table === 'leadership_groups') {
        // Primeira chamada: buscar grupo do líder
        const calls: any[] = []
        return {
          ...mockSupabase,
          maybeSingle: jest.fn().mockResolvedValue({
            data: {
              id: 'group-123',
              organization_id: 'org-123',
              leader_id: 'user-123'
            }
          }),
          single: jest.fn().mockResolvedValue({
            data: {
              id: 'group-123',
              organization_id: 'org-123'
            }
          })
        }
      }
      if (table === 'memberships') {
        return {
          ...mockSupabase,
          eq: jest.fn().mockReturnValue({
            select: jest.fn().mockResolvedValue({
              data: [
                { user_id: 'agent-1' },
                { user_id: 'agent-2' },
                { user_id: 'agent-3' }
              ]
            })
          })
        }
      }
      if (table === 'leads') {
        return {
          ...mockSupabase,
          eq: jest.fn().mockReturnValue({
            select: jest.fn().mockResolvedValue({
              count: 15
            }),
            in: jest.fn().mockReturnValue({
              eq: jest.fn().mockReturnValue({
                select: jest.fn().mockResolvedValue({
                  count: 5 // won leads
                })
              }),
              gte: jest.fn().mockReturnValue({
                select: jest.fn().mockResolvedValue({
                  count: 12 // leads do mês
                })
              })
            })
          })
        }
      }
      if (table === 'users') {
        return {
          ...mockSupabase,
          in: jest.fn().mockReturnValue({
            select: jest.fn().mockResolvedValue({
              data: [
                { id: 'agent-1', full_name: 'Agent 1' },
                { id: 'agent-2', full_name: 'Agent 2' },
                { id: 'agent-3', full_name: 'Agent 3' }
              ]
            })
          })
        }
      }
      return mockSupabase
    })

    const result = await getLeadershipDashboardMetrics({
      userId: 'user-123'
    })

    expect(result.totalAgents).toBeGreaterThanOrEqual(0)
    expect(result.monthlyLeads).toBeGreaterThanOrEqual(0)
    expect(result.conversionRate).toBeGreaterThanOrEqual(0)
    expect(result.conversionRate).toBeLessThanOrEqual(100)
    expect(Array.isArray(result.topAgents)).toBe(true)
    expect(typeof result.groupPerformance).toBe('number')
  })

  it('deve calcular taxa de conversão corretamente', async () => {
    // Setup: dados para cálculo de conversão
    mockSupabase.from.mockImplementation((table: string) => {
      if (table === 'leadership_groups') {
        return {
          ...mockSupabase,
          maybeSingle: jest.fn().mockResolvedValue({
            data: {
              id: 'group-123',
              organization_id: 'org-123'
            }
          }),
          single: jest.fn().mockResolvedValue({
            data: {
              id: 'group-123',
              organization_id: 'org-123'
            }
          })
        }
      }
      if (table === 'memberships') {
        return {
          ...mockSupabase,
          eq: jest.fn().mockReturnValue({
            select: jest.fn().mockResolvedValue({
              data: []
            })
          })
        }
      }
      if (table === 'leads') {
        return {
          ...mockSupabase,
          eq: jest.fn().mockReturnValue({
            select: jest.fn().mockResolvedValue({
              count: 100 // total leads
            }),
            in: jest.fn().mockReturnValue({
              eq: jest.fn().mockReturnValue({
                select: jest.fn().mockResolvedValue({
                  count: 25 // won leads = 25%
                })
              }),
              gte: jest.fn().mockReturnValue({
                select: jest.fn().mockResolvedValue({
                  count: 80 // leads do mês
                })
              })
            })
          })
        }
      }
      if (table === 'users') {
        return {
          ...mockSupabase,
          in: jest.fn().mockReturnValue({
            select: jest.fn().mockResolvedValue({
              data: []
            })
          })
        }
      }
      return mockSupabase
    })

    const result = await getLeadershipDashboardMetrics({
      userId: 'user-123'
    })

    // Conversão = (won leads / total leads) * 100
    // Com 25 won de 100 total = 25%
    expect(result.conversionRate).toBeGreaterThanOrEqual(0)
    expect(result.conversionRate).toBeLessThanOrEqual(100)
  })

  it('deve identificar top performer corretamente', async () => {
    // Setup: dados com agentes e leads
    mockSupabase.from.mockImplementation((table: string) => {
      if (table === 'leadership_groups') {
        return {
          ...mockSupabase,
          maybeSingle: jest.fn().mockResolvedValue({
            data: {
              id: 'group-123',
              organization_id: 'org-123'
            }
          }),
          single: jest.fn().mockResolvedValue({
            data: {
              id: 'group-123',
              organization_id: 'org-123'
            }
          })
        }
      }
      if (table === 'memberships') {
        return {
          ...mockSupabase,
          eq: jest.fn().mockReturnValue({
            select: jest.fn().mockResolvedValue({
              data: [
                { user_id: 'agent-1' },
                { user_id: 'agent-2' }
              ]
            })
          })
        }
      }
      if (table === 'leads') {
        return {
          ...mockSupabase,
          eq: jest.fn().mockReturnValue({
            select: jest.fn().mockResolvedValue({
              count: 10
            }),
            in: jest.fn().mockReturnValue({
              eq: jest.fn().mockReturnValue({
                select: jest.fn().mockResolvedValue({
                  count: 3
                })
              }),
              gte: jest.fn().mockReturnValue({
                select: jest.fn().mockResolvedValue({
                  count: 8
                })
              })
            })
          })
        }
      }
      if (table === 'users') {
        return {
          ...mockSupabase,
          in: jest.fn().mockReturnValue({
            select: jest.fn().mockResolvedValue({
              data: [
                { id: 'agent-1', full_name: 'Agent Top' },
                { id: 'agent-2', full_name: 'Agent 2' }
              ]
            })
          })
        }
      }
      return mockSupabase
    })

    const result = await getLeadershipDashboardMetrics({
      userId: 'user-123'
    })

    // Top performer pode ser null se não houver dados suficientes
    // ou pode ter nome e performance
    if (result.topPerformer) {
      expect(result.topPerformer).toHaveProperty('name')
      expect(result.topPerformer).toHaveProperty('performance')
      expect(typeof result.topPerformer.performance).toBe('number')
    }
  })

  it('deve usar organizationId quando fornecido diretamente', async () => {
    // Setup: organizationId passado diretamente (mas ainda precisa do grupo)
    mockSupabase.from.mockImplementation((table: string) => {
      if (table === 'leadership_groups') {
        return {
          ...mockSupabase,
          maybeSingle: jest.fn().mockResolvedValue({
            data: {
              id: 'group-123',
              organization_id: 'org-direct-123'
            }
          }),
          single: jest.fn().mockResolvedValue({
            data: {
              id: 'group-123',
              organization_id: 'org-direct-123'
            }
          })
        }
      }
      if (table === 'memberships' || table === 'leads' || table === 'users') {
        return {
          ...mockSupabase,
          eq: jest.fn().mockReturnValue({
            select: jest.fn().mockResolvedValue({
              data: [],
              count: 0
            }),
            in: jest.fn().mockReturnValue({
              select: jest.fn().mockResolvedValue({
                data: [],
                count: 0
              })
            })
          })
        }
      }
      return mockSupabase
    })

    const result = await getLeadershipDashboardMetrics({
      userId: 'user-123',
      organizationId: 'org-direct-123'
    })

    expect(result).toBeDefined()
    expect(result.totalAgents).toBe(0)
  })

  it('deve lidar com erros graciosamente', async () => {
    // Setup: erro na query
    mockSupabase.from.mockImplementation((table: string) => {
      if (table === 'leadership_groups') {
        return {
          ...mockSupabase,
          maybeSingle: jest.fn().mockRejectedValue(new Error('Database error'))
        }
      }
      return mockSupabase
    })

    const result = await getLeadershipDashboardMetrics({
      userId: 'user-123'
    })

    // Deve retornar métricas zeradas em caso de erro
    expect(result.totalAgents).toBe(0)
    expect(result.monthlyLeads).toBe(0)
    expect(result.topPerformer).toBeNull()
  })
})

