'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { 
  Target, 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  Play,
  CheckCircle,
  Clock,
  ArrowRight,
  MessageSquare
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { ToastContainer } from '@/components/ui/toast-container'
import { useToast } from '@/components/ui/toast-notification'
import { AIAgent, AIAgentIntention } from '@/types/ai-agent'

interface AgentIntentionsProps {
  agent: AIAgent
}

export function AgentIntentions({ agent }: AgentIntentionsProps) {
  const [intentions, setIntentions] = useState<AIAgentIntention[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [isCreating, setIsCreating] = useState(false)
  const [newIntention, setNewIntention] = useState({
    name: '',
    description: '',
    trigger_keywords: [] as string[],
    action_config: {} as Record<string, any>,
  })
  const [currentStep, setCurrentStep] = useState(1)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const supabase = createClient()
  const { toasts, showSuccess, showError, removeToast } = useToast()

  useEffect(() => {
    fetchIntentions()
  }, [agent.id])

  const fetchIntentions = async () => {
    if (!supabase) return
    
    try {
      const { data, error } = await supabase
        .from('ai_agent_intentions')
        .select('*')
        .eq('agent_id', agent.id)
        .order('created_at', { ascending: false })

      if (error) {
        console.error('Error fetching intentions:', error)
        return
      }

      setIntentions((data as any[]) || [])
    } catch (error) {
      console.error('Error:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCreateIntention = async () => {
    if (!supabase) {
      showError('Erro de conexão', 'Não foi possível conectar ao banco de dados.')
      return
    }

    if (!newIntention.name.trim()) {
      showError('Nome obrigatório', 'Informe um nome para a intenção.')
      return
    }

    if (currentStep === 2) {
      showError('Configuração pendente', 'Configure a ação antes de finalizar.')
      return
    }

    try {
      setIsSubmitting(true)
      const { data: { session } } = await supabase.auth.getSession()
      if (!session?.user) {
        showError('Sessão expirada', 'Faça login novamente para criar intenções.')
        return
      }

      const intentionData = {
        agent_id: agent.id,
        name: newIntention.name.trim(),
        description: newIntention.description?.trim() || null,
        trigger_keywords: newIntention.trigger_keywords,
        action_config: newIntention.action_config,
        created_by: session.user.id,
      }

      const { error } = await supabase
        .from('ai_agent_intentions')
        .insert(intentionData)

      if (error) {
        console.error('Error creating intention:', error)
        showError('Erro ao criar', 'Não foi possível salvar a intenção.')
        return
      }

      showSuccess('Intenção criada', 'A intenção foi adicionada ao agente.')
      setNewIntention({ name: '', description: '', trigger_keywords: [], action_config: {} })
      setCurrentStep(1)
      setIsCreating(false)
      fetchIntentions()
    } catch (error) {
      console.error('Error:', error)
      showError('Erro inesperado', 'Ocorreu um erro ao salvar a intenção.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDeleteIntention = async (intentionId: string) => {
    if (!supabase) {
      showError('Erro de conexão', 'Não foi possível conectar ao banco de dados.')
      return
    }
    
    try {
      const { error } = await supabase
        .from('ai_agent_intentions')
        .delete()
        .eq('id', intentionId)

      if (error) {
        console.error('Error deleting intention:', error)
        showError('Erro ao excluir', 'Não foi possível excluir a intenção.')
        return
      }

      showSuccess('Intenção removida', 'A intenção foi excluída com sucesso.')
      fetchIntentions()
    } catch (error) {
      console.error('Error:', error)
      showError('Erro inesperado', 'Ocorreu um erro ao excluir a intenção.')
    }
  }

  const handleToggleIntention = async (intentionId: string, shouldActivate: boolean) => {
    if (!supabase) {
      showError('Erro de conexão', 'Não foi possível conectar ao banco de dados.')
      return
    }
    
    try {
      const { error } = await supabase
        .from('ai_agent_intentions')
        .update({ is_active: shouldActivate })
        .eq('id', intentionId)

      if (error) {
        console.error('Error toggling intention:', error)
        showError('Erro ao atualizar', 'Não foi possível alterar o status da intenção.')
        return
      }

      showSuccess(
        shouldActivate ? 'Intenção ativada' : 'Intenção desativada',
        shouldActivate
          ? 'A intenção está pronta para ser usada pelo agente.'
          : 'A intenção foi desativada e não será executada.'
      )
      fetchIntentions()
    } catch (error) {
      console.error('Error:', error)
      showError('Erro inesperado', 'Ocorreu um erro ao atualizar a intenção.')
    }
  }

  const filteredIntentions = intentions.filter(intention =>
    intention.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    intention.description?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const steps = [
    { number: 1, title: 'Detalhes gerais' },
    { number: 2, title: 'Configurar ação' },
    { number: 3, title: 'Dados de Saída' },
  ]

  return (
    <>
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Intenções</h2>
          <p className="text-gray-600 dark:text-gray-400">
            Configure as intenções que o agente pode executar automaticamente
          </p>
        </div>
        <Button
          onClick={() => setIsCreating(true)}
          className="flex items-center space-x-2"
        >
          <Plus className="h-4 w-4" />
          <span>Nova Intenção</span>
        </Button>
      </div>

      {/* Search */}
      <div className="flex items-center space-x-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          <Input
            placeholder="Buscar intenções..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <Badge variant="outline">
          {filteredIntentions.length} intenções
        </Badge>
      </div>

      {/* Create New Intention Modal */}
      {isCreating && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Nova intenção</CardTitle>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setIsCreating(false)
                  setCurrentStep(1)
                  setNewIntention({ name: '', description: '', trigger_keywords: [], action_config: {} })
                }}
              >
                ✕
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Progress Steps */}
            <div className="flex items-center space-x-4">
              {steps.map((step, index) => (
                <div key={step.number} className="flex items-center">
                  <div className={`flex items-center justify-center w-8 h-8 rounded-full text-sm font-medium ${
                    currentStep >= step.number
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-gray-200 text-gray-600'
                  }`}>
                    {step.number}
                  </div>
                  <span className={`ml-2 text-sm ${
                    currentStep >= step.number ? 'text-primary font-medium' : 'text-gray-500'
                  }`}>
                    {step.title}
                  </span>
                  {index < steps.length - 1 && (
                    <ArrowRight className="h-4 w-4 text-gray-400 mx-4" />
                  )}
                </div>
              ))}
            </div>

            {/* Step 1: General Details */}
            {currentStep === 1 && (
              <div className="space-y-4">
                <div>
                  <Label htmlFor="intention-name">Nome da intenção</Label>
                  <Input
                    id="intention-name"
                    value={newIntention.name}
                    onChange={(e) => setNewIntention({ ...newIntention, name: e.target.value })}
                    placeholder="Ex: Emite segunda via boleto"
                    className="mt-1"
                  />
                  <div className="mt-1 text-right text-sm text-gray-500">
                    {newIntention.name.length}/255
                  </div>
                </div>

                <div>
                  <Label htmlFor="intention-description">Quando usar essa intenção (opcional)</Label>
                  <Textarea
                    id="intention-description"
                    value={newIntention.description}
                    onChange={(e) => setNewIntention({ ...newIntention, description: e.target.value })}
                    placeholder="Descreva em que momento o agente deve executar essa intenção"
                    className="mt-1 min-h-[100px]"
                  />
                  <div className="mt-1 text-right text-sm text-gray-500">
                    {newIntention.description.length}/512
                  </div>
                </div>

                <div className="flex justify-end">
                  <Button
                    onClick={() => {
                      if (!newIntention.name.trim()) {
                        showError('Nome obrigatório', 'Informe um nome para a intenção.')
                        return
                      }
                      setCurrentStep(2)
                    }}
                  >
                    Continuar
                  </Button>
                </div>
              </div>
            )}

            {/* Step 2: Configure Action */}
            {currentStep === 2 && (
              <div className="space-y-4">
                <div>
                  <Label>Configurar ação</Label>
                  <p className="text-sm text-gray-500 mb-4">
                    Configure qual ação o agente deve executar quando esta intenção for ativada.
                  </p>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Card className="cursor-pointer hover:shadow-md transition-shadow">
                      <CardContent className="p-4 text-center">
                        <MessageSquare className="h-8 w-8 mx-auto text-blue-500 mb-2" />
                        <h3 className="font-medium">Resposta personalizada</h3>
                        <p className="text-sm text-gray-500">Enviar uma mensagem específica</p>
                      </CardContent>
                    </Card>
                    
                    <Card className="cursor-pointer hover:shadow-md transition-shadow">
                      <CardContent className="p-4 text-center">
                        <Target className="h-8 w-8 mx-auto text-green-500 mb-2" />
                        <h3 className="font-medium">Transferir para humano</h3>
                        <p className="text-sm text-gray-500">Transferir conversa para equipe</p>
                      </CardContent>
                    </Card>
                  </div>
                </div>

                <div className="flex justify-between">
                  <Button
                    variant="outline"
                    onClick={() => setCurrentStep(1)}
                  >
                    Voltar
                  </Button>
                  <Button
                    onClick={() => setCurrentStep(3)}
                  >
                    Continuar
                  </Button>
                </div>
              </div>
            )}

            {/* Step 3: Output Data */}
            {currentStep === 3 && (
              <div className="space-y-4">
                <div>
                  <Label>Dados de Saída</Label>
                  <p className="text-sm text-gray-500 mb-4">
                    Configure os dados que serão retornados quando esta intenção for executada.
                  </p>
                  
                  <div className="space-y-3">
                    <div className="p-4 border border-gray-200 rounded-lg">
                      <h4 className="font-medium text-sm mb-2">Configuração da ação</h4>
                      <p className="text-sm text-gray-500">
                        Resposta personalizada configurada
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex justify-between">
                  <Button
                    variant="outline"
                    onClick={() => setCurrentStep(2)}
                  >
                    Voltar
                  </Button>
                  <Button
                    onClick={handleCreateIntention}
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? 'Salvando...' : 'Criar Intenção'}
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Intentions List */}
      <Card>
        <CardHeader>
          <CardTitle>Intenções existentes</CardTitle>
        </CardHeader>
        <CardContent>
          {filteredIntentions.length === 0 ? (
            <div className="text-center py-8">
              <Target className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-white">
                Nenhuma intenção encontrada
              </h3>
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                Comece criando sua primeira intenção.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredIntentions.map((intention) => (
                <div
                  key={intention.id}
                  className="flex items-center justify-between p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800"
                >
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-primary/10 rounded-lg">
                      <Target className="h-4 w-4 text-primary" />
                    </div>
                    <div>
                      <h4 className="font-medium text-sm">{intention.name}</h4>
                      <p className="text-xs text-gray-500">
                        {intention.description || 'Sem descrição'} • {new Date(intention.created_at).toLocaleDateString('pt-BR')}
                      </p>
                      {intention.trigger_keywords.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-1">
                          {intention.trigger_keywords.slice(0, 3).map((keyword, index) => (
                            <Badge key={index} variant="outline" className="text-xs">
                              {keyword}
                            </Badge>
                          ))}
                          {intention.trigger_keywords.length > 3 && (
                            <Badge variant="outline" className="text-xs">
                              +{intention.trigger_keywords.length - 3}
                            </Badge>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Switch
                      checked={intention.is_active}
                      onCheckedChange={(checked) => handleToggleIntention(intention.id, checked)}
                    />
                    <Button variant="ghost" size="sm">
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDeleteIntention(intention.id)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
    <ToastContainer toasts={toasts} onRemove={removeToast} />
    </>
  )
}

