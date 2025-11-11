'use client'

import { useState, useMemo, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/hooks/use-auth'
import { createClient } from '@/lib/supabase/client'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { 
  Home, 
  Plus, 
  Search, 
  Filter, 
  MapPin, 
  Bed, 
  Bath, 
  Square, 
  DollarSign,
  Eye,
  Edit,
  Trash2,
  Heart,
  Share2,
  Calendar,
  Users,
  Star,
  MoreHorizontal,
  Grid,
  List,
  SortAsc,
  SortDesc,
  Loader2,
  Globe,
  RefreshCw,
  Settings,
  ExternalLink,
  X
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useProperties } from '@/hooks/use-properties'
import { usePortals } from '@/hooks/use-portals'
import { PropertyMatchesList } from '@/components/properties/PropertyMatchesList'
import { PropertyModal } from '@/components/properties/property-modal'
import toast from 'react-hot-toast'

// Mock data removido - agora usa dados reais do banco
const propertiesMock = [
  {
    id: '1',
    title: 'Apartamento 3 quartos - Vila Madalena',
    address: 'Rua Harmonia, 123 - Vila Madalena, São Paulo - SP',
    price: 850000,
    pricePerM2: 12500,
    area: 68,
    bedrooms: 3,
    bathrooms: 2,
    parking: 1,
    images: ['/api/placeholder/400/300'],
    status: 'available',
    type: 'apartment',
    listingDate: '2024-01-15',
    views: 156,
    favorites: 23,
    agent: 'Ana Silva',
    description: 'Apartamento moderno com 3 quartos, 2 banheiros, sala ampla e varanda. Localizado em prédio novo com portaria 24h, academia e piscina.',
    features: ['Portaria 24h', 'Academia', 'Piscina', 'Varanda', 'Churrasqueira'],
    coordinates: { lat: -23.5505, lng: -46.6333 }
  },
  {
    id: '2',
    title: 'Casa 4 quartos - Jardins',
    address: 'Rua Bela Cintra, 456 - Jardins, São Paulo - SP',
    price: 1200000,
    pricePerM2: 15000,
    area: 80,
    bedrooms: 4,
    bathrooms: 3,
    parking: 2,
    images: ['/api/placeholder/400/300'],
    status: 'pending',
    type: 'house',
    listingDate: '2024-01-10',
    views: 89,
    favorites: 12,
    agent: 'Carlos Santos',
    description: 'Casa espaçosa com 4 quartos, 3 banheiros, jardim e garagem para 2 carros. Ideal para famílias grandes.',
    features: ['Jardim', 'Garagem', 'Churrasqueira', 'Área de serviço', 'Quintal'],
    coordinates: { lat: -23.5615, lng: -46.6565 }
  },
  {
    id: '3',
    title: 'Studio - Centro',
    address: 'Rua Augusta, 789 - Centro, São Paulo - SP',
    price: 350000,
    pricePerM2: 17500,
    area: 20,
    bedrooms: 0,
    bathrooms: 1,
    parking: 0,
    images: ['/api/placeholder/400/300'],
    status: 'sold',
    type: 'studio',
    listingDate: '2024-01-05',
    views: 234,
    favorites: 45,
    agent: 'Maria Costa',
    description: 'Studio moderno no centro da cidade, próximo ao metrô e com fácil acesso a tudo.',
    features: ['Próximo ao metrô', 'Mobiliado', 'Ar condicionado', 'Internet inclusa'],
    coordinates: { lat: -23.5505, lng: -46.6333 }
  },
  {
    id: '4',
    title: 'Cobertura 3 quartos - Itaim Bibi',
    address: 'Av. Faria Lima, 1000 - Itaim Bibi, São Paulo - SP',
    price: 1500000,
    pricePerM2: 20000,
    area: 75,
    bedrooms: 3,
    bathrooms: 3,
    parking: 2,
    images: ['/api/placeholder/400/300'],
    status: 'available',
    type: 'penthouse',
    listingDate: '2024-01-20',
    views: 67,
    favorites: 8,
    agent: 'João Lima',
    description: 'Cobertura luxuosa com vista panorâmica, 3 quartos, 3 banheiros e terraço privativo.',
    features: ['Terraço privativo', 'Vista panorâmica', 'Portaria 24h', 'Academia', 'Piscina'],
    coordinates: { lat: -23.5615, lng: -46.6565 }
  }
]

const propertyTypes = [
  { value: 'all', label: 'Todos' },
  { value: 'apartment', label: 'Apartamento' },
  { value: 'house', label: 'Casa' },
  { value: 'studio', label: 'Studio' },
  { value: 'penthouse', label: 'Cobertura' },
  { value: 'commercial', label: 'Comercial' }
]

const propertyStatus = [
  { value: 'all', label: 'Todos' },
  { value: 'available', label: 'Disponível' },
  { value: 'pending', label: 'Pendente' },
  { value: 'sold', label: 'Vendido' },
  { value: 'rented', label: 'Alugado' }
]

const getStatusColor = (status: string) => {
  switch (status) {
    case 'available':
      return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
    case 'pending':
      return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
    case 'sold':
      return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
    case 'rented':
      return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200'
    default:
      return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200'
  }
}

const getTypeIcon = (type: string) => {
  switch (type) {
    case 'apartment':
      return <Home className="h-4 w-4" />
    case 'house':
      return <Home className="h-4 w-4" />
    case 'studio':
      return <Home className="h-4 w-4" />
    case 'penthouse':
      return <Home className="h-4 w-4" />
    case 'commercial':
      return <Home className="h-4 w-4" />
    default:
      return <Home className="h-4 w-4" />
  }
}

export default function PropertiesPage() {
  const router = useRouter()
  const { user, loading: authLoading } = useAuth()
  
  // TODOS os hooks devem ser chamados ANTES de qualquer return condicional
  const [view, setView] = useState<'grid' | 'list'>('grid')
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedType, setSelectedType] = useState('all')
  const [selectedStatus, setSelectedStatus] = useState('all')
  const [sortBy, setSortBy] = useState('created_at')
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc')
  const [minPrice, setMinPrice] = useState<string>('')
  const [maxPrice, setMaxPrice] = useState<string>('')
  const [selectedProperty, setSelectedProperty] = useState<string | null>(null)
  const [showMatches, setShowMatches] = useState(false)
  const [showModal, setShowModal] = useState(false)
  const [editingProperty, setEditingProperty] = useState<any | null>(null)
  const [showFilterModal, setShowFilterModal] = useState(false) // Modal de filtros

  // Ref para comparar valores anteriores e evitar recriações desnecessárias
  const prevFiltersRef = useRef<{
    search?: string
    type?: string
    status?: string
    sortBy: string
    sortOrder: 'asc' | 'desc'
    minPrice?: number
    maxPrice?: number
  }>({
    sortBy: 'created_at',
    sortOrder: 'desc'
  })

  // Memorizar filtros para evitar re-renders infinitos
  const filters = useMemo(() => {
    const minPriceNum = minPrice && minPrice.trim() !== '' ? Number(minPrice) : undefined
    const maxPriceNum = maxPrice && maxPrice.trim() !== '' ? Number(maxPrice) : undefined
    
    const newFilters = {
      search: searchTerm || undefined,
      type: selectedType !== 'all' ? selectedType : undefined,
      status: selectedStatus !== 'all' ? selectedStatus : undefined,
      sortBy,
      sortOrder,
      minPrice: minPriceNum,
      maxPrice: maxPriceNum
    }
    
    // Comparar com valores anteriores para evitar recriações desnecessárias
    const prev = prevFiltersRef.current
    if (
      prev.search === newFilters.search &&
      prev.type === newFilters.type &&
      prev.status === newFilters.status &&
      prev.sortBy === newFilters.sortBy &&
      prev.sortOrder === newFilters.sortOrder &&
      prev.minPrice === newFilters.minPrice &&
      prev.maxPrice === newFilters.maxPrice
    ) {
      // Retornar objeto anterior se nada mudou (mesma referência)
      return prevFiltersRef.current as any
    }
    
    // Atualizar ref e retornar novo objeto
    prevFiltersRef.current = newFilters as any
    return newFilters
  }, [searchTerm, selectedType, selectedStatus, sortBy, sortOrder, minPrice, maxPrice])

  // Hook para buscar propriedades reais do banco
  // Só buscar propriedades se o usuário estiver autenticado
  const { properties: dbProperties, pagination, isLoading, error, refetch } = useProperties(
    filters,
    1,
    12, // 12 propriedades por página
    user !== null && !authLoading // Só buscar se autenticado
  )

  // Estado para armazenar imagens de capa das propriedades
  const [coverImages, setCoverImages] = useState<Record<string, string>>({})
  const [isLoadingImages, setIsLoadingImages] = useState(false)
  
  // Ref para rastrear IDs de propriedades já processadas e controlador de abort
  const processedPropertyIdsRef = useRef<Set<string>>(new Set())
  const abortControllerRef = useRef<AbortController | null>(null)
  
  // Memorizar string de IDs para comparação estável
  const propertyIdsString = useMemo(() => {
    return dbProperties.map(p => p.id).sort().join(',')
  }, [dbProperties])

  // Buscar imagem de capa para cada propriedade (otimizado)
  useEffect(() => {
    // Cancelar requisições anteriores se houver
    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
    }
    
    // Criar novo AbortController para esta requisição
    const abortController = new AbortController()
    abortControllerRef.current = abortController
    
    if (dbProperties.length === 0) {
      setIsLoadingImages(false)
      return
    }
    
    // Verificar quais propriedades já têm imagens carregadas
    const propertiesToFetch = dbProperties.filter(property => {
      // Se já tem imagem carregada, não precisa buscar novamente
      if (coverImages[property.id]) {
        return false
      }
      // Se já foi processada nesta sessão, não precisa buscar novamente
      if (processedPropertyIdsRef.current.has(property.id)) {
        return false
      }
      return true
    })
    
    // Se não há propriedades novas para buscar, não fazer nada
    if (propertiesToFetch.length === 0) {
      setIsLoadingImages(false)
      return
    }
    
    setIsLoadingImages(true)
    
    // Função para buscar imagens apenas das propriedades novas
    const fetchCoverImages = async () => {
      const images: Record<string, string> = {}
      
      // Buscar apenas propriedades que ainda não têm imagens
      const imagePromises = propertiesToFetch.map(async (property) => {
        // Se foi cancelado, não continuar
        if (abortController.signal.aborted) {
          return null
        }
        
        try {
          const response = await fetch(`/api/properties/${property.id}/images`, {
            signal: abortController.signal
          })
          
          if (response.ok && !abortController.signal.aborted) {
            const data = await response.json()
            const coverImage = data.images?.find((img: any) => img.is_cover) || data.images?.[0]
            if (coverImage?.url) {
              processedPropertyIdsRef.current.add(property.id)
              return { propertyId: property.id, url: coverImage.url }
            }
          }
        } catch (err: any) {
          // Ignorar erros de abort
          if (err.name !== 'AbortError') {
            console.error(`Erro ao buscar imagem para propriedade ${property.id}:`, err)
          }
        }
        return null
      })

      const results = await Promise.all(imagePromises)
      
      // Se foi cancelado, não atualizar estado
      if (abortController.signal.aborted) {
        return
      }
      
      results.forEach((result) => {
        if (result) {
          images[result.propertyId] = result.url
        }
      })
      
      // Atualizar apenas com novas imagens, mantendo as existentes
      setCoverImages(prev => ({ ...prev, ...images }))
      setIsLoadingImages(false)
    }

    // Debounce: aguardar 300ms antes de buscar (evita muitas requisições se dbProperties muda rapidamente)
    const timeoutId = setTimeout(() => {
      fetchCoverImages()
    }, 300)

    // Cleanup: cancelar timeout e requisições se dbProperties mudar novamente
    return () => {
      clearTimeout(timeoutId)
      abortController.abort()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [propertyIdsString]) // Usar apenas string de IDs memorizada (coverImages é verificado internamente)

  // Hook para gerenciamento de portals
  const {
    connectors,
    syncAllProperties,
    testConnections,
    isConnectorActive
  } = usePortals()

  const [isSyncing, setIsSyncing] = useState(false)

  // Verificar autenticação e redirecionar se necessário
  useEffect(() => {
    if (!authLoading && !user) {
      const checkAuth = async () => {
        const supabase = createClient()
        
        // Tentar getUser primeiro (pode fazer refresh)
        const { data: { user: authUser }, error: authError } = await supabase.auth.getUser()
        
        if (authError && authError.message === 'Auth session missing!') {
          // Se getUser falhou, tentar getSession
          const { data: { session } } = await supabase.auth.getSession()
          
          if (!session) {
            console.warn('⚠️ [PropertiesPage] Nenhuma sessão encontrada. Limpando cookies e redirecionando para login...')
            
            // Limpar cookies inválidos do Supabase
            const cookiesToClear = ['sb-localhost-auth-token', 'sb-127-auth-token']
            cookiesToClear.forEach(cookieName => {
              document.cookie = `${cookieName}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`
              document.cookie = `${cookieName}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; domain=localhost`
              document.cookie = `${cookieName}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; domain=127.0.0.1`
            })
            
            // Fazer logout do Supabase para limpar estado
            await supabase.auth.signOut()
            
            // Redirecionar para login
            router.push('/auth/signin')
          }
        } else if (!authUser && !authError) {
          // Se não há usuário e não há erro, também redirecionar
          console.warn('⚠️ [PropertiesPage] Nenhum usuário encontrado, redirecionando para login...')
          router.push('/auth/signin')
        }
      }
      
      checkAuth()
    }
  }, [authLoading, user, router])

  // Não renderizar se ainda está carregando autenticação
  if (authLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    )
  }

  // Não renderizar se não autenticado (aguardando redirecionamento)
  if (!user) {
    return null
  }

  // Funções de sincronização
  const handleSyncAll = async () => {
    setIsSyncing(true)
    try {
      const activeConnectors = connectors.filter(conn => conn.isConnected)
      if (activeConnectors.length === 0) {
        alert('Nenhum portal conectado. Configure os portais primeiro.')
        return
      }
      
      const results = await syncAllProperties(activeConnectors.map(c => c.portalType))
      console.log('Sincronização concluída:', results)
      alert(`Sincronização concluída! ${results.filter(r => r.success).length} sucessos de ${results.length} tentativas.`)
    } catch (error) {
      console.error('Erro na sincronização:', error)
      alert('Erro na sincronização. Verifique os logs.')
    } finally {
      setIsSyncing(false)
    }
  }

  const handleTestConnections = async () => {
    try {
      const success = await testConnections()
      if (success) {
        alert('Teste de conexões concluído! Verifique o status dos portais.')
      } else {
        alert('Alguns portais falharam no teste. Verifique as credenciais.')
      }
    } catch (error) {
      console.error('Erro no teste de conexões:', error)
      alert('Erro no teste de conexões.')
    }
  }

  const handleSaveProperty = async (propertyData: any) => {
    try {
      // Verificar e forçar refresh da sessão antes de salvar
      const supabase = createClient()
      
      // Usar getUser() que tenta fazer refresh automático da sessão
      const { data: { user }, error: userError } = await supabase.auth.getUser()
      
      if (userError || !user) {
        console.warn('⚠️ [PropertiesPage] Usuário não autenticado. Tentando getSession...')
        
        // Tentar getSession como fallback
        const { data: { session }, error: sessionError } = await supabase.auth.getSession()
        
        if (!session || sessionError) {
          console.warn('⚠️ [PropertiesPage] Sessão não encontrada')
          toast.error('Sua sessão expirou. Por favor, recarregue a página e faça login novamente.')
          throw new Error('Sessão não disponível')
        }
        
        console.log('✅ [PropertiesPage] Sessão encontrada via getSession')
      } else {
        console.log('✅ [PropertiesPage] Usuário autenticado via getUser:', user.id)
      }
      
      // Aguardar um pouco para garantir que os cookies foram atualizados
      await new Promise(resolve => setTimeout(resolve, 200))

      // Determinar se é edição ou criação
      // O propertyData pode ter id (vindo do form) ou usar editingProperty.id
      const propertyId = propertyData.id || editingProperty?.id
      const isEditing = !!propertyId && !!editingProperty

      // Usar rota correta: PUT para /api/properties/[id], POST para /api/properties
      const url = isEditing 
        ? `/api/properties/${propertyId}`
        : '/api/properties'
      
      const method = isEditing ? 'PUT' : 'POST'

      console.log(`📤 [PropertiesPage] ${method} ${url}`, { 
        isEditing,
        propertyId,
        hasPropertyDataId: !!propertyData.id,
        hasEditingPropertyId: !!editingProperty?.id
      })

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include', // Garantir que cookies sejam enviados
        body: JSON.stringify(propertyData)
      })

      if (!response.ok) {
        // Tentar ler JSON do erro, mas tratar caso não tenha corpo
        let errorData: any = {}
        const contentType = response.headers.get('content-type')
        
        if (contentType && contentType.includes('application/json')) {
          try {
            errorData = await response.json()
          } catch (jsonError) {
            console.warn('⚠️ [PropertiesPage] Erro ao ler JSON da resposta de erro:', jsonError)
            errorData = { error: `Erro ${response.status}: ${response.statusText}` }
          }
        } else {
          // Resposta não tem JSON (ex: 405 Method Not Allowed)
          errorData = { 
            error: `Erro ${response.status}: ${response.statusText}`,
            details: editingProperty 
              ? 'Método PUT não permitido. Verifique se a rota está configurada corretamente.'
              : 'Erro ao processar requisição.'
          }
        }
        
        console.error('❌ [PropertiesPage] Erro completo:', {
          status: response.status,
          statusText: response.statusText,
          errorData
        })
        
        // Se for 401, mostrar mensagem de erro mas não deslogar imediatamente
        if (response.status === 401) {
          console.warn('⚠️ [PropertiesPage] Erro 401 ao salvar propriedade')
          toast.error('Sua sessão expirou. Por favor, recarregue a página e faça login novamente se necessário.')
          throw new Error('Sessão expirada. Por favor, recarregue a página.')
        }
        
        // Se for 405, erro de método não permitido
        if (response.status === 405) {
          console.error('❌ [PropertiesPage] Erro 405: Método não permitido')
          toast.error('Erro ao salvar propriedade. A rota não suporta este método.')
          throw new Error('Método não permitido. Verifique a configuração da API.')
        }
        
        throw new Error(errorData.details || errorData.error || 'Erro ao salvar propriedade')
      }

      const data = await response.json()
      console.log('✅ [PropertiesPage] Propriedade salva com sucesso:', data)
      
      // Verificar se realmente foi salva
      // POST retorna { property: {...} }, PUT retorna o objeto diretamente
      const savedProperty = data.property || data
      
      if (!savedProperty || !savedProperty.id) {
        console.error('❌ [PropertiesPage] Propriedade não retornada na resposta:', data)
        toast.error('Propriedade salva mas não foi possível recuperar os dados. Recarregando...')
        setTimeout(() => {
          window.location.reload()
        }, 1000)
        return
      }

      // Fechar modal e mostrar toast
      setShowModal(false)
      setEditingProperty(null)
      toast.success(isEditing ? 'Propriedade atualizada com sucesso!' : 'Propriedade criada com sucesso!')

      // Aguardar um pouco antes de refetch para garantir que o banco processou
      setTimeout(async () => {
        try {
          console.log('🔄 [PropertiesPage] Fazendo refetch da lista...')
          await refetch()
          console.log('✅ [PropertiesPage] Lista atualizada com refetch')
        } catch (refetchError) {
          console.warn('⚠️ [PropertiesPage] Erro ao fazer refetch, recarregando página:', refetchError)
          window.location.reload()
        }
      }, 500)
    } catch (error) {
      console.error('Erro ao salvar:', error)
      throw error
    }
  }

  const handleEditProperty = (property: any) => {
    setEditingProperty(property)
    setShowModal(true)
  }

  const handleDeleteProperty = async (propertyId: string) => {
    if (!confirm('Tem certeza que deseja excluir esta propriedade?')) {
      return
    }

    try {
      const response = await fetch(`/api/properties/${propertyId}`, {
        method: 'DELETE',
      })

      if (!response.ok) {
        throw new Error('Erro ao excluir propriedade')
      }

      toast.success('Propriedade excluída com sucesso!')
      window.location.reload()
    } catch (error) {
      console.error('Erro ao excluir:', error)
      toast.error('Erro ao excluir propriedade')
    }
  }

  // Mapear properties do banco para formato da UI (dados já normalizados pela API)
  const filteredProperties = dbProperties.map(prop => ({
    id: prop.id,
    title: prop.title,
    address: `${prop.street || ''} ${prop.street_number || ''} - ${prop.neighborhood || ''}, ${prop.city || ''} - ${prop.state || ''}`.trim().replace(/^- |^, /g, ''),
    price: prop.sale_price || prop.rent_price || 0,
    pricePerM2: prop.total_area && prop.total_area > 0 ? Math.round((prop.sale_price || prop.rent_price || 0) / prop.total_area) : 0,
    area: prop.total_area || 0,
    bedrooms: prop.bedrooms || 0,
    bathrooms: prop.bathrooms || 0,
    parking: prop.parking_spaces || 0,
    images: prop.images && Array.isArray(prop.images) && prop.images.length > 0 ? prop.images : ['/api/placeholder/400/300'],
    status: prop.status || 'available',
    type: prop.type || 'apartment',
    listingDate: prop.created_at ? prop.created_at.split('T')[0] : new Date().toISOString().split('T')[0],
    views: prop.views_count || 0,
    favorites: prop.favorites_count || 0,
    agent: 'Você', // Temporário
    description: prop.description || '',
    features: Array.isArray(prop.features) ? prop.features : [],
    coordinates: prop.latitude && prop.longitude ? { lat: Number(prop.latitude), lng: Number(prop.longitude) } : null,
    // Adicionar campos para edição (todos os campos normalizados)
    city: prop.city || '',
    state: prop.state || '',
    neighborhood: prop.neighborhood || '',
    zip_code: prop.zip_code || '',
    street: prop.street || '',
    street_number: prop.street_number || '',
    complement: prop.complement || '',
    suites: prop.suites || 0,
    total_area: prop.total_area || 0,
    built_area: prop.built_area || 0,
    land_area: prop.land_area || 0,
    floor: prop.floor || 0,
    total_floors: prop.total_floors || 0,
    year_built: prop.year_built || null,
    sale_price: prop.sale_price || null,
    rent_price: prop.rent_price || null,
    condominium_fee: prop.condominium_fee || prop.condo_fee || null,
    iptu: prop.iptu || null,
    brokerage_fee_percent: prop.brokerage_fee_percent || null,
    brokerage_fee_amount: prop.brokerage_fee_amount || null,
    furnished: prop.furnished || false,
    accepts_pets: prop.accepts_pets || false,
    has_elevator: prop.has_elevator || false,
    has_pool: prop.has_pool || false,
    has_gym: prop.has_gym || false,
    has_party_room: prop.has_party_room || false,
    has_playground: prop.has_playground || false,
    has_barbecue: prop.has_barbecue || false,
    has_security_24h: prop.has_security_24h || false,
    has_concierge: prop.has_concierge || false,
    has_garden: prop.has_garden || false,
    has_terrace: prop.has_terrace || false,
    virtual_tour_url: prop.virtual_tour_url || '',
    property_code: prop.property_code || '',
    building_name: prop.building_name || '',
    unit_number: prop.unit_number || '',
    contact_phone: prop.contact_phone || '',
    contact_email: prop.contact_email || '',
    building_manager_name: prop.building_manager_name || '',
    building_manager_phone: prop.building_manager_phone || '',
    registration_number: prop.registration_number || '',
    available_from: prop.available_from || '',
    internal_notes: prop.internal_notes || '',
    public_notes: prop.public_notes || '',
    purpose: prop.purpose || 'both' // Já normalizado pela API
  }))

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      minimumFractionDigits: 0
    }).format(value)
  }

  const formatNumber = (value: number) => {
    return new Intl.NumberFormat('pt-BR').format(value)
  }

  const handleShowMatches = (propertyId: string) => {
    setSelectedProperty(propertyId)
    setShowMatches(true)
  }

  const handleCloseMatches = () => {
    setShowMatches(false)
    setSelectedProperty(null)
  }

  return (
    <div className="px-6 pt-8 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Propriedades
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Gerencie seu portfólio de imóveis
          </p>
        </div>
        <div className="flex space-x-3">
          <Button variant="outline" onClick={handleTestConnections}>
            <Globe className="h-4 w-4 mr-2" />
            Testar Portais
          </Button>
          <Button 
            variant="outline" 
            onClick={handleSyncAll}
            disabled={isSyncing}
          >
            {isSyncing ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <RefreshCw className="h-4 w-4 mr-2" />
            )}
            Sincronizar
          </Button>
          <Button variant="outline" asChild>
            <a href="/dashboard/corretor/portals">
              <Settings className="h-4 w-4 mr-2" />
              Configurar Portais
            </a>
          </Button>
          <Button 
            variant="outline"
            onClick={() => setShowFilterModal(true)}
          >
            <Filter className="h-4 w-4 mr-2" />
            Filtros
          </Button>
          <Button onClick={() => {
            setEditingProperty(null)
            setShowModal(true)
          }}>
            <Plus className="h-4 w-4 mr-2" />
            Nova Propriedade
          </Button>
        </div>
      </div>

      {/* Status dos Portais */}
      {connectors.length > 0 && (
        <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Globe className="h-5 w-5 text-blue-600" />
              <span className="font-medium text-blue-900 dark:text-blue-100">
                Portais Conectados: {connectors.filter(c => c.isConnected).length}/{connectors.length}
              </span>
            </div>
            <div className="flex space-x-2">
              {connectors.map(connector => (
                <Badge 
                  key={connector.portalType}
                  variant={connector.isConnected ? "default" : "secondary"}
                  className="text-xs"
                >
                  {connector.name}
                </Badge>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
          <p className="text-red-800 dark:text-red-200">
            Erro ao carregar propriedades: {error}
          </p>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total de Imóveis</CardTitle>
            <Home className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {isLoading ? <Loader2 className="h-6 w-6 animate-spin" /> : (pagination?.total || 0)}
            </div>
            <p className="text-xs text-muted-foreground">
              No banco de dados
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Disponíveis</CardTitle>
            <Home className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {isLoading ? <Loader2 className="h-6 w-6 animate-spin" /> : dbProperties.filter(p => p.status === 'available').length}
            </div>
            <p className="text-xs text-muted-foreground">
              {dbProperties.length > 0 ? Math.round((dbProperties.filter(p => p.status === 'available').length / dbProperties.length) * 100) : 0}% nesta página
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Vendidos</CardTitle>
            <Home className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {isLoading ? <Loader2 className="h-6 w-6 animate-spin" /> : dbProperties.filter(p => p.status === 'sold').length}
            </div>
            <p className="text-xs text-muted-foreground">
              Nesta página
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Valor Médio</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {isLoading ? (
                <Loader2 className="h-6 w-6 animate-spin" />
              ) : filteredProperties.length > 0 ? (
                formatCurrency(filteredProperties.reduce((acc, p) => acc + p.price, 0) / filteredProperties.length)
              ) : (
                'R$ 0'
              )}
            </div>
            <p className="text-xs text-muted-foreground">
              Preço médio nesta página
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Modal de Filtros */}
      <Dialog open={showFilterModal} onOpenChange={setShowFilterModal}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Filter className="h-5 w-5" />
              Filtros de Propriedades
            </DialogTitle>
            <DialogDescription>
              Configure os filtros para encontrar as propriedades desejadas
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6 py-4">
            {/* Busca */}
            <div className="space-y-2">
              <Label htmlFor="search">Buscar</Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  id="search"
                  placeholder="Buscar por título, endereço..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            {/* Filtros em Grid */}
            <div className="grid grid-cols-2 gap-4">
              {/* Tipo */}
              <div className="space-y-2">
                <Label htmlFor="type">Tipo</Label>
                <Select value={selectedType} onValueChange={setSelectedType}>
                  <SelectTrigger id="type">
                    <SelectValue placeholder="Todos" />
                  </SelectTrigger>
                  <SelectContent>
                    {propertyTypes.map(type => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Status */}
              <div className="space-y-2">
                <Label htmlFor="status">Status</Label>
                <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                  <SelectTrigger id="status">
                    <SelectValue placeholder="Todos" />
                  </SelectTrigger>
                  <SelectContent>
                    {propertyStatus.map(status => (
                      <SelectItem key={status.value} value={status.value}>
                        {status.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Ordenar por */}
              <div className="space-y-2">
                <Label htmlFor="sortBy">Ordenar por</Label>
                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger id="sortBy">
                    <SelectValue placeholder="Selecione" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="created_at">Data de Criação</SelectItem>
                    <SelectItem value="price">Preço</SelectItem>
                    <SelectItem value="area">Área</SelectItem>
                    <SelectItem value="bedrooms">Quartos</SelectItem>
                    <SelectItem value="views">Visualizações</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Ordem */}
              <div className="space-y-2">
                <Label htmlFor="sortOrder">Ordem</Label>
                <Select 
                  value={sortOrder} 
                  onValueChange={(value: 'asc' | 'desc') => setSortOrder(value)}
                >
                  <SelectTrigger id="sortOrder">
                    <SelectValue placeholder="Selecione" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="asc">Crescente</SelectItem>
                    <SelectItem value="desc">Decrescente</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Faixa de Preço */}
            <div className="space-y-2">
              <Label>Faixa de Preço (R$)</Label>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="minPrice" className="text-xs text-gray-500">Preço Mínimo</Label>
                  <Input
                    id="minPrice"
                    type="number"
                    placeholder="0"
                    value={minPrice}
                    onChange={(e) => setMinPrice(e.target.value)}
                    min="0"
                    step="1000"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="maxPrice" className="text-xs text-gray-500">Preço Máximo</Label>
                  <Input
                    id="maxPrice"
                    type="number"
                    placeholder="Sem limite"
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(e.target.value)}
                    min="0"
                    step="1000"
                  />
                </div>
              </div>
            </div>

            {/* Visualização */}
            <div className="space-y-2">
              <Label>Visualização</Label>
              <div className="flex border border-gray-300 rounded-md w-fit">
                <Button
                  type="button"
                  variant={view === 'grid' ? 'default' : 'ghost'}
                  size="sm"
                  onClick={() => setView('grid')}
                  className="rounded-r-none"
                >
                  <Grid className="h-4 w-4" />
                </Button>
                <Button
                  type="button"
                  variant={view === 'list' ? 'default' : 'ghost'}
                  size="sm"
                  onClick={() => setView('list')}
                  className="rounded-l-none"
                >
                  <List className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="flex justify-end gap-2 pt-4 border-t">
            <Button
              variant="outline"
              onClick={() => {
                setSearchTerm('')
                setSelectedType('all')
                setSelectedStatus('all')
                setSortBy('created_at')
                setSortOrder('desc')
                setMinPrice('')
                setMaxPrice('')
              }}
            >
              Limpar Filtros
            </Button>
            <Button onClick={() => setShowFilterModal(false)}>
              Aplicar Filtros
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Properties Grid/List */}
      {view === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProperties.map((property) => (
            <Card key={property.id} className="overflow-hidden hover:shadow-lg transition-shadow">
              <div className="relative">
                <div className="h-48 bg-gray-200 dark:bg-gray-700 flex items-center justify-center overflow-hidden relative">
                  {isLoadingImages && !coverImages[property.id] ? (
                    <Loader2 className="h-8 w-8 text-gray-400 animate-spin" />
                  ) : coverImages[property.id] ? (
                    <img
                      src={coverImages[property.id]}
                      alt={property.title}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        // Se a imagem falhar ao carregar, mostrar placeholder
                        const target = e.target as HTMLImageElement
                        target.style.display = 'none'
                        const parent = target.parentElement
                        if (parent) {
                          const placeholder = document.createElement('div')
                          placeholder.className = 'flex items-center justify-center w-full h-full'
                          placeholder.innerHTML = '<svg class="h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"></path></svg>'
                          parent.appendChild(placeholder)
                        }
                      }}
                    />
                  ) : (
                    <Home className="h-12 w-12 text-gray-400" />
                  )}
                </div>
                <div className="absolute top-3 left-3">
                  <Badge className={getStatusColor(property.status)}>
                    {property.status === 'available' ? 'Disponível' :
                     property.status === 'pending' ? 'Pendente' :
                     property.status === 'sold' ? 'Vendido' : 'Alugado'}
                  </Badge>
                </div>
                <div className="absolute top-3 right-3 flex space-x-1">
                  <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                    <Heart className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                    <Share2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              
              <CardContent className="p-4">
                <div className="space-y-3">
                  <div>
                    <h3 className="font-semibold text-lg line-clamp-2">{property.title}</h3>
                    <p className="text-sm text-gray-500 flex items-center mt-1">
                      <MapPin className="h-3 w-3 mr-1" />
                      {property.address}
                    </p>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="text-2xl font-bold text-primary">
                      {formatCurrency(property.price)}
                    </div>
                    <div className="text-sm text-gray-500">
                      {formatCurrency(property.pricePerM2)}/m²
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between text-sm text-gray-600">
                    <div className="flex items-center space-x-4">
                      <div className="flex items-center">
                        <Bed className="h-4 w-4 mr-1" />
                        {property.bedrooms}
                      </div>
                      <div className="flex items-center">
                        <Bath className="h-4 w-4 mr-1" />
                        {property.bathrooms}
                      </div>
                      <div className="flex items-center">
                        <Square className="h-4 w-4 mr-1" />
                        {property.area}m²
                      </div>
                    </div>
                    <div className="flex items-center">
                      <Eye className="h-4 w-4 mr-1" />
                      {property.views}
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="text-sm text-gray-500">
                      Agente: {property.agent}
                    </div>
                    <div className="flex space-x-1">
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => router.push(`/dashboard/corretor/properties/${property.id}`)}
                        title="Ver detalhes"
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => handleShowMatches(property.id)}
                        title="Ver matches de leads"
                      >
                        <Users className="h-4 w-4" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => handleEditProperty(property)}
                        title="Editar propriedade"
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => handleDeleteProperty(property.id)}
                        title="Excluir propriedade"
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          {filteredProperties.map((property) => (
            <Card key={property.id}>
              <CardContent className="p-4">
                <div className="flex items-start space-x-4">
                  <div className="w-32 h-24 bg-gray-200 dark:bg-gray-700 rounded-lg flex items-center justify-center overflow-hidden flex-shrink-0">
                    {coverImages[property.id] ? (
                      <img
                        src={coverImages[property.id]}
                        alt={property.title}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          const target = e.target as HTMLImageElement
                          target.style.display = 'none'
                        }}
                      />
                    ) : (
                      <Home className="h-8 w-8 text-gray-400" />
                    )}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="font-semibold text-lg">{property.title}</h3>
                        <p className="text-sm text-gray-500 flex items-center mt-1">
                          <MapPin className="h-3 w-3 mr-1" />
                          {property.address}
                        </p>
                        
                        <div className="flex items-center space-x-6 mt-2 text-sm text-gray-600">
                          <div className="flex items-center">
                            <Bed className="h-4 w-4 mr-1" />
                            {property.bedrooms} quartos
                          </div>
                          <div className="flex items-center">
                            <Bath className="h-4 w-4 mr-1" />
                            {property.bathrooms} banheiros
                          </div>
                          <div className="flex items-center">
                            <Square className="h-4 w-4 mr-1" />
                            {property.area}m²
                          </div>
                          <div className="flex items-center">
                            <Eye className="h-4 w-4 mr-1" />
                            {property.views} visualizações
                          </div>
                        </div>
                      </div>
                      
                      <div className="text-right">
                        <div className="text-2xl font-bold text-primary">
                          {formatCurrency(property.price)}
                        </div>
                        <div className="text-sm text-gray-500">
                          {formatCurrency(property.pricePerM2)}/m²
                        </div>
                        <div className="mt-2">
                          <Badge className={getStatusColor(property.status)}>
                            {property.status === 'available' ? 'Disponível' :
                             property.status === 'pending' ? 'Pendente' :
                             property.status === 'sold' ? 'Vendido' : 'Alugado'}
                          </Badge>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between mt-4">
                      <div className="text-sm text-gray-500">
                        Agente: {property.agent} • Listado em {new Date(property.listingDate).toLocaleDateString('pt-BR')}
                      </div>
                      <div className="flex space-x-2">
                        <Button variant="outline" size="sm">
                          <Eye className="h-4 w-4 mr-2" />
                          Ver
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => handleShowMatches(property.id)}
                          title="Ver matches de leads"
                        >
                          <Users className="h-4 w-4 mr-2" />
                          Matches
                        </Button>
                        <Button variant="outline" size="sm">
                          <Edit className="h-4 w-4 mr-2" />
                          Editar
                        </Button>
                        <Button variant="outline" size="sm">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Empty State */}
      {filteredProperties.length === 0 && (
        <Card>
          <CardContent className="p-12 text-center">
            <Home className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
              Nenhuma propriedade encontrada
            </h3>
            <p className="text-gray-500 mb-4">
              Tente ajustar os filtros ou adicionar uma nova propriedade.
            </p>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Adicionar Propriedade
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Matches Modal */}
      {showMatches && selectedProperty && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-900 rounded-lg max-w-6xl w-full max-h-[90vh] overflow-hidden">
            <div className="flex items-center justify-between p-6 border-b">
              <h2 className="text-xl font-semibold">Matches de Leads</h2>
              <Button variant="ghost" onClick={handleCloseMatches}>
                <X className="h-4 w-4" />
              </Button>
            </div>
            <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
              <PropertyMatchesList
                propertyId={selectedProperty}
                propertyTitle={filteredProperties.find(p => p.id === selectedProperty)?.title}
                onMatchSelect={(match) => {
                  console.log('Match selecionado:', match)
                  // TODO: Implementar ação ao selecionar match
                }}
                onCreateMatch={() => {
                  console.log('Criar novo match')
                  // TODO: Implementar modal de criação de match
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Property Modal */}
      <PropertyModal
        property={editingProperty}
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        onSave={handleSaveProperty}
      />
    </div>
  )
}

