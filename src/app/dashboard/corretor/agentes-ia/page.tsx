'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { 
  Plus, 
  Search, 
  Bot, 
  Settings, 
  MessageSquare, 
  Target, 
  Link2, 
  Share2,
  MoreVertical,
  Edit,
  Trash2,
  Play
} from 'lucide-react'
import { AIAgent } from '@/types/ai-agent'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

export default function AgentesIAPage() {
  const [agents, setAgents] = useState<AIAgent[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    fetchAgents()
  }, [])

  const fetchAgents = async () => {
    try {
      if (!supabase) return
      
      // ✅ CRÍTICO: Obter organização do usuário logado
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        console.error('Usuário não autenticado');
        return;
      }
      
      // Buscar organização do usuário
      let organizationId: string | undefined;
      
      const { data: userData } = await supabase
        .from('users')
        .select('primary_organization_id')
        .eq('id', user.id)
        .maybeSingle();
      
      if (userData?.primary_organization_id) {
        organizationId = userData.primary_organization_id;
      } else {
        // Fallback: buscar via memberships
        const { data: membership } = await supabase
          .from('memberships')
          .select('organization_id')
          .eq('user_id', user.id)
          .eq('is_active', true)
          .maybeSingle();
        
        if (membership?.organization_id) {
          organizationId = membership.organization_id;
        }
      }
      
      if (!organizationId) {
        console.warn('⚠️ Usuário sem organização, não é possível buscar agentes');
        setAgents([]);
        setLoading(false);
        return;
      }
      
      // ✅ Filtrar agentes APENAS da organização do usuário
      const { data, error } = await supabase
        .from('ai_agents')
        .select('*')
        .eq('is_active', true)
        .eq('organization_id', organizationId) // ✅ CRÍTICO: Filtrar por organização
        .order('created_at', { ascending: false })

      if (error) {
        console.error('Error fetching agents:', error)
        return
      }

      console.log('Fetched agents:', data)
      setAgents(data || [])
    } catch (error) {
      console.error('Error:', error)
    } finally {
      setLoading(false)
    }
  }

  const filteredAgents = agents.filter(agent =>
    agent.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    agent.role?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const handleDeleteAgent = async (agentId: string) => {
    if (!confirm('Tem certeza que deseja excluir este agente?')) return

    try {
      if (!supabase) return

      // Desativar o agente
      const { error: agentError } = await supabase
        .from('ai_agents')
        .update({ is_active: false })
        .eq('id', agentId)

      if (agentError) {
        console.error('Error deleting agent:', agentError)
        alert('Erro ao excluir agente')
        return
      }

      // Desativar todos os canais do agente
      const { error: channelError } = await supabase
        .from('ai_agent_channels')
        .update({ is_active: false })
        .eq('agent_id', agentId)

      if (channelError) {
        console.error('Error deactivating channels:', channelError)
        // Não falha a operação se não conseguir desativar os canais
      }

      // Refresh the agents list
      fetchAgents()
      alert('Agente excluído com sucesso!')
    } catch (error) {
      console.error('Error:', error)
      alert('Erro ao excluir agente')
    }
  }

  const getPurposeColor = (purpose: string) => {
    switch (purpose) {
      case 'VENDAS':
        return 'bg-green-100 text-green-800'
      case 'SUPORTE':
        return 'bg-blue-100 text-blue-800'
      case 'USO_PESSOAL':
        return 'bg-purple-100 text-purple-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getPurposeLabel = (purpose: string) => {
    switch (purpose) {
      case 'VENDAS':
        return 'Vendas'
      case 'SUPORTE':
        return 'Suporte'
      case 'USO_PESSOAL':
        return 'Uso Pessoal'
      default:
        return purpose
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <div className="px-6 py-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Agentes IA
          </h1>
          <p className="mt-2 text-gray-600 dark:text-gray-400">
            Gerencie seus agentes de inteligência artificial e configure suas integrações
          </p>
        </div>
        <Button
          onClick={() => router.push('/dashboard/corretor/agentes-ia/novo')}
          className="flex items-center space-x-2"
        >
          <Plus className="h-4 w-4" />
          <span>Novo Agente</span>
        </Button>
      </div>

        {/* Search */}
        <div className="mb-6">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <Input
              placeholder="Buscar agentes por nome..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        {/* Agents Grid */}
        {filteredAgents.length === 0 ? (
          <div className="text-center py-12">
            <Bot className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-white">
              {searchTerm ? 'Nenhum agente encontrado' : 'Nenhum agente criado'}
            </h3>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              {searchTerm 
                ? 'Tente ajustar sua busca ou limpe o filtro.'
                : 'Comece criando seu primeiro agente de IA.'
              }
            </p>
            {!searchTerm && (
              <div className="mt-6">
                <Button
                  onClick={() => router.push('/dashboard/corretor/agentes-ia/novo')}
                  className="flex items-center space-x-2"
                >
                  <Plus className="h-4 w-4" />
                  <span>Criar Primeiro Agente</span>
                </Button>
              </div>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredAgents.map((agent) => (
              <Card key={agent.id} className="hover:shadow-lg transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="h-12 w-12 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                        {agent.avatar_url ? (
                          <img
                            src={agent.avatar_url}
                            alt={agent.name}
                            className="h-12 w-12 rounded-full object-cover"
                          />
                        ) : (
                          <Bot className="h-6 w-6 text-white" />
                        )}
                      </div>
                      <div>
                        <CardTitle className="text-lg">{agent.name}</CardTitle>
                        <CardDescription className="text-sm">
                          {agent.role || 'Agente IA'}
                        </CardDescription>
                      </div>
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem
                          onClick={() => router.push(`/dashboard/corretor/agentes-ia/${agent.id}`)}
                        >
                          <Edit className="h-4 w-4 mr-2" />
                          Editar
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => router.push(`/dashboard/corretor/agentes-ia/${agent.id}/teste`)}
                        >
                          <Play className="h-4 w-4 mr-2" />
                          Testar
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          className="text-red-600"
                          onClick={() => handleDeleteAgent(agent.id)}
                        >
                          <Trash2 className="h-4 w-4 mr-2" />
                          Excluir
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-500">Finalidade</span>
                      <Badge className={getPurposeColor(agent.purpose || 'SUPORTE')}>
                        {getPurposeLabel(agent.purpose || 'SUPORTE')}
                      </Badge>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-500">Modelo</span>
                      <span className="text-sm font-medium">{agent.ai_model}</span>
                    </div>

                    {agent.product_name && (
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-500">Produto</span>
                        <span className="text-sm font-medium truncate max-w-32">
                          {agent.product_name}
                        </span>
                      </div>
                    )}

                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-500">Status</span>
                      <Badge variant={agent.is_active ? "default" : "secondary"}>
                        {agent.is_active ? 'Ativo' : 'Inativo'}
                      </Badge>
                    </div>

                    <div className="pt-3 border-t">
                      <div className="flex items-center justify-between text-xs text-gray-500">
                        <span>Criado em {agent.created_at ? new Date(agent.created_at).toLocaleDateString('pt-BR') : 'N/A'}</span>
                        <div className="flex items-center space-x-1">
                          <MessageSquare className="h-3 w-3" />
                          <Target className="h-3 w-3" />
                          <Link2 className="h-3 w-3" />
                          <Share2 className="h-3 w-3" />
                        </div>
                      </div>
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
