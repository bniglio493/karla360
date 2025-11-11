'use client'

import { useState, useEffect } from 'react'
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
  Loader2,
  Zap,
  AlertTriangle
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { AIAgent, AIAgentChannel, ChannelType } from '@/types/ai-agent'
import { WhatsAppWebConfigModal } from './whatsapp-web-config-modal'
import { BaileysStatus } from './baileys-status'
import { ChannelTypeSelector } from './channel-type-selector'
import { useWhatsAppUnified } from '@/hooks/use-whatsapp-unified'

interface AgentChannelsProps {
  agent: AIAgent
}

const channels = [
  {
    type: 'TELEGRAM' as ChannelType,
    name: 'Telegram',
    description: 'Crie um bot no telegram e conecte ele ao seu Agente.',
    icon: Send,
    color: 'bg-blue-500',
    price: 'Grátis',
    priceColor: 'bg-green-100 text-green-800',
    buttonText: 'Conectar Grátis',
    buttonVariant: 'default' as const,
  },
  {
    type: 'WHATSAPP_META' as ChannelType,
    name: 'WhatsApp Meta',
    description: 'Vincule seu agente ao WhatsApp Oficial da Meta via Cloud API.',
    icon: MessageCircle,
    color: 'bg-green-500',
    price: 'Grátis',
    priceColor: 'bg-green-100 text-green-800',
    buttonText: 'Conectar Grátis',
    buttonVariant: 'default' as const,
  },
  {
    type: 'WHATSAPP_WEB' as ChannelType,
    name: 'WhatsApp Web (Legado)',
    description: 'Conecte via WhatsApp Web usando navegador (menos estável).',
    icon: Smartphone,
    color: 'bg-orange-500',
    price: 'Grátis',
    priceColor: 'bg-orange-100 text-orange-800',
    buttonText: 'Conectar',
    buttonVariant: 'outline' as const,
    deprecated: true,
  },
  {
    type: 'BAILEYS' as ChannelType,
    name: 'Baileys (Recomendado)',
    description: 'Conexão direta com WhatsApp, mais estável e eficiente.',
    icon: Zap,
    color: 'bg-green-600',
    price: 'Grátis',
    priceColor: 'bg-green-100 text-green-800',
    buttonText: 'Conectar',
    buttonVariant: 'default' as const,
    recommended: true,
  },
  {
    type: 'INSTAGRAM' as ChannelType,
    name: 'Instagram',
    description: 'Conecte seu agente ao Instagram para responder mensagens diretas.',
    icon: Instagram,
    color: 'bg-pink-500',
    price: 'Em Breve',
    priceColor: 'bg-gray-100 text-gray-800',
    buttonText: 'Em Breve',
    buttonVariant: 'outline' as const,
    disabled: true,
  },
  {
    type: 'FACEBOOK' as ChannelType,
    name: 'Facebook',
    description: 'Conecte seu agente ao Facebook Messenger.',
    icon: Facebook,
    color: 'bg-blue-600',
    price: 'Em Breve',
    priceColor: 'bg-gray-100 text-gray-800',
    buttonText: 'Em Breve',
    buttonVariant: 'outline' as const,
    disabled: true,
  },
  {
    type: 'WEBHOOK' as ChannelType,
    name: 'Webhook',
    description: 'Configure webhooks para receber notificações de eventos.',
    icon: Globe,
    color: 'bg-purple-500',
    price: 'Grátis',
    priceColor: 'bg-green-100 text-green-800',
    buttonText: 'Configurar',
    buttonVariant: 'outline' as const,
  },
]

