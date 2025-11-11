'use client'

import { useState, useEffect, useCallback } from 'react'

export interface PropertyMatch {
  id: string
  property_id: string
  lead_id: string
  match_score: number
  match_reasons: string[]
  score_breakdown: Record<string, number>
  status: 'suggested' | 'sent' | 'viewed' | 'interested' | 'rejected' | 'expired'
  feedback?: string
  rejection_reason?: string
  created_at: string
  sent_at?: string
  viewed_at?: string
  responded_at?: string
  expires_at: string
  
  // Dados relacionados
  properties?: {
    id: string
    title: string
    city: string
    state: string
    sale_price?: number
    rent_price?: number
    type: string
    purpose: string
    bedrooms: number
    bathrooms: number
    total_area?: number
  }
  
  leads?: {
    id: string
    full_name: string
    email: string
    phone_whatsapp: string
    search_objective: string
    property_type: string
    min_price?: number
    max_price?: number
    location_interest: string[]
    lead_score: number
    status: string
    specific_details?: string
  }
}

export interface PropertyMatchFilters {
  minScore?: number
  status?: string
  leadId?: string
  propertyId?: string
}

export interface PropertyMatchPagination {
  page: number
  limit: number
  total: number
  totalPages: number
}

interface UsePropertyMatchesReturn {
  matches: PropertyMatch[]
  pagination: PropertyMatchPagination | null
  isLoading: boolean
  error: string | null
  refetch: () => void
  setFilters: (filters: PropertyMatchFilters) => void
  setPage: (page: number) => void
  createMatch: (propertyId: string, leadId: string, score?: number) => Promise<PropertyMatch>
  updateMatch: (matchId: string, updates: Partial<PropertyMatch>) => Promise<PropertyMatch>
  deleteMatch: (matchId: string) => Promise<void>
  autoMatch: (propertyId?: string, leadId?: string, organizationId?: string) => Promise<PropertyMatch[]>
}

export function usePropertyMatches(
  propertyId?: string,
  initialFilters: PropertyMatchFilters = {},
  initialPage: number = 1,
  limit: number = 10
): UsePropertyMatchesReturn {
  const [matches, setMatches] = useState<PropertyMatch[]>([])
  const [pagination, setPagination] = useState<PropertyMatchPagination | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [filters, setFilters] = useState<PropertyMatchFilters>(initialFilters)
  const [page, setPage] = useState(initialPage)

  const fetchMatches = useCallback(async () => {
    setIsLoading(true)
    setError(null)

    try {
      // Construir query params
      const params = new URLSearchParams()
      params.append('page', page.toString())
      params.append('limit', limit.toString())

      // Filtros
      if (filters.minScore !== undefined) params.append('minScore', filters.minScore.toString())
      if (filters.status) params.append('status', filters.status)
      if (filters.leadId) params.append('leadId', filters.leadId)
      if (filters.propertyId) params.append('propertyId', filters.propertyId)

      // URL base
      let url = '/api/properties'
      if (propertyId) {
        url += `/${propertyId}/matches`
      } else {
        url += '/matches' // Para buscar todos os matches
      }

      const response = await fetch(`${url}?${params.toString()}`)

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || 'Erro ao buscar matches')
      }

      const data = await response.json()
      setMatches(data.matches || [])
      setPagination(data.pagination || null)

    } catch (err) {
      console.error('Erro ao buscar matches:', err)
      setError(err instanceof Error ? err.message : 'Erro desconhecido')
      setMatches([])
      setPagination(null)
    } finally {
      setIsLoading(false)
    }
  }, [propertyId, page, limit, filters])

  useEffect(() => {
    fetchMatches()
  }, [fetchMatches])

  const createMatch = useCallback(async (
    propertyId: string, 
    leadId: string, 
    score: number = 50
  ): Promise<PropertyMatch> => {
    try {
      const response = await fetch(`/api/properties/${propertyId}/matches`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          lead_id: leadId,
          match_score: score,
          match_reasons: ['Match manual'],
          score_breakdown: { manual: score }
        })
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || 'Erro ao criar match')
      }

      const data = await response.json()
      
      // Atualizar lista local
      setMatches(prev => [data.match, ...prev])
      
      return data.match
    } catch (err) {
      console.error('Erro ao criar match:', err)
      throw err
    }
  }, [])

  const updateMatch = useCallback(async (
    matchId: string, 
    updates: Partial<PropertyMatch>
  ): Promise<PropertyMatch> => {
    try {
      // Encontrar property_id do match
      const match = matches.find(m => m.id === matchId)
      if (!match) {
        throw new Error('Match não encontrado')
      }

      const response = await fetch(`/api/properties/${match.property_id}/matches/${matchId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updates)
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || 'Erro ao atualizar match')
      }

      const data = await response.json()
      
      // Atualizar lista local
      setMatches(prev => prev.map(m => m.id === matchId ? data.match : m))
      
      return data.match
    } catch (err) {
      console.error('Erro ao atualizar match:', err)
      throw err
    }
  }, [matches])

  const deleteMatch = useCallback(async (matchId: string): Promise<void> => {
    try {
      // Encontrar property_id do match
      const match = matches.find(m => m.id === matchId)
      if (!match) {
        throw new Error('Match não encontrado')
      }

      const response = await fetch(`/api/properties/${match.property_id}/matches/${matchId}`, {
        method: 'DELETE'
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || 'Erro ao deletar match')
      }

      // Atualizar lista local
      setMatches(prev => prev.filter(m => m.id !== matchId))
      
    } catch (err) {
      console.error('Erro ao deletar match:', err)
      throw err
    }
  }, [matches])

  const autoMatch = useCallback(async (
    propertyId?: string,
    leadId?: string,
    organizationId?: string
  ): Promise<PropertyMatch[]> => {
    try {
      const response = await fetch('/api/properties/auto-match', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          property_id: propertyId,
          lead_id: leadId,
          organization_id: organizationId,
          min_score: 50,
          max_matches: 10
        })
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || 'Erro ao fazer matching automático')
      }

      const data = await response.json()
      
      // Atualizar lista local
      setMatches(prev => [...data.matches, ...prev])
      
      return data.matches
    } catch (err) {
      console.error('Erro no matching automático:', err)
      throw err
    }
  }, [])

  return {
    matches,
    pagination,
    isLoading,
    error,
    refetch: fetchMatches,
    setFilters,
    setPage,
    createMatch,
    updateMatch,
    deleteMatch,
    autoMatch
  }
}
