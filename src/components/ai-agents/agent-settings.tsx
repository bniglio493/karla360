'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { 
  Settings, 
  MessageSquare, 
  Clock, 
  User, 
  Globe,
  Zap,
  Shield,
  Bell,
  Plus,
  Trash2,
  Save,
  Bot
} from 'lucide-react'
import { AIAgent } from '@/types/ai-agent'

interface AgentSettingsProps {
  agent: AIAgent
  setAgent: (agent: AIAgent) => void
  isEditing: boolean
}

const timezones = [
  { value: 'America/Sao_Paulo', label: '(GMT-03:00) São Paulo' },
  { value: 'America/New_York', label: '(GMT-05:00) New York' },
  { value: 'America/Los_Angeles', label: '(GMT-08:00) Los Angeles' },
  { value: 'Europe/London', label: '(GMT+00:00) London' },
  { value: 'Europe/Paris', label: '(GMT+01:00) Paris' },
  { value: 'Asia/Tokyo', label: '(GMT+09:00) Tokyo' },
]

const responseTimes = [
  { value: 1, label: '1 segundo' },
  { value: 3, label: '3 segundos' },
  { value: 5, label: '5 segundos' },
  { value: 10, label: '10 segundos' },
  { value: 15, label: '15 segundos' },
  { value: 30, label: '30 segundos' },
]

const interactionLimits = [
  { value: null, label: 'Sem limite' },
  { value: 10, label: '10 interações' },
  { value: 20, label: '20 interações' },
  { value: 50, label: '50 interações' },
  { value: 100, label: '100 interações' },
]