export function AgentChannelsUpdated({ agent }: AgentChannelsProps) {
  const [channelsData, setChannelsData] = useState<AIAgentChannel[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedChannel, setSelectedChannel] = useState<ChannelType | null>(null)
  const [whatsappChannelType, setWhatsappChannelType] = useState<'BAILEYS' | 'WHATSAPP_WEB'>('BAILEYS')
  const [showWhatsAppConfig, setShowWhatsAppConfig] = useState(false)
  
  const supabase = createClient()
  
  // Hook unificado para WhatsApp
  const whatsappHook = useWhatsAppUnified(agent.id, whatsappChannelType)

  useEffect(() => {
    loadChannels()
  }, [agent.id])

  const loadChannels = async () => {
    try {
      setLoading(true)
      const { data, error } = await supabase
        .from('ai_agent_channels')
        .select('*')
        .eq('agent_id', agent.id)
        .eq('is_active', true)

      if (error) throw error

      setChannelsData(data || [])
    } catch (error) {
      console.error('Erro ao carregar canais:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleChannelClick = (channelType: ChannelType) => {
    if (channelType === 'WHATSAPP_WEB' || channelType === 'BAILEYS') {
      setSelectedChannel(channelType)
      setWhatsappChannelType(channelType === 'BAILEYS' ? 'BAILEYS' : 'WHATSAPP_WEB')
      setShowWhatsAppConfig(true)
    } else {
      // Implementar outros canais
      console.log('Canal não implementado:', channelType)
    }
  }

  const getChannelStatus = (channelType: ChannelType) => {
    const channel = channelsData.find(c => c.channel_type === channelType)
    
    if (channelType === 'WHATSAPP_WEB' || channelType === 'BAILEYS') {
      const status = whatsappHook.status
      if (status?.isConnected) {
        return { status: 'connected', text: 'Conectado', color: 'bg-green-100 text-green-800' }
      } else if (status?.qrCode) {
        return { status: 'qr', text: 'Aguardando QR', color: 'bg-yellow-100 text-yellow-800' }
      } else if (status?.error) {
        return { status: 'error', text: 'Erro', color: 'bg-red-100 text-red-800' }
      }
    }
    
    if (channel) {
      return { status: 'connected', text: 'Conectado', color: 'bg-green-100 text-green-800' }
    }
    
    return { status: 'disconnected', text: 'Desconectado', color: 'bg-gray-100 text-gray-800' }
  }

  const getChannelIcon = (channelType: ChannelType) => {
    const channel = channels.find(c => c.type === channelType)
    return channel?.icon || MessageCircle
  }

  const getChannelColor = (channelType: ChannelType) => {
    const channel = channels.find(c => c.type === channelType)
    return channel?.color || 'bg-gray-500'
  }

  const getChannelName = (channelType: ChannelType) => {
    const channel = channels.find(c => c.type === channelType)
    return channel?.name || channelType
  }

  const getChannelDescription = (channelType: ChannelType) => {
    const channel = channels.find(c => c.type === channelType)
    return channel?.description || 'Canal de comunicação'
  }

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-center">
            <Loader2 className="h-6 w-6 animate-spin mr-2" />
            <span>Carregando canais...</span>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* Cabeçalho */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Share2 className="h-5 w-5" />
            Canais de Comunicação
          </CardTitle>
          <CardDescription>
            Configure os canais onde seu agente irá atender clientes
          </CardDescription>
        </CardHeader>
      </Card>

      {/* Seletor de tipo de canal WhatsApp */}
      <ChannelTypeSelector
        value={whatsappChannelType}
        onChange={setWhatsappChannelType}
        disabled={showWhatsAppConfig}
      />

      {/* Status do WhatsApp */}
      {(whatsappChannelType === 'BAILEYS' || whatsappChannelType === 'WHATSAPP_WEB') && (
        <div className="space-y-4">
          {whatsappChannelType === 'BAILEYS' ? (
            <BaileysStatus 
              agentId={agent.id} 
              onStatusChange={(status) => {
                console.log('Status Baileys atualizado:', status)
              }}
            />
          ) : (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Smartphone className="h-5 w-5" />
                  WhatsApp Web (Legado)
                </CardTitle>
                <CardDescription>
                  Status da conexão WhatsApp Web
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 text-yellow-600" />
                    <span className="text-sm text-yellow-800">
                      WhatsApp Web está em modo legado. Recomendamos migrar para Baileys.
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* Lista de canais */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {channels.map((channel) => {
          const Icon = channel.icon
          const status = getChannelStatus(channel.type)
          const isWhatsApp = channel.type === 'WHATSAPP_WEB' || channel.type === 'BAILEYS'
          const isActive = isWhatsApp ? whatsappHook.status?.isConnected : !!channelsData.find(c => c.channel_type === channel.type)

          return (
            <Card 
              key={channel.type}
              className={`cursor-pointer transition-all duration-200 hover:shadow-md ${
                isActive ? 'ring-2 ring-green-500' : ''
              } ${channel.disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
              onClick={() => !channel.disabled && handleChannelClick(channel.type)}
            >
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className={`p-3 rounded-lg ${channel.color} text-white`}>
                    <Icon className="h-6 w-6" />
                  </div>
                  <div className="flex items-center gap-2">
                    {channel.recommended && (
                      <Badge variant="default" className="bg-green-500 text-xs">
                        Recomendado
                      </Badge>
                    )}
                    {channel.deprecated && (
                      <Badge variant="outline" className="border-orange-500 text-orange-600 text-xs">
                        Legado
                      </Badge>
                    )}
                    <Badge className={status.color}>
                      {status.text}
                    </Badge>
                  </div>
                </div>

                <h3 className="font-semibold text-lg mb-2">{channel.name}</h3>
                <p className="text-sm text-gray-600 mb-4">{channel.description}</p>

                <div className="flex items-center justify-between">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${channel.priceColor}`}>
                    {channel.price}
                  </span>
                  <Button
                    variant={channel.buttonVariant}
                    size="sm"
                    disabled={channel.disabled || loading}
                    className={isActive ? 'bg-green-500 hover:bg-green-600' : ''}
                  >
                    {isActive ? (
                      <>
                        <CheckCircle className="h-4 w-4 mr-2" />
                        Conectado
                      </>
                    ) : (
                      channel.buttonText
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Modal de configuração WhatsApp */}
      {showWhatsAppConfig && selectedChannel && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold">
                {selectedChannel === 'BAILEYS' ? 'Baileys WhatsApp' : 'WhatsApp Web'}
              </h3>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setShowWhatsAppConfig(false)
                  setSelectedChannel(null)
                }}
              >
                ✕
              </Button>
            </div>
            
            {selectedChannel === 'BAILEYS' ? (
              <BaileysStatus agentId={agent.id} />
            ) : (
              <WhatsAppWebConfigModal
                agentId={agent.id}
                channelType={selectedChannel}
                onClose={() => {
                  setShowWhatsAppConfig(false)
                  setSelectedChannel(null)
                }}
                onSuccess={() => {
                  setShowWhatsAppConfig(false)
                  setSelectedChannel(null)
                  loadChannels()
                }}
              />
            )}
          </div>
        </div>
      )}
    </div>
  )
}
