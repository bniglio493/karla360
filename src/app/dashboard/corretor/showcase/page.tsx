'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { 
  Plus, 
  Search, 
  Eye, 
  Edit, 
  Trash2, 
  ExternalLink,
  Globe,
  BarChart3,
  Calendar,
  Loader2,
  Filter,
  MoreHorizontal
} from 'lucide-react'
import { Showcase } from '@/types/db'
import { toast } from 'react-hot-toast'

export default function ShowcasePage() {
  const [showcases, setShowcases] = useState<Showcase[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'inactive'>('all')
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    fetchShowcases()
  }, [])

  const fetchShowcases = async () => {
    try {
      setLoading(true)
      const { data: { session } } = await supabase.auth.getSession()
      
      if (!session?.user) {
        router.push('/auth/signin')
        return
      }

      const { data, error } = await supabase
        .from('showcases')
        .select(`
          *,
          properties (
            id,
            title,
            address,
            price,
            images
          )
        `)
        .order('created_at', { ascending: false })

      if (error) throw error

      setShowcases(data || [])
    } catch (error) {
      console.error('Error fetching showcases:', error)
      toast.error('Erro ao carregar showcases')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Tem certeza que deseja excluir este showcase?')) return

    try {
      const { error } = await supabase
        .from('showcases')
        .delete()
        .eq('id', id)

      if (error) throw error

      toast.success('Showcase excluído com sucesso')
      fetchShowcases()
    } catch (error) {
      console.error('Error deleting showcase:', error)
      toast.error('Erro ao excluir showcase')
    }
  }

  const handleToggleStatus = async (id: string, currentStatus: boolean) => {
    try {
      const { error } = await supabase
        .from('showcases')
        .update({ is_active: !currentStatus })
        .eq('id', id)

      if (error) throw error

      toast.success(`Showcase ${!currentStatus ? 'ativado' : 'desativado'} com sucesso`)
      fetchShowcases()
    } catch (error) {
      console.error('Error updating showcase:', error)
      toast.error('Erro ao atualizar showcase')
    }
  }

  const filteredShowcases = showcases.filter(showcase => {
    const matchesSearch = showcase.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         showcase.slug.toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesFilter = filterStatus === 'all' || 
                         (filterStatus === 'active' && showcase.is_active) ||
                         (filterStatus === 'inactive' && !showcase.is_active)
    
    return matchesSearch && matchesFilter
  })

  const getStatusColor = (isActive: boolean, isPublic: boolean) => {
    if (!isActive) return 'bg-gray-100 text-gray-800'
    if (isPublic) return 'bg-green-100 text-green-800'
    return 'bg-yellow-100 text-yellow-800'
  }

  const getStatusText = (isActive: boolean, isPublic: boolean) => {
    if (!isActive) return 'Inativo'
    if (isPublic) return 'Público'
    return 'Privado'
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Páginas Imersivas
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Crie landing pages personalizadas para suas propriedades com IA
          </p>
        </div>
        <Button 
          onClick={() => router.push('/dashboard/corretor/showcase/new')}
          className="bg-green-600 hover:bg-green-700"
        >
          <Plus className="h-4 w-4 mr-2" />
          Nova Página
        </Button>
      </div>

      {/* Filters */}
      <div className="flex items-center space-x-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          <Input
            placeholder="Buscar showcases..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="flex items-center space-x-2">
          <Filter className="h-4 w-4 text-gray-400" />
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value as any)}
            className="border border-gray-300 rounded-md px-3 py-2 text-sm"
          >
            <option value="all">Todos</option>
            <option value="active">Ativos</option>
            <option value="inactive">Inativos</option>
          </select>
        </div>
      </div>

      {/* Showcases Grid */}
      {filteredShowcases.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Globe className="h-12 w-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
              Nenhum showcase encontrado
            </h3>
            <p className="text-gray-600 dark:text-gray-400 text-center mb-6">
              {searchTerm || filterStatus !== 'all' 
                ? 'Tente ajustar os filtros de busca'
                : 'Crie sua primeira página imersiva para começar a converter mais leads'
              }
            </p>
            {!searchTerm && filterStatus === 'all' && (
              <Button 
                onClick={() => router.push('/dashboard/corretor/showcase/new')}
                className="bg-green-600 hover:bg-green-700"
              >
                <Plus className="h-4 w-4 mr-2" />
                Criar Primeiro Showcase
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredShowcases.map((showcase) => (
            <Card key={showcase.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-lg font-semibold line-clamp-2">
                      {showcase.title}
                    </CardTitle>
                    <CardDescription className="mt-1">
                      {showcase.slug}
                    </CardDescription>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Badge 
                      className={getStatusColor(showcase.is_active, showcase.is_public)}
                    >
                      {getStatusText(showcase.is_active, showcase.is_public)}
                    </Badge>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 w-8 p-0"
                    >
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              
              <CardContent>
                <div className="space-y-4">
                  {/* Property Info */}
                  {showcase.property_id && (
                    <div className="text-sm text-gray-600 dark:text-gray-400">
                      <p className="font-medium">Propriedade:</p>
                      <p className="line-clamp-1">
                        {showcase.properties?.title || 'Propriedade não encontrada'}
                      </p>
                    </div>
                  )}

                  {/* Stats */}
                  <div className="flex items-center justify-between text-sm text-gray-600 dark:text-gray-400">
                    <div className="flex items-center space-x-4">
                      <div className="flex items-center space-x-1">
                        <Eye className="h-4 w-4" />
                        <span>{showcase.view_count}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <BarChart3 className="h-4 w-4" />
                        <span>{showcase.template_type}</span>
                      </div>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Calendar className="h-4 w-4" />
                      <span>{new Date(showcase.created_at).toLocaleDateString('pt-BR')}</span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center space-x-2 pt-2 border-t">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => window.open(`/lp/${showcase.slug}`, '_blank')}
                      className="flex-1"
                    >
                      <ExternalLink className="h-4 w-4 mr-2" />
                      Visualizar
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => router.push(`/dashboard/corretor/showcase/${showcase.id}`)}
                      className="flex-1"
                    >
                      <Edit className="h-4 w-4 mr-2" />
                      Editar
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleToggleStatus(showcase.id, showcase.is_active)}
                    >
                      {showcase.is_active ? 'Desativar' : 'Ativar'}
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDelete(showcase.id)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
