'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { WhatsAppAgentConnection } from '@/components/whatsapp/WhatsAppAgentConnection'
import { Smartphone, MessageSquare, Settings, Activity } from 'lucide-react'
import { useAIAgentChannels } from '@/hooks/use-ai-agents'

interface AgentWhatsAppIntegrationProps {
  agentId: string
  agentName: string
}

export function AgentWhatsAppIntegration({ 
  agentId, 
  agentName 
}: AgentWhatsAppIntegrationProps) {
  const { channels, loading, error, toggleChannel } = useAIAgentChannels(agentId)
  const [whatsappChannel, setWhatsappChannel] = useState<any>(null)
  const [isChannelActive, setIsChannelActive] = useState(false)

  useEffect(() => {
    if (channels) {
      const whatsapp = channels.find(c => c.channel_type === 'WHATSAPP_WEB')
      setWhatsappChannel(whatsapp)
      setIsChannelActive(whatsapp?.is_active || false)
    }
  }, [channels])

  const handleToggleChannel = async () => {
    try {
      await toggleChannel('WHATSAPP_WEB', !isChannelActive)
      setIsChannelActive(!isChannelActive)
    } catch (error) {
      console.error('Erro ao alterar canal:', error)
    }
  }

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (error) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="text-red-500 text-center">
            Erro ao carregar canais: {error}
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
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Smartphone className="h-5 w-5" />
              <CardTitle>Integração WhatsApp</CardTitle>
            </div>
            <Badge variant={isChannelActive ? "default" : "secondary"}>
              {isChannelActive ? 'Ativo' : 'Inativo'}
            </Badge>
          </div>
          <CardDescription>
            Configure e gerencie a conexão WhatsApp para o agente {agentName}
          </CardDescription>
        </CardHeader>
      </Card>

      {/* Tabs de Configuração */}
      <Tabs defaultValue="connection" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="connection" className="flex items-center space-x-2">
            <Activity className="h-4 w-4" />
            <span>Conexão</span>
          </TabsTrigger>
          <TabsTrigger value="messages" className="flex items-center space-x-2">
            <MessageSquare className="h-4 w-4" />
            <span>Mensagens</span>
          </TabsTrigger>
          <TabsTrigger value="settings" className="flex items-center space-x-2">
            <Settings className="h-4 w-4" />
            <span>Configurações</span>
          </TabsTrigger>
        </TabsList>

        {/* Tab Conexão */}
        <TabsContent value="connection" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Status da Conexão</CardTitle>
              <CardDescription>
                Gerencie a conexão WhatsApp do agente
              </CardDescription>
            </CardHeader>
            <CardContent>
              {!isChannelActive ? (
                <div className="text-center py-8">
                  <Smartphone className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    Canal WhatsApp Desativado
                  </h3>
                  <p className="text-gray-500 mb-4">
                    Ative o canal WhatsApp para conectar o agente
                  </p>
                  <Button onClick={handleToggleChannel}>
                    Ativar Canal WhatsApp
                  </Button>
                </div>
              ) : (
                <WhatsAppAgentConnection 
                  agentId={agentId}
                  agentName={agentName}
                  onStatusChange={(status) => {
                    console.log('Status WhatsApp atualizado:', status)
                  }}
                />
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tab Mensagens */}
        <TabsContent value="messages" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Mensagens WhatsApp</CardTitle>
              <CardDescription>
                Visualize e gerencie mensagens do WhatsApp
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <MessageSquare className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  Mensagens WhatsApp
                </h3>
                <p className="text-gray-500 mb-4">
                  As mensagens aparecerão aqui quando o agente estiver conectado
                </p>
                <Button variant="outline" disabled>
                  Em Desenvolvimento
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tab Configurações */}
        <TabsContent value="settings" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Configurações WhatsApp</CardTitle>
              <CardDescription>
                Configure o comportamento do agente no WhatsApp
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-medium">Canal WhatsApp</h4>
                    <p className="text-sm text-gray-500">
                      Ativar/desativar canal WhatsApp para este agente
                    </p>
                  </div>
                  <Button 
                    variant={isChannelActive ? "destructive" : "default"}
                    onClick={handleToggleChannel}
                  >
                    {isChannelActive ? 'Desativar' : 'Ativar'}
                  </Button>
                </div>

                <div className="border-t pt-4">
                  <h4 className="font-medium mb-2">Configurações Avançadas</h4>
                  <div className="space-y-2 text-sm text-gray-600">
                    <p>• Reconexão automática: Habilitada</p>
                    <p>• Máximo de tentativas: 3</p>
                    <p>• Timeout de conexão: 60s</p>
                    <p>• Pasta de sessão: ./baileys_sessions/{agentId}</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
