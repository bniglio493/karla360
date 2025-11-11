'use client'

import { useState, useEffect, useCallback } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Share2,
  MessageCircle,
  Instagram,
  Facebook,
  Send,
  Globe,
  Smartphone,
  CheckCircle,
  Clock,
  ExternalLink,
  Loader2
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { AIAgent, AIAgentChannel, ChannelType } from '@/types/ai-agent'
import { WhatsAppWebConfigModal } from './whatsapp-web-config-modal'

interface AgentChannelsProps {
  agent: AIAgent
}

type ChannelAvailability = 'available' | 'coming_soon'

interface ChannelCard {
  type: ChannelType
  name: string
  description: string
  icon: typeof MessageCircle
  color: string
  price?: string
  priceColor?: string
  buttonText: string
  buttonVariant: 'default' | 'outline'
  status: ChannelAvailability
}

const channels: ChannelCard[] = [
  {
    type: 'WHATSAPP_WEB' as ChannelType,
    name: 'WhatsApp Web',
    description: 'Conecte seu agente com um WhatsApp Web.',
    icon: MessageCircle,
    color: 'bg-green-600',
    buttonText: 'Conectar',
    buttonVariant: 'outline' as const,
    status: 'available',
  },
  {
    type: 'WHATSAPP_META' as ChannelType,
    name: 'WhatsApp Meta',
    description: 'Vincule seu agente ao WhatsApp Oficial da Meta via Cloud API.',
    icon: MessageCircle,
    color: 'bg-green-500',
    price: 'Grátis',
    priceColor: 'bg-green-100 text-green-800',
    buttonText: 'Em breve',
    buttonVariant: 'outline' as const,
    status: 'coming_soon',
  },
  {
    type: 'INSTAGRAM' as ChannelType,
    name: 'Instagram',
    description: 'Automatize as mensagens do Direct do seu Instagram.',
    icon: Instagram,
    color: 'bg-gradient-to-r from-purple-500 to-pink-500',
    price: 'Grátis',
    priceColor: 'bg-green-100 text-green-800',
    buttonText: 'Em breve',
    buttonVariant: 'outline' as const,
    status: 'coming_soon',
  },
  {
    type: 'MESSENGER' as ChannelType,
    name: 'Messenger',
    description: 'Atenda os clientes que enviarem mensagem no Messenger da sua Página.',
    icon: Facebook,
    color: 'bg-blue-600',
    price: 'Grátis',
    priceColor: 'bg-green-100 text-green-800',
    buttonText: 'Em breve',
    buttonVariant: 'outline' as const,
    status: 'coming_soon',
  },
  {
    type: 'TELEGRAM' as ChannelType,
    name: 'Telegram',
    description: 'Crie um bot no Telegram e conecte ao seu agente.',
    icon: Send,
    color: 'bg-blue-500',
    price: 'Grátis',
    priceColor: 'bg-green-100 text-green-800',
    buttonText: 'Em breve',
    buttonVariant: 'outline' as const,
    status: 'coming_soon',
  },
  {
    type: 'WEB_CHAT' as ChannelType,
    name: 'Web Chat',
    description: 'Coloque seu agente para atender os visitantes do seu site.',
    icon: Globe,
    color: 'bg-purple-500',
    price: 'Grátis',
    priceColor: 'bg-green-100 text-green-800',
    buttonText: 'Em breve',
    buttonVariant: 'outline' as const,
    status: 'coming_soon',
  },
  {
    type: 'SMS' as ChannelType,
    name: 'SMS',
    description: 'Permite que o agente interaja com os clientes por mensagem de texto.',
    icon: Smartphone,
    color: 'bg-green-500',
    price: 'Grátis',
    priceColor: 'bg-green-100 text-green-800',
    buttonText: 'Em breve',
    buttonVariant: 'outline' as const,
    status: 'coming_soon',
  },
]

