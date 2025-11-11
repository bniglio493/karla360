'use client'

import { useState, useCallback } from 'react'

export interface GeneratedDescription {
  title: string
  description: string
  highlights: string[]
  features: string[]
  location: string
  price: string
  callToAction: string
}

export interface DescriptionOptions {
  type: 'full' | 'seo' | 'portal'
  portal?: string
  language?: string
}

interface UsePropertyDescriptionReturn {
  generateDescription: (propertyId: string, options?: DescriptionOptions) => Promise<GeneratedDescription>
  generateSEODescription: (propertyId: string) => Promise<string>
  generatePortalDescription: (propertyId: string, portal: string) => Promise<string>
  isLoading: boolean
  error: string | null
}

export function usePropertyDescription(): UsePropertyDescriptionReturn {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const generateDescription = useCallback(async (
    propertyId: string, 
    options: DescriptionOptions = { type: 'full' }
  ): Promise<GeneratedDescription> => {
    setIsLoading(true)
    setError(null)

    try {
      const response = await fetch(`/api/properties/${propertyId}/generate-description`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(options)
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || 'Erro ao gerar descrição')
      }

      const data = await response.json()
      return data.generated_description

    } catch (err) {
      console.error('Erro ao gerar descrição:', err)
      setError(err instanceof Error ? err.message : 'Erro desconhecido')
      throw err
    } finally {
      setIsLoading(false)
    }
  }, [])

  const generateSEODescription = useCallback(async (propertyId: string): Promise<string> => {
    setIsLoading(true)
    setError(null)

    try {
      const response = await fetch(`/api/properties/${propertyId}/generate-description`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ type: 'seo' })
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || 'Erro ao gerar descrição SEO')
      }

      const data = await response.json()
      return data.generated_description

    } catch (err) {
      console.error('Erro ao gerar descrição SEO:', err)
      setError(err instanceof Error ? err.message : 'Erro desconhecido')
      throw err
    } finally {
      setIsLoading(false)
    }
  }, [])

  const generatePortalDescription = useCallback(async (
    propertyId: string, 
    portal: string
  ): Promise<string> => {
    setIsLoading(true)
    setError(null)

    try {
      const response = await fetch(`/api/properties/${propertyId}/generate-description`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ type: 'portal', portal })
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || 'Erro ao gerar descrição para portal')
      }

      const data = await response.json()
      return data.generated_description

    } catch (err) {
      console.error('Erro ao gerar descrição para portal:', err)
      setError(err instanceof Error ? err.message : 'Erro desconhecido')
      throw err
    } finally {
      setIsLoading(false)
    }
  }, [])

  return {
    generateDescription,
    generateSEODescription,
    generatePortalDescription,
    isLoading,
    error
  }
}
