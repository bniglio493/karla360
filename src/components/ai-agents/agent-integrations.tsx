'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { 
  Link2, 
  Volume2, 
  Calendar, 
  Zap, 
  CheckCircle,
  Clock,
  ExternalLink,
  Settings,
  XCircle
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { AIAgent, AIAgentIntegration, IntegrationType } from '@/types/ai-agent'
import { GoogleCalendarModal } from './google-calendar-modal'

interface AgentIntegrationsProps {
  agent: AIAgent
}

type IntegrationStatus = 'available' | 'coming_soon'

const integrations = [
  {
    type: 'ELEVENLABS' as IntegrationType,
    name: 'ElevenLabs',
    description: 'Com ElevenLabs você da a capacidade do seu agente responder seus clientes em áudio, tornando ainda mais humanizado.',
    icon: Volume2,
    color: 'bg-teal-500',
    buttonText: 'Em breve',
    buttonVariant: 'outline' as const,
    status: 'coming_soon' as IntegrationStatus,
  },
  {
    type: 'GOOGLE_CALENDAR' as IntegrationType,
    name: 'Google Calendar',
    description: 'Com google calendar sua agente será capaz de agendar reuniões, criar link da chamada e já enviar os convites.',
    icon: Calendar,
    color: 'bg-blue-500',
    buttonText: 'CONFIGURAR INTEGRAÇÃO',
    buttonVariant: 'outline' as const,
    status: 'available' as IntegrationStatus,
  },
  {
    type: 'ZAPIER' as IntegrationType,
    name: 'Zapier',
    description: 'Conecte seu agente a mais de 8 mil ferramentas com zapier.',
    icon: Zap,
    color: 'bg-orange-500',
    buttonText: 'Em breve',
    buttonVariant: 'outline' as const,
    status: 'coming_soon' as IntegrationStatus,
  },
]

