'use client'

import { useState, useEffect, useMemo, useCallback } from 'react'
import { useParams, useRouter, useSearchParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { 
  ArrowLeft,
  Bot, 
  Settings, 
  MessageSquare, 
  Target, 
  Link2, 
  Share2,
  Clock,
  User,
  Building,
  Play,
  Edit,
  Save
} from 'lucide-react'
import { AIAgent } from '@/types/ai-agent'
import { AgentProfile } from '@/components/ai-agents/agent-profile'
import { AgentWork } from '@/components/ai-agents/agent-work'
import { AgentTraining } from '@/components/ai-agents/agent-training'
import { AgentIntentions } from '@/components/ai-agents/agent-intentions'
import { AgentIntegrations } from '@/components/ai-agents/agent-integrations'
import { AgentChannels } from '@/components/ai-agents/agent-channels'
import { AgentSettings } from '@/components/ai-agents/agent-settings'

type TabType = 'perfil' | 'trabalho' | 'treinamentos' | 'intencoes' | 'integracoes' | 'canais' | 'configuracoes'

const tabs = [
  { id: 'perfil', label: 'Perfil', icon: User },
  { id: 'trabalho', label: 'Trabalho', icon: Building },
  { id: 'treinamentos', label: 'Treinamentos', icon: Clock },
  { id: 'intencoes', label: 'Intenções', icon: Target },
  { id: 'integracoes', label: 'Integrações', icon: Link2 },
  { id: 'canais', label: 'Canais', icon: Share2 },
  { id: 'configuracoes', label: 'Configurações', icon: Settings },
]

export default function AgentDetailPage() {
  const params = useParams()
  const router = useRouter()
  const searchParams = useSearchParams()
  const [agent, setAgent] = useState<AIAgent | null>(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<TabType>('perfil')
  const [isEditing, setIsEditing] = useState(false)
  const supabase = createClient()

  const resolveOrganizationId = useCallback(async () => {
    if (!supabase) return null

    const { data: { user }, error: userError } = await supabase.auth.getUser()
    if (userError) {
      console.error('Erro ao obter usuário:', userError)
      return null
    }

    if (!user) {
      console.warn('Usuário não autenticado')
      return null
    }

    let organizationId: string | null = null

    const { data: userData, error: userDataError } = await supabase
      .from('users')
      .select('primary_organization_id')
      .eq('id', user.id)
      .maybeSingle()

    if (userDataError) {
      console.error('Erro ao buscar usuário na tabela users:', userDataError)
    }

    if (userData?.primary_organization_id) {
      organizationId = userData.primary_organization_id
    } else {
      const { data: membership, error: membershipError } = await supabase
        .from('memberships')
        .select('organization_id')
        .eq('user_id', user.id)
        .eq('is_active', true)
        .maybeSingle()

      if (membershipError) {
        console.error('Erro ao buscar membership do usuário:', membershipError)
      }

      if (membership?.organization_id) {
        organizationId = membership.organization_id
      }
    }

    if (!organizationId) {
      console.warn('Usuário sem organização ativa')
    }

    return organizationId
  }, [supabase])

  // Memoize agent to prevent unnecessary re-renders
  const memoizedAgent = useMemo(
    () => agent,
    [agent?.id, agent?.name, agent?.role, agent?.updated_at, agent?.is_active]
  )

  // Verificar se há tab na URL
  useEffect(() => {
    const tab = searchParams.get('tab')
    if (tab && ['perfil', 'trabalho', 'treinamentos', 'intencoes', 'integracoes', 'canais', 'configuracoes'].includes(tab)) {
      setActiveTab(tab as TabType)
    }
  }, [searchParams])

  const fetchAgent = useCallback(async (agentId: string) => {
    try {
      if (!supabase) return

      const organizationId = await resolveOrganizationId()
      if (!organizationId) {
        setAgent(null)
        setLoading(false)
        return
      }

      console.log('Fetching agent with ID:', agentId, 'for organization:', organizationId)

      const { data, error } = await supabase
        .from('ai_agents')
        .select('*')
        .eq('id', agentId)
        .eq('organization_id', organizationId)
        .eq('is_active', true)
        .single()

      if (error) {
        console.error('Error fetching agent:', error)
        console.error('Error details:', error.message, error.details, error.hint)
        return
      }

      console.log('Agent fetched successfully:', data)
      setAgent(data)
    } catch (error) {
      console.error('Error in fetchAgent:', error)
    } finally {
      setLoading(false)
    }
  }, [supabase, resolveOrganizationId])

  useEffect(() => {
    if (params.id) {
      fetchAgent(params.id as string)
    }
  }, [params.id, fetchAgent])

  const handleSave = async () => {
    if (!agent || !supabase) return

    try {
      console.log('Salvando configurações do agente:', agent)

      const organizationId = await resolveOrganizationId()
      if (!organizationId || organizationId !== agent.organization_id) {
        alert('Não foi possível validar a organização do agente.')
        return
      }

      const { data: { session }, error: sessionError } = await supabase.auth.getSession()
      if (sessionError) {
        console.error('Erro ao obter sessão:', sessionError)
        alert('Erro ao validar sessão do usuário.')
        return
      }

      if (!session?.user) {
        alert('Sessão expirada. Faça login novamente.')
        return
      }

      const {
        id: _id,
        organization_id: _organizationId,
        user_id: _userId,
        created_at: _createdAt,
        created_by: _createdBy,
        updated_at: _updatedAt,
        updated_by: _updatedBy,
        ...updatableFields
      } = agent

      const updatePayload = {
        ...updatableFields,
        updated_at: new Date().toISOString(),
        updated_by: session.user.id,
      }

      const { error } = await supabase
        .from('ai_agents')
        .update({
          ...updatePayload,
        })
        .eq('id', agent.id)
        .eq('organization_id', organizationId)

      if (error) {
        console.error('Error updating agent:', error)
        alert(`Erro ao salvar: ${error.message}`)
        return
      }

      console.log('Configurações salvas com sucesso!')
      setIsEditing(false)
      alert('Configurações salvas com sucesso!')
    } catch (error) {
      console.error('Error:', error)
      alert(`Erro inesperado: ${error}`)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (!agent) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Bot className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-white">
            Agente não encontrado
          </h3>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            O agente que você está procurando não existe ou foi removido.
          </p>
          <div className="mt-6">
            <Button onClick={() => router.push('/dashboard/corretor/agentes-ia')}>
              Voltar para Agentes
            </Button>
          </div>
        </div>
      </div>
    )
  }

  const renderTabContent = () => {
    switch (activeTab) {
      case 'perfil':
        return <AgentProfile agent={agent} setAgent={setAgent} isEditing={isEditing} />
      case 'trabalho':
        return <AgentWork agent={agent} setAgent={setAgent} isEditing={isEditing} />
      case 'treinamentos':
        return <AgentTraining agent={agent} />
      case 'intencoes':
        return <AgentIntentions agent={agent} />
      case 'integracoes':
        return <AgentIntegrations agent={agent} />
      case 'canais':
        return <AgentChannels agent={memoizedAgent} />
      case 'configuracoes':
        return <AgentSettings agent={agent} setAgent={setAgent} isEditing={isEditing} />
      default:
        return null
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Header */}
        <div className="mb-6">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="flex items-center space-x-4">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => router.push('/dashboard/corretor/agentes-ia')}
                className="flex items-center space-x-2"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Voltar</span>
              </Button>
              <div>
                <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 dark:text-white">
                  Dados do agente
                </h1>
                <p className="mt-1 text-sm lg:text-base text-gray-600 dark:text-gray-400">
                  Visualize informações, faça treinamentos, ative integrações ou conecte os canais de atendimento
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                onClick={() => router.push(`/dashboard/corretor/agentes-ia/${agent.id}/teste`)}
                className="flex items-center space-x-2"
                size="sm"
              >
                <Play className="h-4 w-4" />
                <span className="hidden sm:inline">Teste sua IA</span>
                <span className="sm:hidden">Teste</span>
              </Button>
              <Button
                variant={isEditing ? "default" : "outline"}
                onClick={isEditing ? handleSave : () => setIsEditing(true)}
                className="flex items-center space-x-2"
                size="sm"
              >
                {isEditing ? (
                  <>
                    <Save className="h-4 w-4" />
                    <span>Salvar</span>
                  </>
                ) : (
                  <>
                    <Edit className="h-4 w-4" />
                    <span>Editar</span>
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-6">
          {/* Sidebar */}
          <div className="w-full lg:w-64 flex-shrink-0">
            <Card>
              <CardHeader className="pb-4">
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
                  <div className="min-w-0 flex-1">
                    <CardTitle className="text-lg truncate">{agent.name}</CardTitle>
                    <CardDescription className="text-sm truncate">
                      {agent.role || 'Agente IA'}
                    </CardDescription>
                  </div>
                </div>
                <div className="mt-3">
                  <Badge variant="outline" className="text-xs">
                    {agent.ai_model || 'Modelo não definido'}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="pt-0">
                <nav className="space-y-1">
                  {tabs.map((tab) => {
                    const Icon = tab.icon
                    const isActive = activeTab === tab.id
                    return (
                      <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id as TabType)}
                        className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                          isActive
                            ? 'bg-primary text-primary-foreground'
                            : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                        }`}
                      >
                        <Icon className="h-4 w-4 flex-shrink-0" />
                        <span className="truncate">{tab.label}</span>
                      </button>
                    )
                  })}
                </nav>
              </CardContent>
            </Card>
          </div>

          {/* Main Content */}
          <div className="flex-1 min-w-0">
            <div className="max-w-4xl">
              {renderTabContent()}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
