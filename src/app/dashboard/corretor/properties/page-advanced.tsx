'use client'

import { useState, useMemo } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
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
  ChevronLeft,
  ChevronRight
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { usePropertiesSearch } from '@/hooks/use-properties-search'
import { PropertySearchFilters } from '@/components/properties/property-search-filters'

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

export default function PropertiesPageAdvanced() {
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')

  // Hook para busca avançada
  const {
    filters,
    isLoading,
    error,
    results: properties,
    pagination,
    updateFilters,
    clearFilters,
    changePage,
    changeLimit,
    search,
    hasActiveFilters,
    canGoNext,
    canGoPrev
  } = usePropertiesSearch()

  // Mapear dados do banco para formato da UI
  const mappedProperties = useMemo(() => {
    if (!properties) return []
    
    return properties.map(prop => ({
      id: prop.id,
      title: prop.title,
      address: `${prop.street || ''} ${prop.number || ''}, ${prop.neighborhood || ''}, ${prop.city} - ${prop.state}`.trim(),
      price: prop.sale_price || prop.rent_price || 0,
      pricePerM2: prop.total_area ? Math.round((prop.sale_price || prop.rent_price || 0) / prop.total_area) : 0,
      area: prop.total_area || 0,
      bedrooms: prop.bedrooms || 0,
      bathrooms: prop.bathrooms || 0,
      parking: prop.parking_spaces || 0,
      images: ['/api/placeholder/400/300'], // TODO: Implementar imagens reais
      status: prop.status,
      type: prop.type,
      purpose: prop.purpose,
      features: prop.features || [],
      createdAt: prop.created_at,
      updatedAt: prop.updated_at,
      views: 0, // TODO: Implementar contagem de views
      isFavorite: false,
      isHighlighted: false
    }))
  }, [properties])

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'EUR'
    }).format(price)
  }

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('pt-BR')
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Propriedades</h1>
          <p className="text-gray-600 mt-1">
            Gerencie seu portfólio de imóveis
          </p>
        </div>
        <Button className="bg-blue-600 hover:bg-blue-700">
          <Plus className="h-4 w-4 mr-2" />
          Nova Propriedade
        </Button>
      </div>

      {/* Filtros de Busca Avançada */}
      <PropertySearchFilters
        filters={filters}
        onFiltersChange={updateFilters}
        onClear={clearFilters}
        isLoading={isLoading}
      />

      {/* Controles */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <Button
              variant={viewMode === 'grid' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setViewMode('grid')}
            >
              <Grid className="h-4 w-4" />
            </Button>
            <Button
              variant={viewMode === 'list' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setViewMode('list')}
            >
              <List className="h-4 w-4" />
            </Button>
          </div>
          
          <div className="text-sm text-gray-600">
            {pagination.total} propriedades encontradas
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={search}
            disabled={isLoading}
          >
            {isLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Search className="h-4 w-4" />
            )}
            Buscar
          </Button>
        </div>
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
          <span className="ml-2 text-gray-600">Carregando propriedades...</span>
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center">
            <div className="text-red-600">
              <strong>Erro ao carregar propriedades:</strong> {error}
            </div>
          </div>
        </div>
      )}

      {/* Results */}
      {!isLoading && !error && (
        <>
          {/* Grid View */}
          {viewMode === 'grid' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {mappedProperties.map((property) => (
                <Card key={property.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                  <div className="aspect-video bg-gray-100 relative">
                    <img
                      src={property.images[0]}
                      alt={property.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-3 left-3">
                      <Badge className={getStatusColor(property.status)}>
                        {property.status === 'available' ? 'Disponível' : 
                         property.status === 'sold' ? 'Vendido' : 
                         property.status === 'rented' ? 'Alugado' : property.status}
                      </Badge>
                    </div>
                    <div className="absolute top-3 right-3">
                      <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                        <Heart className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  
                  <CardContent className="p-4">
                    <div className="space-y-3">
                      <div>
                        <h3 className="font-semibold text-lg line-clamp-2">
                          {property.title}
                        </h3>
                        <p className="text-sm text-gray-600 flex items-center mt-1">
                          <MapPin className="h-4 w-4 mr-1" />
                          {property.address}
                        </p>
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <div className="text-2xl font-bold text-blue-600">
                          {formatPrice(property.price)}
                        </div>
                        <div className="text-sm text-gray-500">
                          {property.pricePerM2 > 0 && `${formatPrice(property.pricePerM2)}/m²`}
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-4 text-sm text-gray-600">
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
                        {property.parking > 0 && (
                          <div className="flex items-center">
                            <span className="mr-1">🚗</span>
                            {property.parking}
                          </div>
                        )}
                      </div>
                      
                      <div className="flex items-center justify-between pt-2 border-t">
                        <div className="flex items-center text-sm text-gray-500">
                          <Calendar className="h-4 w-4 mr-1" />
                          {formatDate(property.createdAt)}
                        </div>
                        <div className="flex items-center gap-1">
                          <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {/* List View */}
          {viewMode === 'list' && (
            <div className="space-y-4">
              {mappedProperties.map((property) => (
                <Card key={property.id} className="overflow-hidden">
                  <div className="flex">
                    <div className="w-48 h-32 bg-gray-100">
                      <img
                        src={property.images[0]}
                        alt={property.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    
                    <CardContent className="flex-1 p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <h3 className="font-semibold text-lg">{property.title}</h3>
                            <Badge className={getStatusColor(property.status)}>
                              {property.status === 'available' ? 'Disponível' : 
                               property.status === 'sold' ? 'Vendido' : 
                               property.status === 'rented' ? 'Alugado' : property.status}
                            </Badge>
                          </div>
                          
                          <p className="text-sm text-gray-600 flex items-center mb-2">
                            <MapPin className="h-4 w-4 mr-1" />
                            {property.address}
                          </p>
                          
                          <div className="flex items-center gap-4 text-sm text-gray-600 mb-2">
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
                            {property.parking > 0 && (
                              <div className="flex items-center">
                                <span className="mr-1">🚗</span>
                                {property.parking} vagas
                              </div>
                            )}
                          </div>
                        </div>
                        
                        <div className="text-right ml-4">
                          <div className="text-2xl font-bold text-blue-600 mb-1">
                            {formatPrice(property.price)}
                          </div>
                          <div className="text-sm text-gray-500">
                            {property.pricePerM2 > 0 && `${formatPrice(property.pricePerM2)}/m²`}
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between pt-2 border-t mt-4">
                        <div className="flex items-center text-sm text-gray-500">
                          <Calendar className="h-4 w-4 mr-1" />
                          Criado em {formatDate(property.createdAt)}
                        </div>
                        <div className="flex items-center gap-1">
                          <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </div>
                </Card>
              ))}
            </div>
          )}

          {/* Paginação */}
          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-between">
              <div className="text-sm text-gray-600">
                Página {pagination.page} de {pagination.totalPages} 
                ({pagination.total} propriedades)
              </div>
              
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => changePage(pagination.page - 1)}
                  disabled={!canGoPrev || isLoading}
                >
                  <ChevronLeft className="h-4 w-4" />
                  Anterior
                </Button>
                
                <div className="flex items-center gap-1">
                  {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => {
                    const page = i + 1
                    return (
                      <Button
                        key={page}
                        variant={pagination.page === page ? "default" : "outline"}
                        size="sm"
                        onClick={() => changePage(page)}
                        disabled={isLoading}
                        className="w-8 h-8 p-0"
                      >
                        {page}
                      </Button>
                    )
                  })}
                </div>
                
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => changePage(pagination.page + 1)}
                  disabled={!canGoNext || isLoading}
                >
                  Próxima
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </>
      )}

      {/* Empty State */}
      {!isLoading && !error && mappedProperties.length === 0 && (
        <div className="text-center py-12">
          <Home className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            Nenhuma propriedade encontrada
          </h3>
          <p className="text-gray-600 mb-4">
            {hasActiveFilters 
              ? 'Tente ajustar os filtros de busca'
              : 'Comece criando sua primeira propriedade'
            }
          </p>
          <Button className="bg-blue-600 hover:bg-blue-700">
            <Plus className="h-4 w-4 mr-2" />
            Nova Propriedade
          </Button>
        </div>
      )}
    </div>
  )
}