export function AgentChannels({ agent }: AgentChannelsProps) {
  const [agentChannels, setAgentChannels] = useState<AIAgentChannel[]>([])
  const [loading, setLoading] = useState(true)
  const [configModalOpen, setConfigModalOpen] = useState(false)
  const [selectedChannel, setSelectedChannel] = useState<AIAgentChannel | null>(null)
  const [selectedChannelType, setSelectedChannelType] = useState<ChannelType | null>(null)
  const [togglingChannel, setTogglingChannel] = useState<string | null>(null)
  const supabase = createClient()

  const fetchChannels = useCallback(async () => {
    try {
      if (!supabase) {
        setLoading(false)
        return
      }

      const { data, error } = await supabase
        .from('ai_agent_channels')
        .select('*')
        .eq('agent_id', agent.id)

      if (error) {
        console.error('Error fetching channels:', error)
        alert(`Erro ao buscar canais: ${error.message}`)
        return
      }

      setAgentChannels((data as any[]) || [])
    } catch (error) {
      console.error('Error in fetchChannels:', error)
      alert(`Erro inesperado ao buscar canais: ${error instanceof Error ? error.message : 'Erro desconhecido'}`)
    } finally {
      setLoading(false)
    }
  }, [supabase, agent.id])

  useEffect(() => {
    fetchChannels()
  }, [fetchChannels])

  const handleChannelToggle = async (channelType: ChannelType, isActive: boolean) => {
    const channelMeta = channels.find(c => c.type === channelType)
    if (!channelMeta || channelMeta.status !== 'available') {
      return
    }

    console.log('Toggling channel:', { channelType, isActive, agentId: agent.id })
    
    setTogglingChannel(channelType)
    
    try {
      if (!supabase) {
        console.error('Supabase client not available')
        alert('Erro: Cliente Supabase não disponível')
        return
      }

      const { data: { session } } = await supabase.auth.getSession()
      if (!session?.user) {
        console.error('No user session')
        alert('Erro: Sessão de usuário não encontrada')
        return
      }

      console.log('User session found:', session.user.id)

      if (isActive) {
        // Deactivate channel
        console.log('Deactivating channel...')
        const { error } = await supabase
          .from('ai_agent_channels')
          .update({ is_active: false })
          .eq('agent_id', agent.id)
          .eq('channel_type', channelType)

        if (error) {
          console.error('Error deactivating channel:', error)
          alert(`Erro ao desativar canal: ${error.message}`)
          return
        }
        console.log('Channel deactivated successfully')
      } else {
        // Activate channel
        console.log('Activating channel...')
        
        // First, check if channel already exists
        const { data: existingChannels, error: checkError } = await supabase
          .from('ai_agent_channels')
          .select('id')
          .eq('agent_id', agent.id)
          .eq('channel_type', channelType)

        if (checkError) {
          console.error('Error checking existing channel:', checkError)
          alert(`Erro ao verificar canal existente: ${checkError.message}`)
          return
        }

        const existingChannel = existingChannels?.[0] || null

        const channelConfig = {
          sessionName: `agent-${agent.id}`,
          phoneNumber: '',
          is_connected: false,
          lastUpdated: new Date().toISOString()
        }

        let error
        if (existingChannel) {
          // Update existing channel
          console.log('Updating existing channel...')
          const { error: updateError } = await supabase
            .from('ai_agent_channels')
            .update({
              is_active: true,
              config: channelConfig,
              updated_by: session.user.id,
              updated_at: new Date().toISOString(),
            })
            .eq('id', existingChannel.id)
          error = updateError
        } else {
          // Insert new channel
          console.log('Creating new channel...')
          const { error: insertError } = await supabase
            .from('ai_agent_channels')
            .insert({
              agent_id: agent.id,
              channel_type: channelType,
              is_active: true,
              config: channelConfig,
              created_by: session.user.id,
              updated_by: session.user.id,
            })
          error = insertError
        }

        if (error) {
          console.error('Error activating channel:', error)
          alert(`Erro ao ativar canal: ${error.message}`)
          return
        }
        console.log('Channel activated successfully')
      }

      // Refresh channels list
      await fetchChannels()
      console.log('Channels refreshed')
    } catch (error) {
      console.error('Error in handleChannelToggle:', error)
      alert(`Erro inesperado: ${error instanceof Error ? error.message : 'Erro desconhecido'}`)
    } finally {
      setTogglingChannel(null)
    }
  }

  const getChannelStatus = useCallback((channelType: ChannelType) => {
    const channel = agentChannels.find(c => c.channel_type === channelType)
    return channel?.is_active || false
  }, [agentChannels])

  const handleConfigureChannel = (channelType: ChannelType) => {
    const channelMeta = channels.find(c => c.type === channelType)
    if (!channelMeta || channelMeta.status !== 'available') {
      return
    }

    const channel = agentChannels.find(c => c.channel_type === channelType)
    setSelectedChannel(channel || null)
    setSelectedChannelType(channelType)
    setConfigModalOpen(true)
  }

  const handleSaveChannelConfig = async (config: any) => {
    try {
      if (!supabase) {
        console.error('Supabase client not available')
        return
      }

      const { data: { session } } = await supabase.auth.getSession()
      if (!session?.user) return

      const channelType = selectedChannelType || selectedChannel?.channel_type || 'WHATSAPP_WEB'
      
      // Check if channel already exists
      const { data: existingChannels, error: checkError } = await supabase
        .from('ai_agent_channels')
        .select('id')
        .eq('agent_id', agent.id)
        .eq('channel_type', channelType)

      if (checkError) {
        console.error('Error checking existing channel:', checkError)
        return
      }

      const existingChannel = existingChannels?.[0] || null

      let error
      if (existingChannel) {
        // Update existing channel
        const { error: updateError } = await supabase
          .from('ai_agent_channels')
          .update({
            is_active: true,
            config: config,
            updated_by: session.user.id,
            updated_at: new Date().toISOString(),
          })
          .eq('id', existingChannel.id)
        error = updateError
      } else {
        // Insert new channel
        const { error: insertError } = await supabase
          .from('ai_agent_channels')
          .insert({
            agent_id: agent.id,
            channel_type: channelType,
            is_active: true,
            config: config,
            created_by: session.user.id,
            updated_by: session.user.id,
          })
        error = insertError
      }

      if (error) {
        console.error('Error saving channel config:', error)
        return
      }

      fetchChannels()
    } catch (error) {
      console.error('Error:', error)
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Canais</h2>
        <p className="text-gray-600 dark:text-gray-400">
          Conecte seu agente aos canais de comunicação para atender seus clientes
        </p>
      </div>

      {/* Channels Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {channels.map((channel) => {
        const Icon = channel.icon
        const isActive = getChannelStatus(channel.type)
        const isComingSoon = channel.status !== 'available'

          return (
            <Card key={channel.type} className="hover:shadow-lg transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-3">
                    <div className={`p-3 rounded-lg ${channel.color} text-white`}>
                      <Icon className="h-6 w-6" />
                    </div>
                    <div>
                      <CardTitle className="text-lg flex items-center space-x-2">
                        <span>{channel.name}</span>
                        {isComingSoon && (
                          <Badge variant="outline" className="text-xs">
                            <Clock className="h-3 w-3 mr-1" />
                            Em breve
                          </Badge>
                        )}
                      </CardTitle>
                      {channel.price && (
                        <Badge className={`${channel.priceColor ?? 'bg-gray-100 text-gray-800'} text-xs`}>
                          {channel.price}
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
                  {channel.description}
                </CardDescription>
                
                <div className="space-y-3">
                  <Button
                    variant={isActive ? "outline" : channel.buttonVariant}
                    className={`w-full ${
                      isActive
                        ? 'bg-green-100 text-green-800 border border-green-300 hover:bg-green-100 hover:text-green-800'
                        : ''
                    }`}
                    onClick={() => {
                      if (isComingSoon) return
                      if (!isActive) {
                        handleConfigureChannel(channel.type)
                        return
                      }
                      handleChannelToggle(channel.type, isActive)
                    }}
                    disabled={togglingChannel === channel.type || isComingSoon}
                  >
                    {togglingChannel === channel.type ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Processando...
                      </>
                    ) : isComingSoon ? (
                      <>
                        <Clock className="h-4 w-4 mr-2" />
                        {channel.buttonText}
                      </>
                    ) : isActive ? (
                      <>
                        <CheckCircle className="h-4 w-4 mr-2 text-green-600" />
                        Conectado
                      </>
                    ) : (
                      <>
                        <ExternalLink className="h-4 w-4 mr-2" />
                        {channel.buttonText}
                      </>
                    )}
                  </Button>

                  {isActive && (
                    <div className="text-center">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-xs"
                        onClick={() => handleConfigureChannel(channel.type)}
                      >
                        Ver QR Code
                      </Button>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Connected Channels Summary */}
      {agentChannels.filter(c => c.is_active).length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Share2 className="h-5 w-5" />
              <span>Canais Conectados</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {agentChannels
                .filter(c => c.is_active)
                .map((channel) => {
                  const channelInfo = channels.find(c => c.type === channel.channel_type)
                  const Icon = channelInfo?.icon || Share2
                  
                  return (
                    <div
                      key={channel.id}
                      className="flex items-center space-x-2 p-3 bg-green-50 dark:bg-green-900/20 rounded-lg"
                    >
                      <Icon className="h-4 w-4 text-green-600" />
                      <span className="text-sm font-medium text-green-800 dark:text-green-200">
                        {channelInfo?.name}
                      </span>
                    </div>
                  )
                })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Help Text */}
      <Card className="bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800">
        <CardContent className="pt-6">
          <div className="flex items-start space-x-3">
            <Clock className="h-5 w-5 text-blue-600 mt-0.5" />
            <div>
              <h4 className="font-medium text-blue-900 dark:text-blue-100">
                Dica de configuração
              </h4>
              <p className="text-sm text-blue-700 dark:text-blue-300 mt-1">
                Após conectar o canal WhatsApp Web, use o botão "Ver QR Code" para finalizar a autenticação no dispositivo desejado.
              </p>
              <p className="text-sm text-blue-700 dark:text-blue-300 mt-1">
                Os demais canais estão em fase final de homologação e aparecerão como "Em breve" até liberarmos com segurança.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Configuration Modals */}
      {configModalOpen && selectedChannelType === 'WHATSAPP_WEB' && (
        <WhatsAppWebConfigModal
          isOpen={configModalOpen}
          onClose={() => {
            setConfigModalOpen(false)
            setSelectedChannel(null)
            setSelectedChannelType(null)
          }}
          agent={agent}
          channel={selectedChannel || undefined}
          onSave={handleSaveChannelConfig}
        />
      )}

    </div>
  )
}
