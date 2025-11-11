/**
 * Testes unitários para get-broker-metrics.ts (Dashboard Broker)
 */

import { getBrokerDashboardMetrics } from '../get-broker-metrics'
import { createClient } from '@/lib/supabase/client'

// Mock do Supabase
jest.mock('@/lib/supabase/client', () => ({
  createClient: jest.fn()
}))

describe('getBrokerDashboardMetrics', () => {
  let mockSupabase: any

  beforeEach(() => {
    mockSupabase = {
      from: jest.fn(() => mockSupabase),
      select: jest.fn(() => mockSupabase),
      eq: jest.fn(() => mockSupabase),
      gte: jest.fn(() => mockSupabase),
      lte: jest.fn(() => mockSupabase),
      maybeSingle: jest.fn(),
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
      if (table === 'memberships') {
        return {
          ...mockSupabase,
          maybeSingle: jest.fn().mockResolvedValue({ data: null })
        }
      }
      return mockSupabase
    })

    const result = await getBrokerDashboardMetrics({
      userId: 'user-123'
    })

    expect(result.totalRevenue).toBe(0)
    expect(result.totalUsers).toBe(0)
    expect(result.totalOrganizations).toBe(0)
    expect(result.averagePerformance).toBe(0)
    expect(Array.isArray(result.revenueData)).toBe(true)
    expect(Array.isArray(result.organizationPerformance)).toBe(true)
    expect(Array.isArray(result.userGrowthData)).toBe(true)
  })

  it('deve retornar métricas básicas com organização válida', async () => {
    // Setup: organização broker válida
    mockSupabase.from.mockImplementation((table: string) => {
      if (table === 'memberships') {
        return {
          ...mockSupabase,
          maybeSingle: jest.fn().mockResolvedValue({
            data: {
              organization_id: 'org-123',
              role: 'BROKER'
            }
          })
        }
      }
      if (table === 'subscriptions') {
        return {
          ...mockSupabase,
          eq: jest.fn().mockReturnValue({
            select: jest.fn().mockResolvedValue({
              data: [
                { plan_type: 'CORRETOR_PREMIUM', status: 'active' },
                { plan_type: 'IMOBILIARIA_STARTER', status: 'active' }
              ]
            })
          })
        }
      }
      if (table === 'users' || table === 'organizations') {
        return {
          ...mockSupabase,
          eq: jest.fn().mockReturnValue({
            select: jest.fn().mockResolvedValue({
              count: 5,
              data: []
            }),
            gte: jest.fn().mockReturnValue({
              select: jest.fn().mockResolvedValue({
                count: 3
              })
            })
          })
        }
      }
      return mockSupabase
    })

    const result = await getBrokerDashboardMetrics({
      userId: 'user-123'
    })

    expect(result.totalRevenue).toBeGreaterThanOrEqual(0)
    expect(result.totalUsers).toBeGreaterThanOrEqual(0)
    expect(result.totalOrganizations).toBeGreaterThanOrEqual(0)
    expect(Array.isArray(result.revenueData)).toBe(true)
    expect(Array.isArray(result.organizationPerformance)).toBe(true)
    expect(Array.isArray(result.userGrowthData)).toBe(true)
  })

  it('deve calcular crescimento corretamente quando há dados históricos', async () => {
    // Setup: dados com histórico
    let callCount = 0
    mockSupabase.from.mockImplementation((table: string) => {
      if (table === 'memberships') {
        return {
          ...mockSupabase,
          maybeSingle: jest.fn().mockResolvedValue({
            data: {
              organization_id: 'org-123',
              role: 'BROKER'
            }
          })
        }
      }
      if (table === 'users') {
        callCount++
        return {
          ...mockSupabase,
          eq: jest.fn().mockReturnValue({
            select: jest.fn().mockResolvedValue({
              count: callCount === 1 ? 10 : 5, // Atual maior que anterior
              data: []
            }),
            gte: jest.fn().mockReturnValue({
              select: jest.fn().mockResolvedValue({
                count: callCount === 1 ? 8 : 3
              })
            })
          })
        }
      }
      if (table === 'subscriptions' || table === 'organizations') {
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

    const result = await getBrokerDashboardMetrics({
      userId: 'user-123',
      timeRange: '30d'
    })

    expect(result.usersGrowth).toBeDefined()
    expect(typeof result.usersGrowth).toBe('number')
  })

  it('deve lidar com erros de query graciosamente', async () => {
    // Setup: erro na query
    mockSupabase.from.mockImplementation((table: string) => {
      if (table === 'memberships') {
        return {
          ...mockSupabase,
          maybeSingle: jest.fn().mockRejectedValue(new Error('Database error'))
        }
      }
      return mockSupabase
    })

    const result = await getBrokerDashboardMetrics({
      userId: 'user-123'
    })

    // Deve retornar métricas zeradas em caso de erro
    expect(result.totalRevenue).toBe(0)
    expect(result.totalUsers).toBe(0)
  })

  it('deve aceitar organizationId diretamente', async () => {
    // Setup: organizationId passado diretamente
    mockSupabase.from.mockImplementation((table: string) => {
      if (table === 'subscriptions' || table === 'users' || table === 'organizations') {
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

    const result = await getBrokerDashboardMetrics({
      userId: 'user-123',
      organizationId: 'org-direct-123'
    })

    expect(result).toBeDefined()
    expect(typeof result.totalRevenue).toBe('number')
  })
})

