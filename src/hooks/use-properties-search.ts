import { useState, useEffect, useCallback } from 'react'
import { useProperties } from './use-properties'

export interface PropertySearchFilters {
  // Busca de texto
  search?: string
  
  // Filtros básicos
  status?: string
  type?: string
  purpose?: string
  
  // Localização
  city?: string
  state?: string
  neighborhood?: string
  zipCode?: string
  
  // Filtros numéricos
  minPrice?: number
  maxPrice?: number
  minArea?: number
  maxArea?: number
  minBedrooms?: number
  maxBedrooms?: number
  minBathrooms?: number
  maxBathrooms?: number
  minParking?: number
  maxParking?: number
  
  // Ordenação
  sortBy?: string
  sortOrder?: 'asc' | 'desc'
}

export interface PropertySearchState {
  filters: PropertySearchFilters
  isLoading: boolean
  error: string | null
  results: any[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}

export function usePropertiesSearch() {
  const [filters, setFilters] = useState<PropertySearchFilters>({})
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [results, setResults] = useState<any[]>([])
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 12,
    total: 0,
    totalPages: 0
  })

  // Hook base para propriedades
  const { 
    properties, 
    isLoading: baseLoading, 
    error: baseError,
    pagination: basePagination,
    refetch 
  } = useProperties(filters, pagination.page, pagination.limit)

  // Atualizar resultados quando dados mudam
  useEffect(() => {
    if (properties) {
      setResults(properties)
      setPagination(basePagination)
    }
  }, [properties, basePagination])

  // Atualizar estados de loading e erro
  useEffect(() => {
    setIsLoading(baseLoading)
    setError(baseError)
  }, [baseLoading, baseError])

  // Função para atualizar filtros
  const updateFilters = useCallback((newFilters: Partial<PropertySearchFilters>) => {
    setFilters(prev => ({ ...prev, ...newFilters }))
    setPagination(prev => ({ ...prev, page: 1 })) // Reset para primeira página
  }, [])

  // Função para limpar filtros
  const clearFilters = useCallback(() => {
    setFilters({})
    setPagination(prev => ({ ...prev, page: 1 }))
  }, [])

  // Função para mudar página
  const changePage = useCallback((page: number) => {
    setPagination(prev => ({ ...prev, page }))
  }, [])

  // Função para mudar limite por página
  const changeLimit = useCallback((limit: number) => {
    setPagination(prev => ({ ...prev, limit, page: 1 }))
  }, [])

  // Função para buscar novamente
  const search = useCallback(() => {
    refetch()
  }, [refetch])

  return {
    // Estado
    filters,
    isLoading,
    error,
    results,
    pagination,
    
    // Ações
    updateFilters,
    clearFilters,
    changePage,
    changeLimit,
    search,
    
    // Helpers
    hasActiveFilters: Object.keys(filters).length > 0,
    canGoNext: pagination.page < pagination.totalPages,
    canGoPrev: pagination.page > 1
  }
}
