import { useState, useEffect, useCallback } from 'react'

export interface Contato {
  id: string
  name: string
  email: string
  phone: string
  source?: string
  tags?: string[]
  metadata?: Record<string, any>
  created_at: string
  updated_at: string
  is_active: boolean
  organization_id: string
  created_by: string
  updated_by: string
  last_contacted_at?: string
  avatar_url?: string
}

export interface CreateContatoData {
  name: string
  email: string
  phone: string
  source?: string
  tags?: string[]
  metadata?: Record<string, any>
}

export interface UpdateContatoData extends Partial<CreateContatoData> {
  is_active?: boolean
}

export interface ContatosResponse {
  data: Contato[]
  pagination: {
    page: number
    limit: number
    total: number
    pages: number
  }
}

export function useContatos() {
  const [contatos, setContatos] = useState<Contato[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 50,
    total: 0,
    pages: 0
  })

  // Buscar contatos
  const fetchContatos = useCallback(async (search = '', page = 1, limit = 50) => {
    setLoading(true)
    setError(null)

    try {
      const params = new URLSearchParams({
        search,
        page: page.toString(),
        limit: limit.toString()
      })

      const response = await fetch(`/api/contatos?${params}`)
      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || 'Erro ao buscar contatos')
      }

      setContatos(result.data)
      setPagination(result.pagination)
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro desconhecido'
      setError(errorMessage)
      console.error('Erro ao buscar contatos:', err)
    } finally {
      setLoading(false)
    }
  }, [])

  // Buscar contato por ID
  const fetchContato = useCallback(async (id: string): Promise<Contato | null> => {
    try {
      const response = await fetch(`/api/contatos/${id}`)
      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || 'Erro ao buscar contato')
      }

      return result.data
    } catch (err) {
      console.error('Erro ao buscar contato:', err)
      return null
    }
  }, [])

  // Criar contato
  const createContato = useCallback(async (data: CreateContatoData): Promise<Contato | null> => {
    setLoading(true)
    setError(null)

    try {
      const response = await fetch('/api/contatos', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || 'Erro ao criar contato')
      }

      // Atualizar lista local
      setContatos(prev => [result.data, ...prev])
      setPagination(prev => ({
        ...prev,
        total: prev.total + 1
      }))

      return result.data
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro desconhecido'
      setError(errorMessage)
      console.error('Erro ao criar contato:', err)
      return null
    } finally {
      setLoading(false)
    }
  }, [])

  // Atualizar contato
  const updateContato = useCallback(async (id: string, data: UpdateContatoData): Promise<Contato | null> => {
    setLoading(true)
    setError(null)

    try {
      const response = await fetch(`/api/contatos/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || 'Erro ao atualizar contato')
      }

      // Atualizar lista local
      setContatos(prev => 
        prev.map(contato => 
          contato.id === id ? result.data : contato
        )
      )

      return result.data
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro desconhecido'
      setError(errorMessage)
      console.error('Erro ao atualizar contato:', err)
      return null
    } finally {
      setLoading(false)
    }
  }, [])

  // Excluir contato
  const deleteContato = useCallback(async (id: string): Promise<boolean> => {
    setLoading(true)
    setError(null)

    try {
      const response = await fetch(`/api/contatos/${id}`, {
        method: 'DELETE',
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || 'Erro ao excluir contato')
      }

      // Atualizar lista local
      setContatos(prev => prev.filter(contato => contato.id !== id))
      setPagination(prev => ({
        ...prev,
        total: prev.total - 1
      }))

      return true
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro desconhecido'
      setError(errorMessage)
      console.error('Erro ao excluir contato:', err)
      return false
    } finally {
      setLoading(false)
    }
  }, [])

  // Buscar contatos na inicialização
  useEffect(() => {
    fetchContatos()
  }, [fetchContatos])

  return {
    contatos,
    loading,
    error,
    pagination,
    fetchContatos,
    fetchContato,
    createContato,
    updateContato,
    deleteContato,
    setError
  }
}