export function AgentSettings({ agent, setAgent, isEditing }: AgentSettingsProps) {
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null)

  const handleInputChange = (field: keyof AIAgent, value: any) => {
    console.log(`Alterando ${field} para:`, value)
    setAgent({
      ...agent,
      [field]: value,
    })
  }

  const handleSwitchChange = (field: keyof AIAgent, checked: boolean) => {
    console.log(`Alternando ${field} para:`, checked)
    handleInputChange(field, checked)
  }

  const showToast = (message: string, type: 'success' | 'error') => {
    setToast({ message, type })
    setTimeout(() => setToast(null), 3000)
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-gray-900 dark:text-white">Configurações</h2>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Configure as configurações avançadas do seu agente
        </p>
      </div>

      <Tabs defaultValue="conversa" className="space-y-4">
        <TabsList className="grid w-full grid-cols-2 lg:grid-cols-4">
          <TabsTrigger value="conversa" className="flex items-center space-x-2 text-xs">
            <MessageSquare className="h-3 w-3" />
            <span className="hidden sm:inline">Conversa</span>
            <span className="sm:hidden">Conv</span>
          </TabsTrigger>
          <TabsTrigger value="inactivity" className="flex items-center space-x-2 text-xs">
            <Clock className="h-3 w-3" />
            <span className="hidden sm:inline">Inatividade</span>
            <span className="sm:hidden">Inat</span>
          </TabsTrigger>
          <TabsTrigger value="webhooks" className="flex items-center space-x-2 text-xs">
            <Zap className="h-3 w-3" />
            <span className="hidden sm:inline">Webhooks</span>
            <span className="sm:hidden">Web</span>
          </TabsTrigger>
          <TabsTrigger value="transfer" className="flex items-center space-x-2 text-xs">
            <Shield className="h-3 w-3" />
            <span className="hidden sm:inline">Transferência</span>
            <span className="sm:hidden">Trans</span>
          </TabsTrigger>
        </TabsList>

        {/* Conversation Settings */}
        <TabsContent value="conversa" className="space-y-4">
          {/* System Prompt Card */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center space-x-2">
                <Bot className="h-5 w-5" />
                <span>Prompt do Sistema (IA)</span>
              </CardTitle>
              <CardDescription className="text-sm">
                Define o comportamento completo da IA. Este é o prompt principal usado para gerar respostas inteligentes.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="system_prompt" className="text-base">
                  Instruções para a IA
                </Label>
                <Textarea
                  id="system_prompt"
                  value={agent.system_prompt || ''}
                  onChange={(e) => handleInputChange('system_prompt', e.target.value)}
                  disabled={!isEditing}
                  placeholder="Ex: Você é um assistente de vendas especializado em imóveis. Seu objetivo é qualificar leads, identificar necessidades e agendar visitas. Seja sempre profissional, empático e objetivo. Faça perguntas abertas para entender melhor o cliente..."
                  rows={15}
                  className="font-mono text-sm resize-none"
                />
                <div className="flex items-center justify-between">
                  <p className="text-xs text-gray-500">
                    O prompt define como a IA entende e responde às mensagens
                  </p>
                  <p className="text-xs text-gray-400">
                    {(agent.system_prompt || '').length} caracteres
                  </p>
                </div>
              </div>

              {/* Auto Respond */}
              <div className="flex items-center justify-between pt-4 border-t">
                <div className="space-y-0.5">
                  <Label className="text-base flex items-center space-x-2">
                    <span>Responder Automaticamente</span>
                    <Badge variant="outline" className="text-xs">IA</Badge>
                  </Label>
                  <p className="text-sm text-gray-500">
                    Se ativado, a IA responderá automaticamente todas as mensagens recebidas usando o prompt acima.
                  </p>
                </div>
                <Switch
                  checked={agent.auto_respond || false}
                  onCheckedChange={(checked) => handleSwitchChange('auto_respond', checked)}
                  disabled={!isEditing}
                />
              </div>

              {/* Auto Qualify */}
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="text-base flex items-center space-x-2">
                    <span>Qualificar Leads Automaticamente</span>
                    <Badge variant="outline" className="text-xs">IA</Badge>
                  </Label>
                  <p className="text-sm text-gray-500">
                    A IA analisa as conversas e qualifica leads automaticamente (sentiment, intent, score, urgência, etc).
                  </p>
                </div>
                <Switch
                  checked={agent.auto_qualify || false}
                  onCheckedChange={(checked) => handleSwitchChange('auto_qualify', checked)}
                  disabled={!isEditing}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Configurações de Conversa</CardTitle>
              <CardDescription className="text-sm">
                Configure como o agente se comporta durante as conversas
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Transfer to Human */}
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="text-base">Transferir para humano</Label>
                  <p className="text-sm text-gray-500">
                    Habilite para que o agente possa transferir o atendimento para aba 'em espera' de equipe humana.
                  </p>
                </div>
                <Switch
                  checked={agent.transfer_to_human || false}
                  onCheckedChange={(checked) => handleSwitchChange('transfer_to_human', checked)}
                  disabled={!isEditing}
                />
              </div>

              {/* Use Emojis */}
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="text-base">Usar Emojis Nas Respostas</Label>
                  <p className="text-sm text-gray-500">
                    Define se o agente pode utilizar emojis em suas respostas.
                  </p>
                </div>
                <Switch
                  checked={agent.use_emojis || false}
                  onCheckedChange={(checked) => handleSwitchChange('use_emojis', checked)}
                  disabled={!isEditing}
                />
              </div>

              {/* Sign Responses */}
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="text-base">Assinar nome do agente nas respostas</Label>
                  <p className="text-sm text-gray-500">
                    Ative esta opção para que o agente de IA adicione automaticamente sua assinatura em cada resposta enviada ao usuário.
                  </p>
                </div>
                <Switch
                  checked={agent.sign_responses || false}
                  onCheckedChange={(checked) => handleSwitchChange('sign_responses', checked)}
                  disabled={!isEditing}
                />
              </div>

              {/* Restrict Topics */}
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="text-base">Restringir Temas Permitidos</Label>
                  <p className="text-sm text-gray-500">
                    Marque essa opção para que o agente não fale sobre outros assuntos.
                  </p>
                </div>
                <Switch
                  checked={agent.restrict_topics || false}
                  onCheckedChange={(checked) => handleSwitchChange('restrict_topics', checked)}
                  disabled={!isEditing}
                />
              </div>

              {/* Split Responses */}
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="text-base">Dividir resposta em partes</Label>
                  <p className="text-sm text-gray-500">
                    Em caso da mensagem ficar grande, o agente pode separar em várias mensagens.
                  </p>
                </div>
                <Switch
                  checked={agent.split_responses || false}
                  onCheckedChange={(checked) => handleSwitchChange('split_responses', checked)}
                  disabled={!isEditing}
                />
              </div>

              {/* Allow Reminders */}
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="text-base">Permitir registrar lembretes</Label>
                  <p className="text-sm text-gray-500">
                    Habilite essa opção para que o agente tenha a capacidade de registrar lembretes ao usuário.
                  </p>
                </div>
                <Switch
                  checked={agent.allow_reminders || false}
                  onCheckedChange={(checked) => handleSwitchChange('allow_reminders', checked)}
                  disabled={!isEditing}
                />
              </div>

              {/* Smart Training Search */}
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="text-base flex items-center space-x-2">
                    <span>Busca inteligente do treinamento</span>
                    <Badge variant="outline" className="text-xs">Beta</Badge>
                  </Label>
                  <p className="text-sm text-gray-500">
                    O agente consulta a base de treinamentos no momento certo, para trazer respostas mais precisas
                  </p>
                </div>
                <Switch
                  checked={agent.smart_training_search || false}
                  onCheckedChange={(checked) => handleSwitchChange('smart_training_search', checked)}
                  disabled={!isEditing}
                />
              </div>

              {/* Timezone */}
              <div className="space-y-2">
                <Label className="text-base">Timezone do agente</Label>
                <p className="text-sm text-gray-500">
                  Escolha o timezone que agente usará para datas, por exemplo agendar reuniões.
                </p>
                <Select
                  value={agent.timezone}
                  onValueChange={(value) => handleInputChange('timezone', value)}
                  disabled={!isEditing}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {timezones.map((tz) => (
                      <SelectItem key={tz.value} value={tz.value}>
                        {tz.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Response Time */}
              <div className="space-y-2">
                <Label className="text-base">Tempo de resposta</Label>
                <p className="text-sm text-gray-500">
                  Defina um intervalo para o agente esperar e dar uma resposta.
                </p>
                <Select
                  value={agent.response_time.toString()}
                  onValueChange={(value) => handleInputChange('response_time', parseInt(value))}
                  disabled={!isEditing}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {responseTimes.map((rt) => (
                      <SelectItem key={rt.value} value={rt.value.toString()}>
                        {rt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Interaction Limit */}
              <div className="space-y-2">
                <Label className="text-base">Limite de interações por atendimento</Label>
                <p className="text-sm text-gray-500">
                  Defina a quantidade de interações que o agente pode aceitar por atendimento.
                </p>
                <Select
                  value={agent.interaction_limit?.toString() || 'unlimited'}
                  onValueChange={(value) => handleInputChange('interaction_limit', value === 'unlimited' ? null : parseInt(value))}
                  disabled={!isEditing}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {interactionLimits.map((limit) => (
                      <SelectItem 
                        key={limit.value || 'unlimited'} 
                        value={limit.value?.toString() || 'unlimited'}
                      >
                        {limit.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Inactivity Actions */}
        <TabsContent value="inactivity" className="space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Ações de Inatividade</CardTitle>
              <CardDescription className="text-sm">
                Configure o que acontece quando o usuário fica inativo
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Enable Inactivity Actions */}
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="text-base">Ativar ações de inatividade</Label>
                  <p className="text-sm text-gray-500">
                    Habilite ações automáticas quando o usuário ficar inativo por um período determinado.
                  </p>
                </div>
                <Switch
                  checked={agent.inactivity_actions_enabled || false}
                  onCheckedChange={(checked) => handleSwitchChange('inactivity_actions_enabled', checked)}
                  disabled={!isEditing}
                />
              </div>

              {/* Inactivity Timeout */}
              <div className="space-y-2">
                <Label className="text-base">Tempo de inatividade (minutos)</Label>
                <p className="text-sm text-gray-500">
                  Após quantos minutos de inatividade as ações devem ser executadas.
                </p>
                <Select
                  value={agent.inactivity_timeout?.toString() || '5'}
                  onValueChange={(value) => handleInputChange('inactivity_timeout', parseInt(value))}
                  disabled={!isEditing}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">1 minuto</SelectItem>
                    <SelectItem value="3">3 minutos</SelectItem>
                    <SelectItem value="5">5 minutos</SelectItem>
                    <SelectItem value="10">10 minutos</SelectItem>
                    <SelectItem value="15">15 minutos</SelectItem>
                    <SelectItem value="30">30 minutos</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Inactivity Message */}
              <div className="space-y-2">
                <Label className="text-base">Mensagem de inatividade</Label>
                <p className="text-sm text-gray-500">
                  Mensagem enviada quando o usuário fica inativo.
                </p>
                <Textarea
                  value={agent.inactivity_message || ''}
                  onChange={(e) => handleInputChange('inactivity_message', e.target.value)}
                  placeholder="Ex: Olá! Você ainda está aí? Posso ajudá-lo com mais alguma coisa?"
                  disabled={!isEditing}
                  className="min-h-[100px]"
                />
              </div>

              {/* Transfer to Human on Inactivity */}
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="text-base">Transferir para humano após inatividade</Label>
                  <p className="text-sm text-gray-500">
                    Transferir automaticamente para um humano após período de inatividade.
                  </p>
                </div>
                <Switch
                  checked={agent.transfer_on_inactivity || false}
                  onCheckedChange={(checked) => handleSwitchChange('transfer_on_inactivity' , checked)}
                  disabled={!isEditing}
                />
              </div>

              {/* Close Conversation on Inactivity */}
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="text-base">Fechar conversa após inatividade</Label>
                  <p className="text-sm text-gray-500">
                    Fechar automaticamente a conversa após período de inatividade.
                  </p>
                </div>
                <Switch
                  checked={agent.close_on_inactivity || false}
                  onCheckedChange={(checked) => handleSwitchChange('close_on_inactivity' , checked)}
                  disabled={!isEditing}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Webhooks */}
        <TabsContent value="webhooks" className="space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Webhooks</CardTitle>
              <CardDescription className="text-sm">
                Configure webhooks para receber notificações sobre eventos do agente
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Enable Webhooks */}
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="text-base">Ativar webhooks</Label>
                  <p className="text-sm text-gray-500">
                    Habilite webhooks para receber notificações sobre eventos do agente.
                  </p>
                </div>
                <Switch
                  checked={agent.webhooks_enabled || false}
                  onCheckedChange={(checked) => handleSwitchChange('webhooks_enabled' , checked)}
                  disabled={!isEditing}
                />
              </div>

              {/* Webhook URL */}
              <div className="space-y-2">
                <Label className="text-base">URL do Webhook</Label>
                <p className="text-sm text-gray-500">
                  URL para onde os eventos do agente serão enviados.
                </p>
                <Input
                  value={agent.webhook_url || ''}
                  onChange={(e) => handleInputChange('webhook_url' , e.target.value)}
                  placeholder="https://sua-api.com/webhook/agente"
                  disabled={!isEditing}
                />
              </div>

              {/* Webhook Secret */}
              <div className="space-y-2">
                <Label className="text-base">Secret do Webhook</Label>
                <p className="text-sm text-gray-500">
                  Chave secreta para validar a autenticidade dos webhooks.
                </p>
                <Input
                  type="password"
                  value={agent.webhook_secret || ''}
                  onChange={(e) => handleInputChange('webhook_secret' , e.target.value)}
                  placeholder="Sua chave secreta"
                  disabled={!isEditing}
                />
              </div>

              {/* Webhook Events */}
              <div className="space-y-4">
                <Label className="text-base">Eventos do Webhook</Label>
                <p className="text-sm text-gray-500">
                  Selecione quais eventos devem ser enviados para o webhook.
                </p>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-center space-x-2">
                    <Switch
                      checked={agent.webhook_events?.includes('conversation_started') || false}
                      onCheckedChange={(checked) => {
                        const events = agent.webhook_events || []
                        const newEvents = checked 
                          ? [...events, 'conversation_started']
                          : events.filter(e => e !== 'conversation_started')
                        handleInputChange('webhook_events', newEvents)
                      }}
                      disabled={!isEditing}
                    />
                    <Label className="text-sm">Conversa iniciada</Label>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Switch
                      checked={agent.webhook_events?.includes('conversation_ended') || false}
                      onCheckedChange={(checked) => {
                        const events = agent.webhook_events || []
                        const newEvents = checked 
                          ? [...events, 'conversation_ended']
                          : events.filter(e => e !== 'conversation_ended')
                        handleInputChange('webhook_events', newEvents)
                      }}
                      disabled={!isEditing}
                    />
                    <Label className="text-sm">Conversa finalizada</Label>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Switch
                      checked={agent.webhook_events?.includes('message_received') || false}
                      onCheckedChange={(checked) => {
                        const events = agent.webhook_events || []
                        const newEvents = checked 
                          ? [...events, 'message_received']
                          : events.filter(e => e !== 'message_received')
                        handleInputChange('webhook_events', newEvents)
                      }}
                      disabled={!isEditing}
                    />
                    <Label className="text-sm">Mensagem recebida</Label>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Switch
                      checked={agent.webhook_events?.includes('message_sent') || false}
                      onCheckedChange={(checked) => {
                        const events = agent.webhook_events || []
                        const newEvents = checked 
                          ? [...events, 'message_sent']
                          : events.filter(e => e !== 'message_sent')
                        handleInputChange('webhook_events', newEvents)
                      }}
                      disabled={!isEditing}
                    />
                    <Label className="text-sm">Mensagem enviada</Label>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Switch
                      checked={agent.webhook_events?.includes('transfer_requested') || false}
                      onCheckedChange={(checked) => {
                        const events = agent.webhook_events || []
                        const newEvents = checked 
                          ? [...events, 'transfer_requested']
                          : events.filter(e => e !== 'transfer_requested')
                        handleInputChange('webhook_events', newEvents)
                      }}
                      disabled={!isEditing}
                    />
                    <Label className="text-sm">Transferência solicitada</Label>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Switch
                      checked={agent.webhook_events?.includes('error_occurred') || false}
                      onCheckedChange={(checked) => {
                        const events = agent.webhook_events || []
                        const newEvents = checked 
                          ? [...events, 'error_occurred']
                          : events.filter(e => e !== 'error_occurred')
                        handleInputChange('webhook_events', newEvents)
                      }}
                      disabled={!isEditing}
                    />
                    <Label className="text-sm">Erro ocorreu</Label>
                  </div>
                </div>
              </div>

              {/* Test Webhook */}
              <div className="pt-4 border-t">
                <Button
                  variant="outline"
                  onClick={() => {
                    // TODO: Implement webhook test
                    showToast('Funcionalidade de teste em desenvolvimento', 'error')
                  }}
                  disabled={!isEditing || !agent.webhook_url}
                >
                  <Zap className="h-4 w-4 mr-2" />
                  Testar Webhook
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Transfer Rules */}
        <TabsContent value="transfer" className="space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Regras de Transferência</CardTitle>
              <CardDescription className="text-sm">
                Configure quando e como o agente deve transferir conversas para humanos
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Enable Transfer Rules */}
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="text-base">Ativar regras de transferência</Label>
                  <p className="text-sm text-gray-500">
                    Habilite regras automáticas para transferir conversas para humanos.
                  </p>
                </div>
                <Switch
                  checked={agent.transfer_rules_enabled || false}
                  onCheckedChange={(checked) => handleSwitchChange('transfer_rules_enabled' , checked)}
                  disabled={!isEditing}
                />
              </div>

              {/* Transfer Keywords */}
              <div className="space-y-2">
                <Label className="text-base">Palavras-chave para transferência</Label>
                <p className="text-sm text-gray-500">
                  Palavras que, quando mencionadas, devem acionar a transferência para humano.
                </p>
                <Textarea
                  value={agent.transfer_keywords?.join(', ') || ''}
                  onChange={(e) => {
                    const keywords = e.target.value.split(',').map(k => k.trim()).filter(k => k)
                    handleInputChange('transfer_keywords' , keywords)
                  }}
                  placeholder="falar com humano, atendente, supervisor, gerente"
                  disabled={!isEditing}
                  className="min-h-[80px]"
                />
                <p className="text-xs text-gray-400">
                  Separe as palavras-chave por vírgula
                </p>
              </div>

              {/* Transfer Message */}
              <div className="space-y-2">
                <Label className="text-base">Mensagem de transferência</Label>
                <p className="text-sm text-gray-500">
                  Mensagem enviada quando a transferência for acionada.
                </p>
                <Textarea
                  value={agent.transfer_message || ''}
                  onChange={(e) => handleInputChange('transfer_message' , e.target.value)}
                  placeholder="Transferindo você para um de nossos especialistas. Aguarde um momento..."
                  disabled={!isEditing}
                  className="min-h-[80px]"
                />
              </div>

              {/* Transfer After Failed Attempts */}
              <div className="space-y-2">
                <Label className="text-base">Transferir após tentativas falhadas</Label>
                <p className="text-sm text-gray-500">
                  Número de tentativas de resposta antes de transferir automaticamente.
                </p>
                <Select
                  value={agent.transfer_after_attempts?.toString() || '3'}
                  onValueChange={(value) => handleInputChange('transfer_after_attempts' , parseInt(value))}
                  disabled={!isEditing}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">1 tentativa</SelectItem>
                    <SelectItem value="2">2 tentativas</SelectItem>
                    <SelectItem value="3">3 tentativas</SelectItem>
                    <SelectItem value="5">5 tentativas</SelectItem>
                    <SelectItem value="10">10 tentativas</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Transfer on Specific Hours */}
              <div className="space-y-4">
                <Label className="text-base">Transferir em horários específicos</Label>
                <p className="text-sm text-gray-500">
                  Transferir automaticamente durante horários de funcionamento.
                </p>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-sm">Horário de início</Label>
                    <Input
                      type="time"
                      value={agent.transfer_start_time || '08:00'}
                      onChange={(e) => handleInputChange('transfer_start_time' , e.target.value)}
                      disabled={!isEditing}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-sm">Horário de fim</Label>
                    <Input
                      type="time"
                      value={agent.transfer_end_time || '18:00'}
                      onChange={(e) => handleInputChange('transfer_end_time' , e.target.value)}
                      disabled={!isEditing}
                    />
                  </div>
                </div>
              </div>

              {/* Transfer on Weekends */}
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="text-base">Transferir automaticamente nos fins de semana</Label>
                  <p className="text-sm text-gray-500">
                    Transferir conversas automaticamente durante sábados e domingos.
                  </p>
                </div>
                <Switch
                  checked={agent.transfer_on_weekends || false}
                  onCheckedChange={(checked) => handleSwitchChange('transfer_on_weekends' , checked)}
                  disabled={!isEditing}
                />
              </div>

              {/* Transfer Queue Message */}
              <div className="space-y-2">
                <Label className="text-base">Mensagem de fila de transferência</Label>
                <p className="text-sm text-gray-500">
                  Mensagem exibida quando não há atendentes disponíveis.
                </p>
                <Textarea
                  value={agent.transfer_queue_message || ''}
                  onChange={(e) => handleInputChange('transfer_queue_message' , e.target.value)}
                  placeholder="Todos os nossos especialistas estão ocupados no momento. Você está na fila e será atendido em breve."
                  disabled={!isEditing}
                  className="min-h-[80px]"
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Toast Notification */}
      {toast && (
        <div className={`fixed bottom-4 right-4 p-4 rounded-lg shadow-lg z-50 ${
          toast.type === 'success' 
            ? 'bg-green-500 text-white' 
            : 'bg-red-500 text-white'
        }`}>
          {toast.message}
        </div>
      )}
    </div>
  )
}
