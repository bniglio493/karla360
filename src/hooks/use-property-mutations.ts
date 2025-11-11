'use client'

import { useState } from 'react'
import { Property } from './use-properties'

export interface CreatePropertyInput {
  // Obrigatórios
  title: string
  city: string
  state: string
  type: 'apartment' | 'house' | 'studio' | 'penthouse' | 'commercial' | 'land' | 'farm' | 'warehouse' | 'office'
  purpose: 'sale' | 'rent' | 'both'
  
  // Opcionais
  description?: string
  status?: 'available' | 'reserved' | 'sold' | 'rented' | 'inactive'
  street?: string
  number?: string
  complement?: string
  neighborhood?: string
  zip_code?: string
  country?: string
  latitude?: number
  longitude?: number
  bedrooms?: number
  bathrooms?: number
  suites?: number
  parking_spaces?: number
  total_area?: number
  built_area?: number
  currency?: 'EUR' | 'BRL' | 'USD'
  sale_price?: number
  rent_price?: number
  condo_fee?: number
  iptu?: number
  features?: string[]
  ai_description?: string
  portal_integrations?: Record<string, any>
}

export interface UpdatePropertyInput extends Partial<CreatePropertyInput> {
  // Todos os campos são opcionais para update
}

interface UsePropertyMutationsReturn {
  createProperty: (input: CreatePropertyInput) => Promise<Property | null>
  updateProperty: (id: string, input: UpdatePropertyInput) => Promise<Property | null>
  deleteProperty: (id: string) => Promise<boolean>
  isCreating: boolean
  isUpdating: boolean
  isDeleting: boolean
  error: string | null
}

export function usePropertyMutations(): UsePropertyMutationsReturn {
  const [isCreating, setIsCreating] = useState(false)
  const [isUpdating, setIsUpdating] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const createProperty = async (input: CreatePropertyInput): Promise<Property | null> => {
    setIsCreating(true)
    setError(null)

    try {
      const response = await fetch('/api/properties', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(input)
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || 'Erro ao criar propriedade')
      }

      const data = await response.json()
      return data.property

    } catch (err) {
      console.error('Erro ao criar propriedade:', err)
      setError(err instanceof Error ? err.message : 'Erro desconhecido')
      return null
    } finally {
      setIsCreating(false)
    }
  }

  const updateProperty = async (
    id: string,
    input: UpdatePropertyInput
  ): Promise<Property | null> => {
    setIsUpdating(true)
    setError(null)

    try {
      const response = await fetch(`/api/properties/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(input)
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || 'Erro ao atualizar propriedade')
      }

      const data = await response.json()
      return data.property

    } catch (err) {
      console.error('Erro ao atualizar propriedade:', err)
      setError(err instanceof Error ? err.message : 'Erro desconhecido')
      return null
    } finally {
      setIsUpdating(false)
    }
  }

  const deleteProperty = async (id: string): Promise<boolean> => {
    setIsDeleting(true)
    setError(null)

    try {
      const response = await fetch(`/api/properties/${id}`, {
        method: 'DELETE'
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || 'Erro ao deletar propriedade')
      }

      return true

    } catch (err) {
      console.error('Erro ao deletar propriedade:', err)
      setError(err instanceof Error ? err.message : 'Erro desconhecido')
      return false
    } finally {
      setIsDeleting(false)
    }
  }

  return {
    createProperty,
    updateProperty,
    deleteProperty,
    isCreating,
    isUpdating,
    isDeleting,
    error
  }
}

