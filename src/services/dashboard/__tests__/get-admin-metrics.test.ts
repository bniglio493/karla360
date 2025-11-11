/**
 * Testes unitários para get-admin-metrics.ts (Dashboard Admin)
 */

import { getAdminDashboardMetrics } from '../get-admin-metrics'
import { createClient } from '@/lib/supabase/client'

// Mock do Supabase
jest.mock('@/lib/supabase/client', () => ({
  createClient: jest.fn()
}))

describe('getAdminDashboardMetrics', () => {
  let mockSupabase: any

  beforeEach(() => {
    mockSupabase = {
      from: jest.fn(() => mockSupabase),
      select: jest.fn(() => mockSupabase),
      eq: jest.fn(() => mockSupabase),
      gte: jest.fn(() => mockSupabase),
      lte: jest.fn(() => mockSupabase),
      lt: jest.fn(() => mockSupabase),
      in: jest.fn(() => mockSupabase),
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

  it('deve retornar métricas com dados básicos', async () => {
    // Setup: dados mínimos
    mockSupabase.from.mockImplementation((table: string) => {
      if (table === 'subscriptions') {
        return {
          ...mockSupabase,
          eq: jest.fn().mockReturnValue({
            select: jest.fn().mockResolvedValue({
              data: [
                { plan_type: 'CORRETOR_BASIC', status: 'active' },
                { plan_type: 'IMOBILIARIA_STARTER', status: 'active' }
              ]
            })
          })
        }
      }
      if (table === 'users' || table === 'messages' || table === 'leads' || table === 'properties') {
        return {
          ...mockSupabase,
          eq: jest.fn().mockReturnValue({
            select: jest.fn().mockResolvedValue({
              count: 10,
              data: []
            }),
            gte: jest.fn().mockReturnValue({
              select: jest.fn().mockResolvedValue({
                count: 5
              })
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
                { role: 'AGENT' },
                { role: 'ADMIN' }
              ]
            })
          })
        }
      }
      return mockSupabase
    })

    const result = await getAdminDashboardMetrics({})

    expect(result).toHaveProperty('revenue')
    expect(result).toHaveProperty('users')
    expect(result).toHaveProperty('usage')
    expect(result).toHaveProperty('performance')
    expect(result).toHaveProperty('monthlyTrends')
    expect(result).toHaveProperty('topFeatures')
  })

  it('deve calcular receita por plano corretamente', async () => {
    mockSupabase.from.mockImplementation((table: string) => {
      if (table === 'subscriptions') {
        return {
          ...mockSupabase,
          eq: jest.fn().mockReturnValue({
            select: jest.fn().mockResolvedValue({
              data: [
                { plan_type: 'CORRETOR_BASIC', status: 'active', organization_id: 'org-1' },
                { plan_type: 'CORRETOR_PRO', status: 'active', organization_id: 'org-2' },
                { plan_type: 'IMOBILIARIA_STARTER', status: 'active', organization_id: 'org-3' }
              ]
            })
          })
        }
      }
      // Mock para outras tabelas
      return {
        ...mockSupabase,
        eq: jest.fn().mockReturnValue({
          select: jest.fn().mockResolvedValue({ count: 0, data: [] }),
          gte: jest.fn().mockReturnValue({
            select: jest.fn().mockResolvedValue({ count: 0 })
          })
        })
      }
    })

    const result = await getAdminDashboardMetrics({})

    expect(result.revenue.byPlan).toHaveProperty('CORRETOR')
    expect(result.revenue.byPlan).toHaveProperty('IMOBILIARIA')
    expect(result.revenue.byPlan).toHaveProperty('BROKER')
  })

  it('deve retornar métricas zeradas em caso de erro', async () => {
    mockSupabase.from.mockImplementation(() => {
      throw new Error('Database error')
    })

    const result = await getAdminDashboardMetrics({})

    expect(result.revenue.total).toBe(0)
    expect(result.users.total).toBe(0)
    expect(result.usage.totalMessages).toBe(0)
  })

  it('deve calcular tendências mensais', async () => {
    const mockData: any = {
      leads: { count: 10 },
      messages: { count: 20 },
      users: { count: 5 }
    }

    mockSupabase.from.mockImplementation((table: string) => {
      if (table === 'subscriptions') {
        return {
          ...mockSupabase,
          eq: jest.fn().mockReturnValue({
            select: jest.fn().mockResolvedValue({ data: [] })
          })
        }
      }
      return {
        ...mockSupabase,
        eq: jest.fn().mockReturnValue({
          select: jest.fn().mockResolvedValue(mockData),
          gte: jest.fn().mockReturnValue({
            select: jest.fn().mockResolvedValue(mockData),
            lt: jest.fn().mockReturnValue({
              select: jest.fn().mockResolvedValue(mockData)
            })
          })
        })
      }
    })

    const result = await getAdminDashboardMetrics({})

    expect(Array.isArray(result.monthlyTrends)).toBe(true)
    expect(result.monthlyTrends.length).toBeGreaterThan(0)
  })
})

