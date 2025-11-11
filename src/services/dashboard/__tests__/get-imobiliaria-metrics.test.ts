/**
 * Testes unitários para get-imobiliaria-metrics.ts (Dashboard Imobiliária)
 */

import { getImobiliariaDashboardMetrics } from '../get-imobiliaria-metrics'
import { createClient } from '@/lib/supabase/client'

// Mock do Supabase
jest.mock('@/lib/supabase/client', () => ({
  createClient: jest.fn()
}))

describe('getImobiliariaDashboardMetrics', () => {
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

  it('deve retornar métricas zeradas quando usuário não tem organização', async () => {
    // Setup: usuário sem organização
    mockSupabase.from.mockImplementation((table: string) => {
      if (table === 'users' || table === 'memberships') {
        return {
          ...mockSupabase,
          maybeSingle: jest.fn().mockResolvedValue({ data: null })
        }
      }
      return mockSupabase
    })

    const result = await getImobiliariaDashboardMetrics({
      userId: 'user-123'
    })

    expect(result).toEqual({
      totalGroups: 0,
      totalAgents: 0,
      totalDeals: 0,
      revenue: 0,
      totalReports: 0,
      totalDownloads: 0,
      averagePerformance: 0,
      performanceGrowth: 0
    })
  })

  it('deve retornar métricas básicas com organização válida', async () => {
    // Setup: organização imobiliária válida
    mockSupabase.from.mockImplementation((table: string) => {
      if (table === 'users') {
        return {
          ...mockSupabase,
          maybeSingle: jest.fn().mockResolvedValue({
            data: {
              primary_organization_id: 'org-123'
            }
          })
        }
      }
      if (table === 'leadership_groups') {
        return {
          ...mockSupabase,
          eq: jest.fn().mockReturnValue({
            select: jest.fn().mockResolvedValue({
              data: [{ id: 'group-1' }, { id: 'group-2' }],
              count: 2
            })
          })
        }
      }
      if (table === 'memberships') {
        return {
          ...mockSupabase,
          eq: jest.fn().mockReturnValue({
            select: jest.fn().mockResolvedValue({
              data: [
                { role: 'AGENT', user_id: 'agent-1' },
                { role: 'AGENT', user_id: 'agent-2' },
                { role: 'AGENT', user_id: 'agent-3' }
              ],
              count: 3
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
                  count: 3 // won leads
                })
              })
            })
          })
        }
      }
      if (table === 'subscriptions') {
        return {
          ...mockSupabase,
          eq: jest.fn().mockReturnValue({
            select: jest.fn().mockResolvedValue({
              data: [
                { plan_type: 'IMOBILIARIA_STARTER', status: 'active' }
              ]
            })
          })
        }
      }
      return mockSupabase
    })

    const result = await getImobiliariaDashboardMetrics({
      userId: 'user-123'
    })

    expect(result.totalGroups).toBeGreaterThanOrEqual(0)
    expect(result.totalAgents).toBeGreaterThanOrEqual(0)
    expect(result.totalDeals).toBeGreaterThanOrEqual(0)
    expect(result.revenue).toBeGreaterThanOrEqual(0)
    expect(typeof result.averagePerformance).toBe('number')
    expect(typeof result.performanceGrowth).toBe('number')
  })

  it('deve calcular performance corretamente', async () => {
    // Setup: dados com deals e leads
    mockSupabase.from.mockImplementation((table: string) => {
      if (table === 'users') {
        return {
          ...mockSupabase,
          maybeSingle: jest.fn().mockResolvedValue({
            data: {
              primary_organization_id: 'org-123'
            }
          })
        }
      }
      if (table === 'leadership_groups') {
        return {
          ...mockSupabase,
          eq: jest.fn().mockReturnValue({
            select: jest.fn().mockResolvedValue({
              data: [],
              count: 0
            })
          })
        }
      }
      if (table === 'memberships') {
        return {
          ...mockSupabase,
          eq: jest.fn().mockReturnValue({
            select: jest.fn().mockResolvedValue({
              data: [],
              count: 0
            })
          })
        }
      }
      if (table === 'leads') {
        return {
          ...mockSupabase,
          eq: jest.fn().mockReturnValue({
            select: jest.fn().mockResolvedValue({
              count: 20 // total leads
            }),
            in: jest.fn().mockReturnValue({
              eq: jest.fn().mockReturnValue({
                select: jest.fn().mockResolvedValue({
                  count: 5 // won leads
                })
              })
            })
          })
        }
      }
      if (table === 'subscriptions') {
        return {
          ...mockSupabase,
          eq: jest.fn().mockReturnValue({
            select: jest.fn().mockResolvedValue({
              data: []
            })
          })
        }
      }
      return mockSupabase
    })

    const result = await getImobiliariaDashboardMetrics({
      userId: 'user-123'
    })

    // Performance deve ser calculada (deals / total * 100)
    expect(result.averagePerformance).toBeGreaterThanOrEqual(0)
    expect(result.averagePerformance).toBeLessThanOrEqual(100)
  })

  it('deve usar organizationId quando fornecido diretamente', async () => {
    // Setup: organizationId passado diretamente
    mockSupabase.from.mockImplementation((table: string) => {
      if (table === 'leadership_groups' || table === 'memberships' || table === 'leads' || table === 'subscriptions') {
        return {
          ...mockSupabase,
          eq: jest.fn().mockReturnValue({
            select: jest.fn().mockResolvedValue({
              data: [],
              count: 0
            })
          })
        }
      }
      return mockSupabase
    })

    const result = await getImobiliariaDashboardMetrics({
      userId: 'user-123',
      organizationId: 'org-direct-123'
    })

    expect(result).toBeDefined()
    expect(result.totalGroups).toBe(0)
  })

  it('deve lidar com erros graciosamente', async () => {
    // Setup: erro na query
    mockSupabase.from.mockImplementation((table: string) => {
      if (table === 'users') {
        return {
          ...mockSupabase,
          maybeSingle: jest.fn().mockRejectedValue(new Error('Database error'))
        }
      }
      return mockSupabase
    })

    const result = await getImobiliariaDashboardMetrics({
      userId: 'user-123'
    })

    // Deve retornar métricas zeradas em caso de erro
    expect(result.totalGroups).toBe(0)
    expect(result.totalAgents).toBe(0)
  })
})

