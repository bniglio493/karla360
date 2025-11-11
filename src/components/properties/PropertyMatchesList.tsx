'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { 
  Search, 
  Filter, 
  Plus, 
  Eye, 
  MessageSquare, 
  CheckCircle, 
  XCircle, 
  Clock,
  Star,
  MapPin,
  DollarSign,
  Home,
  User,
  Phone,
  Mail,
  Loader2,
  RefreshCw,
  Zap
} from 'lucide-react'
import { usePropertyMatches, PropertyMatch } from '@/hooks/use-property-matches'
import { cn } from '@/lib/utils'

interface PropertyMatchesListProps {
  propertyId: string
  propertyTitle?: string
  onMatchSelect?: (match: PropertyMatch) => void
  onCreateMatch?: () => void
}

export function PropertyMatchesList({ 
  propertyId, 
  propertyTitle,
  onMatchSelect,
  onCreateMatch 
}: PropertyMatchesListProps) {
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedStatus, setSelectedStatus] = useState('')
  const [minScore, setMinScore] = useState(50)

  const {
    matches,
    pagination,
    isLoading,
    error,
    refetch,
    setFilters,
    setPage,
    createMatch,
    updateMatch,
    deleteMatch,
    autoMatch
  } = usePropertyMatches(propertyId, {
    minScore,
    status: selectedStatus || undefined
  })

  const [isAutoMatching, setIsAutoMatching] = useState(false)

  const handleAutoMatch = async () => {
    setIsAutoMatching(true)
    try {
      await autoMatch(propertyId)
      await refetch()
    } catch (error) {
      console.error('Erro no matching automático:', error)
    } finally {
      setIsAutoMatching(false)
    }
  }

  const handleStatusUpdate = async (matchId: string, newStatus: string) => {
    try {
      await updateMatch(matchId, { status: newStatus as any })
    } catch (error) {
      console.error('Erro ao atualizar status:', error)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'suggested':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
      case 'sent':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
      case 'viewed':
        return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200'
      case 'interested':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
      case 'rejected':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
      case 'expired':
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200'
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200'
    }
  }

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'suggested':
        return 'Sugerido'
      case 'sent':
        return 'Enviado'
      case 'viewed':
        return 'Visualizado'
      case 'interested':
        return 'Interessado'
      case 'rejected':
        return 'Rejeitado'
      case 'expired':
        return 'Expirado'
      default:
        return status
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'suggested':
        return <Star className="h-4 w-4" />
      case 'sent':
        return <MessageSquare className="h-4 w-4" />
      case 'viewed':
        return <Eye className="h-4 w-4" />
      case 'interested':
        return <CheckCircle className="h-4 w-4" />
      case 'rejected':
        return <XCircle className="h-4 w-4" />
      case 'expired':
        return <Clock className="h-4 w-4" />
      default:
        return <Clock className="h-4 w-4" />
    }
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      minimumFractionDigits: 0
    }).format(value)
  }

  const formatScore = (score: number) => {
    if (score >= 80) return 'Excelente'
    if (score >= 60) return 'Bom'
    if (score >= 40) return 'Regular'
    return 'Baixo'
  }

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600'
    if (score >= 60) return 'text-blue-600'
    if (score >= 40) return 'text-yellow-600'
    return 'text-red-600'
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            Matches de Leads
          </h2>
          {propertyTitle && (
            <p className="text-gray-600 dark:text-gray-400">
              Para: {propertyTitle}
            </p>
          )}
        </div>
        <div className="flex space-x-2">
          <Button
            variant="outline"
            onClick={handleAutoMatch}
            disabled={isAutoMatching}
          >
            {isAutoMatching ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <Zap className="h-4 w-4 mr-2" />
            )}
            Matching IA
          </Button>
          <Button
            variant="outline"
            onClick={refetch}
            disabled={isLoading}
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Atualizar
          </Button>
          {onCreateMatch && (
            <Button onClick={onCreateMatch}>
              <Plus className="h-4 w-4 mr-2" />
              Novo Match
            </Button>
          )}
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  placeholder="Buscar por nome, email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            
            <div className="flex gap-2">
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-md text-sm"
              >
                <option value="">Todos os status</option>
                <option value="suggested">Sugerido</option>
                <option value="sent">Enviado</option>
                <option value="viewed">Visualizado</option>
                <option value="interested">Interessado</option>
                <option value="rejected">Rejeitado</option>
                <option value="expired">Expirado</option>
              </select>
              
              <select
                value={minScore}
                onChange={(e) => setMinScore(parseInt(e.target.value))}
                className="px-3 py-2 border border-gray-300 rounded-md text-sm"
              >
                <option value="0">Todos os scores</option>
                <option value="50">Score ≥ 50</option>
                <option value="70">Score ≥ 70</option>
                <option value="80">Score ≥ 80</option>
                <option value="90">Score ≥ 90</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Error State */}
      {error && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
          <p className="text-red-800 dark:text-red-200">
            Erro ao carregar matches: {error}
          </p>
        </div>
      )}

      {/* Loading State */}
      {isLoading && (
        <div className="flex items-center justify-center py-8">
          <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
          <span className="ml-2 text-gray-600">Carregando matches...</span>
        </div>
      )}

      {/* Matches List */}
      {!isLoading && matches.length === 0 && (
        <Card>
          <CardContent className="p-12 text-center">
            <User className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
              Nenhum match encontrado
            </h3>
            <p className="text-gray-500 mb-4">
              Tente ajustar os filtros ou executar o matching automático.
            </p>
            <Button onClick={handleAutoMatch} disabled={isAutoMatching}>
              {isAutoMatching ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Zap className="h-4 w-4 mr-2" />
              )}
              Executar Matching IA
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Matches Grid */}
      {!isLoading && matches.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {matches.map((match) => (
            <Card key={match.id} className="overflow-hidden hover:shadow-lg transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-lg line-clamp-1">
                      {match.leads?.full_name || 'Lead sem nome'}
                    </CardTitle>
                    <CardDescription className="flex items-center mt-1">
                      <Mail className="h-3 w-3 mr-1" />
                      {match.leads?.email}
                    </CardDescription>
                  </div>
                  <div className="flex flex-col items-end space-y-2">
                    <Badge className={getStatusColor(match.status)}>
                      {getStatusIcon(match.status)}
                      <span className="ml-1">{getStatusLabel(match.status)}</span>
                    </Badge>
                    <div className="text-right">
                      <div className={cn("text-2xl font-bold", getScoreColor(match.match_score))}>
                        {match.match_score}%
                      </div>
                      <div className="text-xs text-gray-500">
                        {formatScore(match.match_score)}
                      </div>
                    </div>
                  </div>
                </div>
              </CardHeader>
              
              <CardContent className="pt-0">
                <div className="space-y-3">
                  {/* Lead Info */}
                  <div className="flex items-center space-x-4 text-sm text-gray-600">
                    <div className="flex items-center">
                      <Phone className="h-4 w-4 mr-1" />
                      {match.leads?.phone_whatsapp || 'N/A'}
                    </div>
                    <div className="flex items-center">
                      <Home className="h-4 w-4 mr-1" />
                      {match.leads?.property_type || 'N/A'}
                    </div>
                  </div>

                  {/* Budget */}
                  {match.leads?.min_price && match.leads?.max_price && (
                    <div className="flex items-center text-sm">
                      <DollarSign className="h-4 w-4 mr-1 text-gray-400" />
                      <span className="text-gray-600">
                        {formatCurrency(match.leads.min_price)} - {formatCurrency(match.leads.max_price)}
                      </span>
                    </div>
                  )}

                  {/* Location Interest */}
                  {match.leads?.location_interest && match.leads.location_interest.length > 0 && (
                    <div className="flex items-center text-sm">
                      <MapPin className="h-4 w-4 mr-1 text-gray-400" />
                      <span className="text-gray-600">
                        {match.leads.location_interest.join(', ')}
                      </span>
                    </div>
                  )}

                  {/* Match Reasons */}
                  {match.match_reasons && match.match_reasons.length > 0 && (
                    <div className="space-y-1">
                      <div className="text-sm font-medium text-gray-700">Razões do Match:</div>
                      <div className="flex flex-wrap gap-1">
                        {match.match_reasons.map((reason, index) => (
                          <Badge key={index} variant="secondary" className="text-xs">
                            {reason}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex items-center justify-between pt-3 border-t">
                    <div className="text-xs text-gray-500">
                      Criado em {new Date(match.created_at).toLocaleDateString('pt-BR')}
                    </div>
                    <div className="flex space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => onMatchSelect?.(match)}
                      >
                        <Eye className="h-4 w-4 mr-1" />
                        Ver
                      </Button>
                      
                      {match.status === 'suggested' && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleStatusUpdate(match.id, 'sent')}
                        >
                          <MessageSquare className="h-4 w-4 mr-1" />
                          Enviar
                        </Button>
                      )}
                      
                      {match.status === 'sent' && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleStatusUpdate(match.id, 'viewed')}
                        >
                          <Eye className="h-4 w-4 mr-1" />
                          Marcar como Visto
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Pagination */}
      {pagination && pagination.totalPages > 1 && (
        <div className="flex items-center justify-center space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage(pagination.page - 1)}
            disabled={pagination.page <= 1}
          >
            Anterior
          </Button>
          <span className="text-sm text-gray-600">
            Página {pagination.page} de {pagination.totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage(pagination.page + 1)}
            disabled={pagination.page >= pagination.totalPages}
          >
            Próxima
          </Button>
        </div>
      )}
    </div>
  )
}
