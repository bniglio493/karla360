'use client'

import { useState } from 'react'

export interface PropertyImage {
  id: string
  property_id: string
  url: string
  storage_path: string
  filename: string
  size: number
  width: number | null
  height: number | null
  format: string
  is_cover: boolean
  order_index: number
  created_at: string
}

interface UsePropertyImagesReturn {
  images: PropertyImage[]
  isLoading: boolean
  isUploading: boolean
  isDeleting: boolean
  error: string | null
  uploadImages: (propertyId: string, files: File[]) => Promise<boolean>
  deleteImage: (propertyId: string, imageId: string) => Promise<boolean>
  setCoverImage: (propertyId: string, imageId: string) => Promise<boolean>
  reorderImages: (propertyId: string, imageOrders: { id: string; order_index: number }[]) => Promise<boolean>
  fetchImages: (propertyId: string) => Promise<void>
}

export function usePropertyImages(): UsePropertyImagesReturn {
  const [images, setImages] = useState<PropertyImage[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchImages = async (propertyId: string) => {
    setIsLoading(true)
    setError(null)

    try {
      // Removido log excessivo
      const response = await fetch(`/api/properties/${propertyId}/images`)

      if (!response.ok) {
        const data = await response.json()
        console.error('❌ [usePropertyImages] Erro na resposta:', data)
        throw new Error(data.error || 'Erro ao buscar imagens')
      }

      const data = await response.json()
      // Removidos logs excessivos
      
      setImages(data.images || [])

    } catch (err) {
      console.error('❌ [usePropertyImages] Erro ao buscar imagens:', err)
      setError(err instanceof Error ? err.message : 'Erro desconhecido')
      setImages([])
    } finally {
      setIsLoading(false)
    }
  }

  const uploadImages = async (propertyId: string, files: File[]): Promise<boolean> => {
    setIsUploading(true)
    setError(null)

    try {
      const formData = new FormData()
      files.forEach(file => {
        formData.append('images', file)
      })

      const response = await fetch(`/api/properties/${propertyId}/images`, {
        method: 'POST',
        body: formData
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || 'Erro ao fazer upload')
      }

      const data = await response.json()
      
      // Atualizar lista de imagens
      await fetchImages(propertyId)

      // Retornar se teve algum erro
      if (data.failed > 0) {
        setError(`${data.uploaded} enviadas, ${data.failed} falharam`)
      }

      return true

    } catch (err) {
      console.error('Erro ao fazer upload:', err)
      setError(err instanceof Error ? err.message : 'Erro desconhecido')
      return false
    } finally {
      setIsUploading(false)
    }
  }

  const deleteImage = async (propertyId: string, imageId: string): Promise<boolean> => {
    setIsDeleting(true)
    setError(null)

    try {
      const response = await fetch(`/api/properties/${propertyId}/images/${imageId}`, {
        method: 'DELETE'
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || 'Erro ao deletar imagem')
      }

      // Remover imagem do estado local
      setImages(prev => prev.filter(img => img.id !== imageId))

      return true

    } catch (err) {
      console.error('Erro ao deletar imagem:', err)
      setError(err instanceof Error ? err.message : 'Erro desconhecido')
      return false
    } finally {
      setIsDeleting(false)
    }
  }

  const setCoverImage = async (propertyId: string, imageId: string): Promise<boolean> => {
    setError(null)

    try {
      const response = await fetch(`/api/properties/${propertyId}/images/${imageId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ is_cover: true })
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || 'Erro ao definir capa')
      }

      // Atualizar estado local
      setImages(prev => prev.map(img => ({
        ...img,
        is_cover: img.id === imageId
      })))

      return true

    } catch (err) {
      console.error('Erro ao definir capa:', err)
      setError(err instanceof Error ? err.message : 'Erro desconhecido')
      return false
    }
  }

  const reorderImages = async (
    propertyId: string,
    imageOrders: { id: string; order_index: number }[]
  ): Promise<boolean> => {
    setError(null)

    try {
      const response = await fetch(`/api/properties/${propertyId}/images/reorder`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ imageOrders })
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || 'Erro ao reordenar imagens')
      }

      const data = await response.json()
      setImages(data.images || [])

      return true

    } catch (err) {
      console.error('Erro ao reordenar imagens:', err)
      setError(err instanceof Error ? err.message : 'Erro desconhecido')
      return false
    }
  }

  return {
    images,
    isLoading,
    isUploading,
    isDeleting,
    error,
    uploadImages,
    deleteImage,
    setCoverImage,
    reorderImages,
    fetchImages
  }
}

