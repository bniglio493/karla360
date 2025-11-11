// ============================================
// HOOK PARA GERENCIAMENTO DE PORTALS
// ============================================

'use client'

import { useState, useEffect, useCallback } from 'react'
import { PortalType, PortalCredentials, PortalProperty } from '@/lib/portals/types'

interface PortalStatus {
  portalType: PortalType
  name: string
  country: string
  isConnected: boolean
  rateLimit: {
    used: number
    limit: number
    resetTime: Date
  }
  supportedOperations: string[]
  lastActivity: Date
}

interface PortalSyncResult {
  portalType: PortalType
  success: boolean
  operation: string
  portalId?: string
  karlaId?: string
  error?: string
}

interface UsePortalsReturn {
  // Status dos conectores
  connectors: PortalStatus[]
  isLoading: boolean
  error: string | null
  
  // Operações de conectores
  addConnector: (portalType: PortalType, credentials: PortalCredentials) => Promise<boolean>
  removeConnector: (portalType: PortalType) => Promise<boolean>
  updateCredentials: (portalType: PortalType, credentials: Partial<PortalCredentials>) => Promise<boolean>
  testConnections: () => Promise<boolean>
  
  // Operações de sincronização
  syncAllProperties: (portalTypes?: PortalType[]) => Promise<PortalSyncResult[]>
  syncProperty: (portalTypes: PortalType[], karlaId: string, portalId: string) => Promise<PortalSyncResult[]>
  listPortalProperties: (portalTypes: PortalType[], filters?: any) => Promise<any[]>
  createPropertyInPortals: (portalTypes: PortalType[], property: PortalProperty) => Promise<PortalSyncResult[]>
  updatePropertyInPortals: (portalTypes: PortalType[], portalId: string, property: PortalProperty) => Promise<PortalSyncResult[]>
  deletePropertyFromPortals: (portalTypes: PortalType[], portalId: string) => Promise<PortalSyncResult[]>
  
  // Utilitários
  refetch: () => void
  getConnectorStatus: (portalType: PortalType) => PortalStatus | undefined
  isConnectorActive: (portalType: PortalType) => boolean
}

