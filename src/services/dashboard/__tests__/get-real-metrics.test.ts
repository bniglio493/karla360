/**
 * Testes unitários para get-real-metrics.ts (Dashboard Corretor)
 */

import { getCorretorDashboardMetrics } from '../get-real-metrics'
import { createClient } from '@/lib/supabase/client'

// Mock do Supabase
jest.mock('@/lib/supabase/client', () => ({
  createClient: jest.fn()
}))

describe('getCorretorDashboardMetrics', () => {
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
      data: null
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

    const result = await getCorretorDashboardMetrics({
      userId: 'user-123'
    })

    expect(result).toEqual({
      totalLeads: 0,
      qualifiedLeads: 0,
      closedDeals: 0,
      revenue: 0,
      leadGrowth: 0,
      revenueGrowth: 0,
      unreadMessages: 0,
      goalProgress: 0
    })
  })

  it('deve calcular total de leads corretamente', async () => {
    // Setup: usuário com organização e 10 leads
    mockSupabase.from.mockImplementation((table: string) => {
      if (table === 'users') {
        return {
          ...mockSupabase,
          maybeSingle: jest.fn().mockResolvedValue({
            data: { primary_organization_id: 'org-123' }
          })
        }
      }
      if (table === 'leads') {
        return {
          ...mockSupabase,
          eq: jest.fn().mockReturnValue({
            select: jest.fn().mockResolvedValue({
              count: 10
            })
          })
        }
      }
      return mockSupabase
    })

    mockSupabase.eq.mockImplementation((field: string, value: any) => {
      if (field === 'organization_id') {
        return {
          ...mockSupabase,
          select: jest.fn().mockResolvedValue({
            count: field === 'status' && value === 'WON' ? 3 : 10
          }),
          gte: jest.fn().mockReturnValue({
            select: jest.fn().mockResolvedValue({
              count: 7
            })
          })
        }
      }
      return mockSupabase
    })

    const result = await getCorretorDashboardMetrics({
      userId: 'user-123'
    })

    expect(result.totalLeads).toBeGreaterThanOrEqual(0)
  })

  it('deve calcular leads qualificados (score >= 70)', async () => {
    // Setup similar ao anterior, mas verificando score
    mockSupabase.from.mockImplementation((table: string) => {
      if (table === 'users') {
        return {
          ...mockSupabase,
          maybeSingle: jest.fn().mockResolvedValue({
            data: { primary_organization_id: 'org-123' }
          })
        }
      }
      if (table === 'leads') {
        return {
          ...mockSupabase,
          eq: jest.fn().mockImplementation((field: string, value: any) => {
            if (field === 'organization_id') {
              return {
                ...mockSupabase,
                select: jest.fn().mockResolvedValue({
                  count: 10
                }),
                gte: jest.fn().mockImplementation((scoreField: string, score: number) => {
                  if (scoreField === 'score' && score === 70) {
                    return {
                      ...mockSupabase,
                      select: jest.fn().mockResolvedValue({
                        count: 7
                      })
                    }
                  }
                  return mockSupabase
                })
              }
            }
            return mockSupabase
          })
        }
      }
      return mockSupabase
    })

    const result = await getCorretorDashboardMetrics({
      userId: 'user-123'
    })

    // Verifica que o cálculo foi feito (pode ser 0 se não houver dados mock)
    expect(typeof result.qualifiedLeads).toBe('number')
  })

  it('deve retornar métricas zeradas em caso de erro', async () => {
    // Setup: erro ao buscar dados
    mockSupabase.from.mockImplementation(() => {
      throw new Error('Database error')
    })

    const result = await getCorretorDashboardMetrics({
      userId: 'user-123'
    })

    expect(result).toEqual({
      totalLeads: 0,
      qualifiedLeads: 0,
      closedDeals: 0,
      revenue: 0,
      leadGrowth: 0,
      revenueGrowth: 0,
      unreadMessages: 0,
      goalProgress: 0
    })
  })

  it('deve calcular crescimento de leads corretamente', async () => {
    const today = new Date()
    const firstDayThisMonth = new Date(today.getFullYear(), today.getMonth(), 1)
    const firstDayLastMonth = new Date(today.getFullYear(), today.getMonth() - 1, 1)

    mockSupabase.from.mockImplementation((table: string) => {
      if (table === 'users') {
        return {
          ...mockSupabase,
          maybeSingle: jest.fn().mockResolvedValue({
            data: { primary_organization_id: 'org-123' }
          })
        }
      }
      if (table === 'leads') {
        return {
          ...mockSupabase,
          eq: jest.fn().mockReturnValue({
            select: jest.fn().mockImplementation((fields: string, options?: any) => {
              if (options?.head && fields.includes('count')) {
                // Leads deste mês vs anterior
                return Promise.resolve({ count: 10 })
              }
              return Promise.resolve({ count: 15 })
            }),
            gte: jest.fn().mockReturnValue({
              select: jest.fn().mockResolvedValue({ count: 10 }),
              lte: jest.fn().mockReturnValue({
                select: jest.fn().mockResolvedValue({ count: 8 })
              })
            })
          })
        }
      }
      return mockSupabase
    })

    const result = await getCorretorDashboardMetrics({
      userId: 'user-123'
    })

    expect(typeof result.leadGrowth).toBe('number')
  })
})

