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
  BarChart3,
  Calendar,
  Loader2,
  Filter,
  MoreHorizontal,
  Target,
  DollarSign,
  TrendingUp,
  Pause,
  Play,
  Settings,
  Zap
} from 'lucide-react'
import { AdCampaign } from '@/types/db'
import { toast } from 'react-hot-toast'

export default function AdsPage() {
  const [campaigns, setCampaigns] = useState<AdCampaign[]>([])
  const [integrations, setIntegrations] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'paused' | 'draft'>('all')
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      setLoading(true)
      const { data: { session } } = await supabase.auth.getSession()
      
      if (!session?.user) {
        router.push('/auth/signin')
        return
      }

      // Fetch campaigns
      const { data: campaignsData, error: campaignsError } = await supabase
        .from('ad_campaigns')
        .select(`
          *,
          integrations (
            id,
            integration_type,
            meta_ad_account_id
          ),
          properties (
            id,
            title,
            address,
            price
          )
        `)
        .order('created_at', { ascending: false })

      if (campaignsError) throw campaignsError

      // Fetch integrations
      const { data: integrationsData, error: integrationsError } = await supabase
        .from('integrations')
        .select('*')
        .eq('integration_type', 'meta_ads')
        .eq('is_active', true)

      if (integrationsError) throw integrationsError

      setCampaigns(campaignsData || [])
      setIntegrations(integrationsData || [])
    } catch (error) {
      console.error('Error fetching data:', error)
      toast.error('Erro ao carregar dados')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Tem certeza que deseja excluir esta campanha?')) return

    try {
      const { error } = await supabase
        .from('ad_campaigns')
        .delete()
        .eq('id', id)

      if (error) throw error

      toast.success('Campanha excluída com sucesso')
      fetchData()
    } catch (error) {
      console.error('Error deleting campaign:', error)
      toast.error('Erro ao excluir campanha')
    }
  }

  const handleToggleStatus = async (id: string, currentStatus: string) => {
    const newStatus = currentStatus === 'active' ? 'paused' : 'active'
    
    try {
      const { error } = await supabase
        .from('ad_campaigns')
        .update({ status: newStatus })
        .eq('id', id)

      if (error) throw error

      toast.success(`Campanha ${newStatus === 'active' ? 'ativada' : 'pausada'} com sucesso`)
      fetchData()
    } catch (error) {
      console.error('Error updating campaign:', error)
      toast.error('Erro ao atualizar campanha')
    }
  }

  const filteredCampaigns = campaigns.filter(campaign => {
    const matchesSearch = campaign.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         campaign.description?.toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesFilter = filterStatus === 'all' || campaign.status === filterStatus
    
    return matchesSearch && matchesFilter
  })

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800'
      case 'paused':
        return 'bg-yellow-100 text-yellow-800'
      case 'draft':
        return 'bg-gray-100 text-gray-800'
      case 'completed':
        return 'bg-blue-100 text-blue-800'
      case 'archived':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getStatusText = (status: string) => {
    switch (status) {
      case 'active':
        return 'Ativa'
      case 'paused':
        return 'Pausada'
      case 'draft':
        return 'Rascunho'
      case 'completed':
        return 'Concluída'
      case 'archived':
        return 'Arquivada'
      default:
        return status
    }
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(amount)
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
            Anúncios Inteligentes
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Gerencie suas campanhas de anúncios no Meta com IA
          </p>
        </div>
        <div className="flex items-center space-x-3">
          {integrations.length === 0 && (
            <Button 
              variant="outline"
              onClick={() => router.push('/dashboard/corretor/ads/integration')}
              className="border-orange-500 text-orange-600 hover:bg-orange-50"
            >
              <Settings className="h-4 w-4 mr-2" />
              Configurar Meta
            </Button>
          )}
          <Button 
            onClick={() => router.push('/dashboard/corretor/ads/campaign')}
            className="bg-orange-600 hover:bg-orange-700"
            disabled={integrations.length === 0}
          >
            <Plus className="h-4 w-4 mr-2" />
            Nova Campanha
          </Button>
        </div>
      </div>

      {/* Integration Status */}
      {integrations.length === 0 && (
        <Card className="border-orange-200 bg-orange-50">
          <CardContent className="p-6">
            <div className="flex items-center space-x-3">
              <Settings className="h-6 w-6 text-orange-600" />
              <div>
                <h3 className="font-semibold text-orange-800">Meta Ads não configurado</h3>
                <p className="text-orange-700 text-sm">
                  Configure sua integração com o Meta Ads para começar a criar campanhas
                </p>
              </div>
              <Button 
                onClick={() => router.push('/dashboard/corretor/ads/integration')}
                className="bg-orange-600 hover:bg-orange-700"
              >
                Configurar Agora
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Stats Cards */}
      {campaigns.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total de Campanhas</p>
                  <p className="text-2xl font-bold text-gray-900">{campaigns.length}</p>
                </div>
                <Target className="h-8 w-8 text-orange-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Campanhas Ativas</p>
                  <p className="text-2xl font-bold text-green-600">
                    {campaigns.filter(c => c.status === 'active').length}
                  </p>
                </div>
                <Play className="h-8 w-8 text-green-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Investimento Total</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {formatCurrency(campaigns.reduce((sum, c) => sum + (c.spend || 0), 0))}
                  </p>
                </div>
                <DollarSign className="h-8 w-8 text-green-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Conversões</p>
                  <p className="text-2xl font-bold text-blue-600">
                    {campaigns.reduce((sum, c) => sum + (c.conversions || 0), 0)}
                  </p>
                </div>
                <TrendingUp className="h-8 w-8 text-blue-600" />
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Filters */}
      <div className="flex items-center space-x-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          <Input
            placeholder="Buscar campanhas..."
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
            <option value="all">Todas</option>
            <option value="active">Ativas</option>
            <option value="paused">Pausadas</option>
            <option value="draft">Rascunhos</option>
          </select>
        </div>
      </div>

      {/* Campaigns List */}
      {filteredCampaigns.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Zap className="h-12 w-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
              Nenhuma campanha encontrada
            </h3>
            <p className="text-gray-600 dark:text-gray-400 text-center mb-6">
              {searchTerm || filterStatus !== 'all' 
                ? 'Tente ajustar os filtros de busca'
                : 'Crie sua primeira campanha de anúncios para começar a gerar leads'
              }
            </p>
            {!searchTerm && filterStatus === 'all' && integrations.length > 0 && (
              <Button 
                onClick={() => router.push('/dashboard/corretor/ads/campaign')}
                className="bg-orange-600 hover:bg-orange-700"
              >
                <Plus className="h-4 w-4 mr-2" />
                Criar Primeira Campanha
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {filteredCampaigns.map((campaign) => (
            <Card key={campaign.id} className="hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <h3 className="text-lg font-semibold text-gray-900">
                        {campaign.name}
                      </h3>
                      <Badge className={getStatusColor(campaign.status)}>
                        {getStatusText(campaign.status)}
                      </Badge>
                    </div>
                    
                    <p className="text-gray-600 mb-4">
                      {campaign.description || 'Sem descrição'}
                    </p>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                      <div>
                        <p className="text-sm text-gray-500">Orçamento Diário</p>
                        <p className="font-semibold">
                          {campaign.budget_daily ? formatCurrency(campaign.budget_daily) : 'N/A'}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Investido</p>
                        <p className="font-semibold">{formatCurrency(campaign.spend || 0)}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Impressões</p>
                        <p className="font-semibold">{campaign.impressions?.toLocaleString() || 0}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Cliques</p>
                        <p className="font-semibold">{campaign.clicks || 0}</p>
                      </div>
                    </div>

                    {campaign.properties && (
                      <div className="text-sm text-gray-600 mb-4">
                        <strong>Propriedade:</strong> {campaign.properties.title}
                      </div>
                    )}

                    <div className="flex items-center space-x-4 text-sm text-gray-500">
                      <div className="flex items-center space-x-1">
                        <Calendar className="h-4 w-4" />
                        <span>Criada em {new Date(campaign.created_at).toLocaleDateString('pt-BR')}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <BarChart3 className="h-4 w-4" />
                        <span>CTR: {campaign.ctr?.toFixed(2)}%</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2 ml-4">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleToggleStatus(campaign.id, campaign.status)}
                    >
                      {campaign.status === 'active' ? (
                        <Pause className="h-4 w-4" />
                      ) : (
                        <Play className="h-4 w-4" />
                      )}
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => router.push(`/dashboard/corretor/ads/campaign/${campaign.id}`)}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDelete(campaign.id)}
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