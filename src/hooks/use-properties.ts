'use client'

import { useState, useEffect, useCallback, useRef } from 'react'

export interface Property {
  id: string
  organization_id: string
  user_id: string
  
  // Informações básicas
  title: string
  description: string | null
  type: 'apartment' | 'house' | 'studio' | 'penthouse' | 'commercial' | 'land' | 'farm' | 'warehouse' | 'office'
  purpose: 'sale' | 'rent' | 'both'
  status: 'available' | 'reserved' | 'sold' | 'rented' | 'inactive'
  
  // Localização
  street: string | null
  number: string | null
  complement: string | null
  neighborhood: string | null
  city: string
  state: string
  zip_code: string | null
  country: string
  latitude: number | null
  longitude: number | null
  
  // Características
  bedrooms: number
  bathrooms: number
  suites: number
  parking_spaces: number
  total_area: number | null
  built_area: number | null
  
  // Valores
  currency: 'EUR' | 'BRL' | 'USD'
  sale_price: number | null
  rent_price: number | null
  condo_fee: number | null
  iptu: number | null
  
  // Features
  features: string[]
  
  // Metadata
  views_count: number
  favorites_count: number
  ai_description: string | null
  portal_integrations: Record<string, any>
  
  // Timestamps
  created_at: string
  updated_at: string
}

export interface PropertyFilters {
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

export interface PropertyPagination {
  page: number
  limit: number
  total: number
  totalPages: number
}

interface UsePropertiesReturn {
  properties: Property[]
  pagination: PropertyPagination | null
  isLoading: boolean
  error: string | null
  refetch: () => void
  setFilters: (filters: PropertyFilters) => void
  setPage: (page: number) => void
}

export function useProperties(
  initialFilters: PropertyFilters = {},
  initialPage: number = 1,
  limit: number = 10,
  enabled: boolean = true
): UsePropertiesReturn {
  const [properties, setProperties] = useState<Property[]>([])
  const [pagination, setPagination] = useState<PropertyPagination | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [filters, setFilters] = useState<PropertyFilters>(initialFilters)
  const [page, setPage] = useState(initialPage)

  const fetchProperties = useCallback(async () => {
    if (!enabled) {
      setIsLoading(false)
      return
    }

    setIsLoading(true)
    setError(null)

    try {
      const params = new URLSearchParams()
      params.append('page', page.toString())
      params.append('limit', limit.toString())

      if (filters.search) params.append('search', filters.search)
      if (filters.status) params.append('status', filters.status)
      if (filters.type) params.append('type', filters.type)
      if (filters.purpose) params.append('purpose', filters.purpose)
      if (filters.city) params.append('city', filters.city)
      if (filters.state) params.append('state', filters.state)
      if (filters.neighborhood) params.append('neighborhood', filters.neighborhood)
      if (filters.zipCode) params.append('zipCode', filters.zipCode)
      if (filters.minPrice !== undefined) params.append('minPrice', filters.minPrice.toString())
      if (filters.maxPrice !== undefined) params.append('maxPrice', filters.maxPrice.toString())
      if (filters.minArea !== undefined) params.append('minArea', filters.minArea.toString())
      if (filters.maxArea !== undefined) params.append('maxArea', filters.maxArea.toString())
      if (filters.minBedrooms !== undefined) params.append('minBedrooms', filters.minBedrooms.toString())
      if (filters.maxBedrooms !== undefined) params.append('maxBedrooms', filters.maxBedrooms.toString())
      if (filters.minBathrooms !== undefined) params.append('minBathrooms', filters.minBathrooms.toString())
      if (filters.maxBathrooms !== undefined) params.append('maxBathrooms', filters.maxBathrooms.toString())
      if (filters.minParking !== undefined) params.append('minParking', filters.minParking.toString())
      if (filters.maxParking !== undefined) params.append('maxParking', filters.maxParking.toString())
      if (filters.sortBy) params.append('sortBy', filters.sortBy)
      if (filters.sortOrder) params.append('sortOrder', filters.sortOrder)

      const response = await fetch(`/api/properties?${params.toString()}`, {
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        }
      })

      if (!response.ok) {
        const data = await response.json().catch(() => ({}))
        
        if (response.status === 401) {
          setProperties([])
          setPagination(null)
          setError(null)
          setIsLoading(false)
          return
        }
        
        throw new Error(data.error || 'Erro ao buscar propriedades')
      }

      const data = await response.json()
      setProperties(data.properties || [])
      setPagination(data.pagination || null)

    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro desconhecido')
      setProperties([])
      setPagination(null)
    } finally {
      setIsLoading(false)
    }
  }, [enabled, page, limit, filters])

  // Ref para rastrear se já fez fetch inicial
  const hasFetchedRef = useRef(false)
  const prevFiltersRef = useRef<string>('')
  
  useEffect(() => {
    if (!enabled) {
      hasFetchedRef.current = false
      return
    }
    
    // Serializar filters para comparação
    const filtersKey = JSON.stringify(filters)
    
    // Se já fez fetch e filters não mudou, não fazer novamente
    if (hasFetchedRef.current && prevFiltersRef.current === filtersKey) {
      return
    }
    
    // Se filters mudou ou é primeira vez, fazer fetch
    prevFiltersRef.current = filtersKey
    hasFetchedRef.current = true
    fetchProperties()
  }, [enabled, fetchProperties]) // fetchProperties já tem filters como dependência

  return {
    properties,
    pagination,
    isLoading,
    error,
    refetch: fetchProperties,
    setFilters,
    setPage
  }
}