export function AgentIntegrations({ agent }: AgentIntegrationsProps) {
  const [agentIntegrations, setAgentIntegrations] = useState<AIAgentIntegration[]>([])
  const [loading, setLoading] = useState(true)
  const [googleCalendarModal, setGoogleCalendarModal] = useState({
    isOpen: false,
    status: 'idle' as 'idle' | 'connecting' | 'success' | 'error' | 'denied',
    errorMessage: '',
  })
  const supabase = createClient()

  useEffect(() => {
    fetchIntegrations()
    
    // ✨ NOVO: Verificar se voltou do OAuth do Google
    const urlParams = new URLSearchParams(window.location.search)
    const googleAuth = urlParams.get('google_auth')
    
    if (googleAuth === 'success') {
      setGoogleCalendarModal({ isOpen: true, status: 'success', errorMessage: '' })
      window.history.replaceState({}, '', window.location.pathname + '?tab=integracoes')
      // Recarregar integrações após pequeno delay para garantir que o banco atualizou
      setTimeout(() => fetchIntegrations(), 1000)
    } else if (googleAuth === 'denied') {
      setGoogleCalendarModal({ isOpen: true, status: 'denied', errorMessage: '' })
      window.history.replaceState({}, '', window.location.pathname + '?tab=integracoes')
    } else if (googleAuth === 'error') {
      const errorMsg = urlParams.get('message') || 'Erro desconhecido'
      setGoogleCalendarModal({ isOpen: true, status: 'error', errorMessage: decodeURIComponent(errorMsg) })
      window.history.replaceState({}, '', window.location.pathname + '?tab=integracoes')
    }
  }, [agent.id])

  const fetchIntegrations = async () => {
    if (!supabase) return
    
    try {
      const { data, error } = await supabase
        .from('ai_agent_integrations')
        .select('*')
        .eq('agent_id', agent.id)

      if (error) {
        console.error('Error fetching integrations:', error)
        return
      }

      setAgentIntegrations((data as any[]) || [])
    } catch (error) {
      console.error('Error:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleIntegrationToggle = async (integrationType: IntegrationType, isActive: boolean) => {
    if (!supabase) return
    const integrationMeta = integrations.find(i => i.type === integrationType)
    if (!integrationMeta || integrationMeta.status !== 'available') {
      return
    }
    
    // ✨ NOVO: Para Google Calendar, abrir modal e redirecionar para OAuth
    if (integrationType === 'GOOGLE_CALENDAR' && !isActive) {
      setGoogleCalendarModal({ isOpen: true, status: 'idle', errorMessage: '' })
      return
    }

    // ✨ NOVO: Para desconectar Google Calendar
    if (integrationType === 'GOOGLE_CALENDAR' && isActive) {
      if (!confirm('Deseja desconectar o Google Calendar? Você precisará autorizar novamente para usar agendamentos.')) {
        return
      }
      
      try {
        console.log('🔓 Desconectando Google Calendar...')
        const response = await fetch('/api/integrations/google/revoke', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ agentId: agent.id })
        })
        
        const result = await response.json()
        console.log('📡 Resposta da API:', result)
        
        if (response.ok) {
          console.log('✅ Desconectado com sucesso! Recarregando integrações...')
          await fetchIntegrations()
          alert('Google Calendar desconectado com sucesso!')
        } else {
          console.error('❌ Erro ao desconectar:', result)
          alert('Erro ao desconectar: ' + (result.error || 'Erro desconhecido'))
        }
      } catch (error) {
        console.error('❌ Erro ao revogar acesso:', error)
        alert('Erro ao desconectar Google Calendar. Veja o console.')
      }
      return
    }
    
    try {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session?.user) return

      if (isActive) {
        // Deactivate integration
        const { error } = await supabase
          .from('ai_agent_integrations')
          .update({ is_active: false })
          .eq('agent_id', agent.id)
          .eq('integration_type', integrationType)

        if (error) {
          console.error('Error deactivating integration:', error)
          return
        }
      } else {
        // Activate integration
        const { error } = await supabase
          .from('ai_agent_integrations')
          .upsert({
            agent_id: agent.id,
            integration_type: integrationType,
            is_active: true,
            created_by: session.user.id,
          })

        if (error) {
          console.error('Error activating integration:', error)
          return
        }
      }

      fetchIntegrations()
    } catch (error) {
      console.error('Error:', error)
    }
  }

  const getIntegrationStatus = (integrationType: IntegrationType) => {
    const integration = agentIntegrations.find(i => i.integration_type === integrationType)
    return integration?.is_active || false
  }

  const getIntegrationConfig = (integrationType: IntegrationType) => {
    const integration = agentIntegrations.find(i => i.integration_type === integrationType)
    return integration?.config || {}
  }

  const handleGoogleCalendarConnect = () => {
    setGoogleCalendarModal(prev => ({ ...prev, status: 'connecting' }))
    // Redirecionar para rota de autorização OAuth
    window.location.href = `/api/integrations/google/authorize?agent_id=${agent.id}`
  }

  const handleGoogleCalendarModalClose = () => {
    setGoogleCalendarModal({ isOpen: false, status: 'idle', errorMessage: '' })
    // Recarregar integrações se foi sucesso
    if (googleCalendarModal.status === 'success') {
      fetchIntegrations()
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Integrações</h2>
        <p className="text-gray-600 dark:text-gray-400">
          Conecte o seu agente a outros aplicativos, isso permite que ele obtenha informações mais precisas ou agende reuniões para você.
        </p>
      </div>

      {/* Integrations Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {integrations.map((integration) => {
          const Icon = integration.icon
          const isActive = getIntegrationStatus(integration.type)
          const config = getIntegrationConfig(integration.type)
          const isComingSoon = integration.status !== 'available'

          return (
            <Card key={integration.type} className="hover:shadow-lg transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-3">
                    <div className={`p-3 rounded-lg ${integration.color} text-white`}>
                      <Icon className="h-6 w-6" />
                    </div>
                    <div>
                      <CardTitle className="text-lg">{integration.name}</CardTitle>
                      {isComingSoon && (
                        <Badge variant="outline" className="text-xs">
                          <Clock className="h-3 w-3 mr-1" />
                          Em breve
                        </Badge>
                      )}
                    </div>
                  </div>
                  {isActive && (
                    <CheckCircle className="h-5 w-5 text-green-500" />
                  )}
                </div>
              </CardHeader>
              <CardContent className="pt-0">
                <CardDescription className="mb-4">
                  {integration.description}
                </CardDescription>
                
                <div className="space-y-3">
                  {/* Botão de Status */}
                  {isActive ? (
                    <div className="flex items-center justify-center gap-2 p-3 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
                      <CheckCircle className="h-4 w-4 text-green-600" />
                      <span className="text-sm font-medium text-green-800 dark:text-green-200">
                        Conectado
                      </span>
                    </div>
                  ) : (
                    <Button
                      variant={integration.buttonVariant}
                      className="w-full"
                      onClick={() => !isComingSoon && handleIntegrationToggle(integration.type, isActive)}
                      disabled={isComingSoon}
                    >
                      {isComingSoon ? (
                        <>
                          <Clock className="h-4 w-4 mr-2" />
                          {integration.buttonText}
                        </>
                      ) : (
                        <>
                          <ExternalLink className="h-4 w-4 mr-2" />
                          {integration.buttonText}
                        </>
                      )}
                    </Button>
                  )}

                  {/* Botões de Ação quando Ativo */}
                  {isActive && !isComingSoon && (
                    <div className="flex gap-2">
                      {integration.type === 'GOOGLE_CALENDAR' && (
                        <Button
                          variant="outline"
                          className="flex-1"
                          onClick={() => {
                            window.location.href = `/dashboard/corretor/agentes-ia/${agent.id}/integrations/google-calendar/setup`
                          }}
                        >
                          <Settings className="h-4 w-4 mr-2" />
                          Configurar
                        </Button>
                      )}
                      <Button
                        variant="outline"
                        className={integration.type === 'GOOGLE_CALENDAR' ? 'flex-1' : 'w-full'}
                        onClick={() => handleIntegrationToggle(integration.type, isActive)}
                      >
                        <XCircle className="h-4 w-4 mr-2" />
                        Desconectar
                      </Button>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Active Integrations Summary */}
      {agentIntegrations.filter(i => i.is_active).length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Link2 className="h-5 w-5" />
              <span>Integrações Ativas</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {agentIntegrations
                .filter(i => i.is_active)
                .map((integration) => {
                  const integrationInfo = integrations.find(i => i.type === integration.integration_type)
                  const Icon = integrationInfo?.icon || Link2
                  
                  return (
                    <div
                      key={integration.id}
                      className="flex items-center space-x-2 p-3 bg-green-50 dark:bg-green-900/20 rounded-lg"
                    >
                      <Icon className="h-4 w-4 text-green-600" />
                      <span className="text-sm font-medium text-green-800 dark:text-green-200">
                        {integrationInfo?.name}
                      </span>
                    </div>
                  )
                })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* MCP Servers Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Link2 className="h-5 w-5" />
            <span>Servidores MCP</span>
          </CardTitle>
          <CardDescription>
            Conecte seu agente de IA com servidores MCP e permita que ele acesse dados e outras ferramentas de forma segura e inteligente.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <div className="w-16 h-16 mx-auto bg-teal-100 dark:bg-teal-900/20 rounded-full flex items-center justify-center mb-4">
              <Link2 className="h-8 w-8 text-teal-600" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
              MCP Server
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
              Adicione um servidor MCP ao seu agente e permita ele se conectar com outras ferramentas.
            </p>
            <Button variant="outline">
              <ExternalLink className="h-4 w-4 mr-2" />
              Conectar Servidor MCP
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Help Text */}
      <Card className="bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800">
        <CardContent className="pt-6">
          <div className="flex items-start space-x-3">
            <Clock className="h-5 w-5 text-blue-600 mt-0.5" />
            <div>
              <h4 className="font-medium text-blue-900 dark:text-blue-100">
                Dica de integração
              </h4>
              <p className="text-sm text-blue-700 dark:text-blue-300 mt-1">
                As integrações permitem que seu agente acesse dados externos e execute ações 
                em outras plataformas. Configure as credenciais necessárias para cada integração.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Google Calendar Modal */}
      <GoogleCalendarModal
        isOpen={googleCalendarModal.isOpen}
        onClose={handleGoogleCalendarModalClose}
        status={googleCalendarModal.status}
        errorMessage={googleCalendarModal.errorMessage}
        onConnect={handleGoogleCalendarConnect}
      />
    </div>
  )
}
