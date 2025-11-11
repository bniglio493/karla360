'use client'

import { useState, useEffect, useCallback } from 'react'
import { Property } from './use-properties'

export interface PropertyImage {
  id: string
  url: string
  filename: string
  is_cover: boolean
  order_index: number
  created_at: string
}

export interface PropertyDetails extends Property {
  property_images?: PropertyImage[]
}

interface UsePropertyDetailsReturn {
  property: PropertyDetails | null
  isLoading: boolean
  error: string | null
  refetch: () => void
}

export function usePropertyDetails(propertyId: string | null): UsePropertyDetailsReturn {
  const [property, setProperty] = useState<PropertyDetails | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchProperty = useCallback(async () => {
    if (!propertyId) {
      setProperty(null)
      setIsLoading(false)
      return
    }

    setIsLoading(true)
    setError(null)

    try {
      const response = await fetch(`/api/properties/${propertyId}`)

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || 'Erro ao buscar propriedade')
      }

      const data = await response.json()
      setProperty(data.property)

    } catch (err) {
      console.error('Erro ao buscar propriedade:', err)
      setError(err instanceof Error ? err.message : 'Erro desconhecido')
      setProperty(null)
    } finally {
      setIsLoading(false)
    }
  }, [propertyId])

  useEffect(() => {
    fetchProperty()
  }, [fetchProperty])

  return {
    property,
    isLoading,
    error,
    refetch: fetchProperty
  }
}