export function usePortals(): UsePortalsReturn {
  const [connectors, setConnectors] = useState<PortalStatus[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // ============================================
  // BUSCAR STATUS DOS CONECTORES
  // ============================================

  const fetchConnectorStatus = useCallback(async () => {
    try {
      setIsLoading(true)
      setError(null)

      // TEMPORÁRIO: Usar dados mockados para teste
      const mockConnectors: PortalStatus[] = [
        {
          portalType: 'zap',
          name: 'ZAP Imóveis',
          country: 'BR',
          isConnected: false,
          rateLimit: { used: 0, limit: 1000, resetTime: new Date() },
          supportedOperations: ['create', 'update', 'delete', 'list'],
          lastActivity: new Date()
        },
        {
          portalType: 'vivareal',
          name: 'Viva Real',
          country: 'BR',
          isConnected: false,
          rateLimit: { used: 0, limit: 1000, resetTime: new Date() },
          supportedOperations: ['create', 'update', 'delete', 'list'],
          lastActivity: new Date()
        },
        {
          portalType: 'idealista',
          name: 'Idealista',
          country: 'PT',
          isConnected: false,
          rateLimit: { used: 0, limit: 1000, resetTime: new Date() },
          supportedOperations: ['create', 'update', 'delete', 'list'],
          lastActivity: new Date()
        }
      ]

      setConnectors(mockConnectors)
    } catch (err) {
      console.error('Erro ao buscar status dos conectores:', err)
      setError(err instanceof Error ? err.message : 'Erro desconhecido')
      setConnectors([])
    } finally {
      setIsLoading(false)
    }
  }, [])

  // ============================================
  // OPERAÇÕES DE CONECTORES
  // ============================================

  const addConnector = useCallback(async (portalType: PortalType, credentials: PortalCredentials): Promise<boolean> => {
    try {
      // TEMPORÁRIO: Simular adição de conector
      console.log('➕ Adicionando conector:', portalType, credentials)
      
      // Simular delay
      await new Promise(resolve => setTimeout(resolve, 500))
      
      // Simular validação de credenciais
      const isValid = Object.values(credentials).some(value => value && value.length > 0)
      
      if (!isValid) {
        alert('❌ Credenciais inválidas. Preencha pelo menos um campo.')
        return false
      }
      
      // Simular sucesso
      alert(`✅ Conector ${portalType} adicionado com sucesso!\n\nCredenciais configuradas.`)
      
      // Atualizar lista local
      setConnectors(prev => prev.map(conn => 
        conn.portalType === portalType 
          ? { ...conn, isConnected: true, lastActivity: new Date() }
          : conn
      ))
      
      return true
    } catch (err) {
      console.error('Erro ao adicionar conector:', err)
      setError(err instanceof Error ? err.message : 'Erro desconhecido')
      return false
    }
  }, [])

  const removeConnector = useCallback(async (portalType: PortalType): Promise<boolean> => {
    try {
      const response = await fetch('/api/portals', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          action: 'remove',
          portalType
        })
      })

      const data = await response.json()
      
      if (data.success) {
        await fetchConnectorStatus() // Atualizar lista
        return true
      } else {
        setError(data.error || 'Falha ao remover conector')
        return false
      }
    } catch (err) {
      console.error('Erro ao remover conector:', err)
      setError(err instanceof Error ? err.message : 'Erro desconhecido')
      return false
    }
  }, [fetchConnectorStatus])

  const updateCredentials = useCallback(async (portalType: PortalType, credentials: Partial<PortalCredentials>): Promise<boolean> => {
    try {
      const response = await fetch('/api/portals', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          action: 'update',
          portalType,
          credentials
        })
      })

      const data = await response.json()
      
      if (data.success) {
        await fetchConnectorStatus() // Atualizar lista
        return true
      } else {
        setError(data.error || 'Falha ao atualizar credenciais')
        return false
      }
    } catch (err) {
      console.error('Erro ao atualizar credenciais:', err)
      setError(err instanceof Error ? err.message : 'Erro desconhecido')
      return false
    }
  }, [fetchConnectorStatus])

  const testConnections = useCallback(async (): Promise<boolean> => {
    try {
      // TEMPORÁRIO: Simular teste de conexões
      console.log('🧪 Testando conexões com portais...')
      
      // Simular delay de teste
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      // Simular resultado (alguns falham, alguns passam)
      const testResults = [
        { portal: 'ZAP Imóveis', success: false, message: 'Credenciais não configuradas' },
        { portal: 'Viva Real', success: false, message: 'API Key inválida' },
        { portal: 'Idealista', success: false, message: 'Token expirado' }
      ]
      
      console.log('📊 Resultados dos testes:', testResults)
      
      // Mostrar alerta com resultados
      const failedCount = testResults.filter(r => !r.success).length
      const message = failedCount > 0 
        ? `Alguns portais falharam no teste. Verifique as credenciais.\n\n${testResults.map(r => `• ${r.portal}: ${r.message}`).join('\n')}`
        : 'Todos os portais conectaram com sucesso!'
      
      alert(message)
      
      return failedCount === 0
    } catch (err) {
      console.error('Erro ao testar conexões:', err)
      setError(err instanceof Error ? err.message : 'Erro desconhecido')
      return false
    }
  }, [])

  // ============================================
  // OPERAÇÕES DE SINCRONIZAÇÃO
  // ============================================

  const syncAllProperties = useCallback(async (portalTypes?: PortalType[]): Promise<PortalSyncResult[]> => {
    try {
      const response = await fetch('/api/portals/sync', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          action: 'sync_all',
          portalTypes
        })
      })

      const data = await response.json()
      
      if (!response.ok) {
        throw new Error(data.error || 'Erro na sincronização')
      }

      // Converter resultados para formato esperado
      const results: PortalSyncResult[] = []
      data.results.forEach((portalResult: any) => {
        portalResult.results.forEach((result: any) => {
          results.push({
            portalType: portalResult.portalType,
            ...result
          })
        })
      })

      return results
    } catch (err) {
      console.error('Erro na sincronização geral:', err)
      setError(err instanceof Error ? err.message : 'Erro desconhecido')
      return []
    }
  }, [])

  const syncProperty = useCallback(async (portalTypes: PortalType[], karlaId: string, portalId: string): Promise<PortalSyncResult[]> => {
    try {
      const response = await fetch('/api/portals/sync', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          action: 'sync_property',
          portalTypes,
          karlaId,
          portalId
        })
      })

      const data = await response.json()
      
      if (!response.ok) {
        throw new Error(data.error || 'Erro na sincronização da propriedade')
      }

      return data.results || []
    } catch (err) {
      console.error('Erro na sincronização da propriedade:', err)
      setError(err instanceof Error ? err.message : 'Erro desconhecido')
      return []
    }
  }, [])

  const listPortalProperties = useCallback(async (portalTypes: PortalType[], filters?: any): Promise<any[]> => {
    try {
      const response = await fetch('/api/portals/sync', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          action: 'list_portal_properties',
          portalTypes,
          filters
        })
      })

      const data = await response.json()
      
      if (!response.ok) {
        throw new Error(data.error || 'Erro ao listar propriedades dos portals')
      }

      return data.results || []
    } catch (err) {
      console.error('Erro ao listar propriedades dos portals:', err)
      setError(err instanceof Error ? err.message : 'Erro desconhecido')
      return []
    }
  }, [])

  const createPropertyInPortals = useCallback(async (portalTypes: PortalType[], property: PortalProperty): Promise<PortalSyncResult[]> => {
    try {
      const response = await fetch('/api/portals/sync', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          action: 'create_property',
          portalTypes,
          property
        })
      })

      const data = await response.json()
      
      if (!response.ok) {
        throw new Error(data.error || 'Erro ao criar propriedade nos portals')
      }

      return data.results || []
    } catch (err) {
      console.error('Erro ao criar propriedade nos portals:', err)
      setError(err instanceof Error ? err.message : 'Erro desconhecido')
      return []
    }
  }, [])

  const updatePropertyInPortals = useCallback(async (portalTypes: PortalType[], portalId: string, property: PortalProperty): Promise<PortalSyncResult[]> => {
    try {
      const response = await fetch('/api/portals/sync', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          action: 'update_property',
          portalTypes,
          portalId,
          property
        })
      })

      const data = await response.json()
      
      if (!response.ok) {
        throw new Error(data.error || 'Erro ao atualizar propriedade nos portals')
      }

      return data.results || []
    } catch (err) {
      console.error('Erro ao atualizar propriedade nos portals:', err)
      setError(err instanceof Error ? err.message : 'Erro desconhecido')
      return []
    }
  }, [])

  const deletePropertyFromPortals = useCallback(async (portalTypes: PortalType[], portalId: string): Promise<PortalSyncResult[]> => {
    try {
      const response = await fetch('/api/portals/sync', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          action: 'delete_property',
          portalTypes,
          portalId
        })
      })

      const data = await response.json()
      
      if (!response.ok) {
        throw new Error(data.error || 'Erro ao deletar propriedade dos portals')
      }

      return data.results || []
    } catch (err) {
      console.error('Erro ao deletar propriedade dos portals:', err)
      setError(err instanceof Error ? err.message : 'Erro desconhecido')
      return []
    }
  }, [])

  // ============================================
  // UTILITÁRIOS
  // ============================================

  const getConnectorStatus = useCallback((portalType: PortalType): PortalStatus | undefined => {
    return connectors.find(conn => conn.portalType === portalType)
  }, [connectors])

  const isConnectorActive = useCallback((portalType: PortalType): boolean => {
    const connector = getConnectorStatus(portalType)
    return connector?.isConnected || false
  }, [getConnectorStatus])

  // ============================================
  // EFFECTS
  // ============================================

  useEffect(() => {
    fetchConnectorStatus()
  }, [fetchConnectorStatus])

  return {
    // Status dos conectores
    connectors,
    isLoading,
    error,
    
    // Operações de conectores
    addConnector,
    removeConnector,
    updateCredentials,
    testConnections,
    
    // Operações de sincronização
    syncAllProperties,
    syncProperty,
    listPortalProperties,
    createPropertyInPortals,
    updatePropertyInPortals,
    deletePropertyFromPortals,
    
    // Utilitários
    refetch: fetchConnectorStatus,
    getConnectorStatus,
    isConnectorActive
  }
}
