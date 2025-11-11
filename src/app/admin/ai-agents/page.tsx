'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Label } from '@/components/ui/label'
import { 
  Bot, 
  Search, 
  Plus, 
  Edit, 
  Trash2, 
  Settings,
  MessageSquare,
  Zap,
  Activity,
  AlertCircle,
  CheckCircle,
  Clock,
  Database,
  Users,
  XCircle
} from 'lucide-react'

interface AIAgent {
  id: string
  name: string
  description: string
  purpose: string
  communication_style: string
  training_type: string
  is_active: boolean
  channel_config: {
    whatsapp: boolean
    email: boolean
    website: boolean
  }
  integration_config: {
    crm: boolean
    calendar: boolean
    documents: boolean
  }
  created_at: string
  last_trained: string
  interactions_count: number
}

export default function AdminAIAgentsPage() {
  const [agents, setAgents] = useState<AIAgent[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [selectedAgent, setSelectedAgent] = useState<AIAgent | null>(null)
  const [isCreating, setIsCreating] = useState(false)
  const [isUpdating, setIsUpdating] = useState(false)
  
  const [newAgent, setNewAgent] = useState({
    name: '',
    description: '',
    purpose: '',
    communication_style: 'professional',
    training_type: 'conversational',
    whatsapp: false,
    email: false,
    website: false,
    crm: false,
    calendar: false,
    documents: false
  })
  
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    purpose: '',
    communication_style: 'professional',
    training_type: 'conversational',
    whatsapp: false,
    email: false,
    website: false,
    crm: false,
    calendar: false,
    documents: false
  })

  const supabase = createClient()

  useEffect(() => {
    loadAgents()
  }, [])

  const loadAgents = async () => {
    try {
      setLoading(true)
      // Mock data for demonstration
      const mockAgents: AIAgent[] = [
        {
          id: '1',
          name: 'Assistente de Vendas',
          description: 'Agente especializado em qualificar leads e agendar reuniões',
          purpose: 'Qualificação de leads e agendamento',
          communication_style: 'profissional',
          training_type: 'conversacional',
          is_active: true,
          channel_config: {
            whatsapp: true,
            email: true,
            website: true
          },
          integration_config: {
            crm: true,
            calendar: true,
            documents: false
          },
          created_at: '2024-01-01T00:00:00Z',
          last_trained: '2024-01-15T10:30:00Z',
          interactions_count: 1250
        },
        {
          id: '2',
          name: 'Suporte Técnico',
          description: 'Agente para atendimento de suporte e resolução de problemas',
          purpose: 'Suporte técnico e resolução de problemas',
          communication_style: 'amigável',
          training_type: 'técnico',
          is_active: true,
          channel_config: {
            whatsapp: true,
            email: true,
            website: false
          },
          integration_config: {
            crm: true,
            calendar: false,
            documents: true
          },
          created_at: '2024-01-01T00:00:00Z',
          last_trained: '2024-01-10T14:20:00Z',
          interactions_count: 890
        },
        {
          id: '3',
          name: 'Coach de Vendas',
          description: 'Agente para treinamento e coaching de equipe de vendas',
          purpose: 'Treinamento e coaching',
          communication_style: 'motivacional',
          training_type: 'coaching',
          is_active: false,
          channel_config: {
            whatsapp: false,
            email: true,
            website: false
          },
          integration_config: {
            crm: true,
            calendar: true,
            documents: true
          },
          created_at: '2024-01-01T00:00:00Z',
          last_trained: '2024-01-05T09:15:00Z',
          interactions_count: 0
        }
      ]
      
      setAgents(mockAgents)
    } catch (error) {
      console.error('Error loading agents:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCreateAgent = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsCreating(true)

    try {
      const newAIAgent: AIAgent = {
        id: Date.now().toString(),
        name: newAgent.name,
        description: newAgent.description,
        purpose: newAgent.purpose,
        communication_style: newAgent.communication_style,
        training_type: newAgent.training_type,
        is_active: true,
        channel_config: {
          whatsapp: newAgent.whatsapp,
          email: newAgent.email,
          website: newAgent.website
        },
        integration_config: {
          crm: newAgent.crm,
          calendar: newAgent.calendar,
          documents: newAgent.documents
        },
        created_at: new Date().toISOString(),
        last_trained: new Date().toISOString(),
        interactions_count: 0
      }

      setAgents(prev => [newAIAgent, ...prev])
      setNewAgent({
        name: '',
        description: '',
        purpose: '',
        communication_style: 'professional',
        training_type: 'conversational',
        whatsapp: false,
        email: false,
        website: false,
        crm: false,
        calendar: false,
        documents: false
      })
      setIsCreateModalOpen(false)
    } catch (error) {
      console.error('Error creating agent:', error)
    } finally {
      setIsCreating(false)
    }
  }

  const handleEditAgent = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedAgent) return

    setIsUpdating(true)
    try {
      const updatedAgent: AIAgent = {
        ...selectedAgent,
        name: formData.name,
        description: formData.description,
        purpose: formData.purpose,
        communication_style: formData.communication_style,
        training_type: formData.training_type,
        channel_config: {
          whatsapp: formData.whatsapp,
          email: formData.email,
          website: formData.website
        },
        integration_config: {
          crm: formData.crm,
          calendar: formData.calendar,
          documents: formData.documents
        }
      }

      setAgents(prev => prev.map(agent => agent.id === selectedAgent.id ? updatedAgent : agent))
      setIsEditModalOpen(false)
      setSelectedAgent(null)
    } catch (error) {
      console.error('Error updating agent:', error)
    } finally {
      setIsUpdating(false)
    }
  }

  const handleToggleAgentStatus = async (agentId: string, currentStatus: boolean) => {
    try {
      setAgents(prev => prev.map(agent => 
        agent.id === agentId ? { ...agent, is_active: !currentStatus } : agent
      ))
    } catch (error) {
      console.error('Error toggling agent status:', error)
    }
  }

  const openEditModal = (agent: AIAgent) => {
    setSelectedAgent(agent)
    setFormData({
      name: agent.name,
      description: agent.description,
      purpose: agent.purpose,
      communication_style: agent.communication_style,
      training_type: agent.training_type,
      whatsapp: agent.channel_config.whatsapp,
      email: agent.channel_config.email,
      website: agent.channel_config.website,
      crm: agent.integration_config.crm,
      calendar: agent.integration_config.calendar,
      documents: agent.integration_config.documents
    })
    setIsEditModalOpen(true)
  }

  const filteredAgents = agents.filter(agent =>
    agent.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    agent.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
    agent.purpose.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const getStatusIcon = (isActive: boolean) => {
    return isActive ? (
      <CheckCircle className="h-4 w-4 text-green-600" />
    ) : (
      <XCircle className="h-4 w-4 text-red-600" />
    )
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR')
  }

  const totalInteractions = agents.reduce((acc, agent) => acc + agent.interactions_count, 0)
  const activeAgents = agents.filter(agent => agent.is_active).length

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Agentes de IA</h1>
          <p className="text-gray-600">Gerencie agentes de IA e configurações de chatbot</p>
        </div>
        <Button onClick={() => setIsCreateModalOpen(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Novo Agente
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total de Agentes</CardTitle>
            <Bot className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{agents.length}</div>
            <p className="text-xs text-muted-foreground">
              {activeAgents} ativos
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Interações Totais</CardTitle>
            <MessageSquare className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalInteractions.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              conversas processadas
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Canais Ativos</CardTitle>
            <Zap className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {agents.reduce((acc, agent) => {
                const channels = Object.values(agent.channel_config).filter(Boolean).length
                return acc + channels
              }, 0)}
            </div>
            <p className="text-xs text-muted-foreground">
              canais configurados
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Integrações</CardTitle>
            <Database className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {agents.reduce((acc, agent) => {
                const integrations = Object.values(agent.integration_config).filter(Boolean).length
                return acc + integrations
              }, 0)}
            </div>
            <p className="text-xs text-muted-foreground">
              integrações ativas
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Agents Table */}
      <Card>
        <CardHeader>
          <CardTitle>Lista de Agentes</CardTitle>
          <CardDescription>
            Visualize e gerencie todos os agentes de IA do sistema
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center space-x-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                placeholder="Buscar agentes..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Agente</TableHead>
                  <TableHead>Propósito</TableHead>
                  <TableHead>Canais</TableHead>
                  <TableHead>Integrações</TableHead>
                  <TableHead>Interações</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8">
                      Carregando agentes...
                    </TableCell>
                  </TableRow>
                ) : filteredAgents.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8">
                      Nenhum agente encontrado
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredAgents.map((agent) => (
                    <TableRow key={agent.id}>
                      <TableCell>
                        <div className="space-y-1">
                          <div className="font-medium">{agent.name}</div>
                          <div className="text-sm text-gray-500">{agent.description}</div>
                          <div className="flex items-center text-xs text-gray-400">
                            <Clock className="h-3 w-3 mr-1" />
                            Último treinamento: {formatDate(agent.last_trained)}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <div className="text-sm font-medium">{agent.purpose}</div>
                          <div className="flex gap-1">
                            <Badge variant="outline" className="text-xs">
                              {agent.communication_style}
                            </Badge>
                            <Badge variant="outline" className="text-xs">
                              {agent.training_type}
                            </Badge>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {agent.channel_config.whatsapp && (
                            <Badge className="bg-green-100 text-green-800">WhatsApp</Badge>
                          )}
                          {agent.channel_config.email && (
                            <Badge className="bg-blue-100 text-blue-800">Email</Badge>
                          )}
                          {agent.channel_config.website && (
                            <Badge className="bg-purple-100 text-purple-800">Website</Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {agent.integration_config.crm && (
                            <Badge variant="outline" className="text-xs">CRM</Badge>
                          )}
                          {agent.integration_config.calendar && (
                            <Badge variant="outline" className="text-xs">Calendário</Badge>
                          )}
                          {agent.integration_config.documents && (
                            <Badge variant="outline" className="text-xs">Documentos</Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center">
                          <Activity className="h-4 w-4 mr-1 text-gray-400" />
                          <span className="font-medium">{agent.interactions_count.toLocaleString()}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center">
                          {getStatusIcon(agent.is_active)}
                          <span className="ml-2 text-sm">
                            {agent.is_active ? 'Ativo' : 'Inativo'}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end space-x-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => openEditModal(agent)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleToggleAgentStatus(agent.id, agent.is_active)}
                          >
                            {agent.is_active ? (
                              <XCircle className="h-4 w-4" />
                            ) : (
                              <CheckCircle className="h-4 w-4" />
                            )}
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Create Agent Modal */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto">
            <div className="mb-4">
              <h3 className="text-lg font-semibold">Criar Novo Agente de IA</h3>
              <p className="text-sm text-gray-600">
                Configure um novo agente de IA para o sistema.
              </p>
            </div>
            <form onSubmit={handleCreateAgent} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Nome do Agente</Label>
                  <Input
                    id="name"
                    value={newAgent.name}
                    onChange={(e) => setNewAgent({...newAgent, name: e.target.value})}
                    placeholder="Ex: Assistente de Vendas"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="purpose">Propósito</Label>
                  <Input
                    id="purpose"
                    value={newAgent.purpose}
                    onChange={(e) => setNewAgent({...newAgent, purpose: e.target.value})}
                    placeholder="Ex: Qualificação de leads"
                    required
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="description">Descrição</Label>
                <Input
                  id="description"
                  value={newAgent.description}
                  onChange={(e) => setNewAgent({...newAgent, description: e.target.value})}
                  placeholder="Descrição detalhada do agente"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="communication_style">Estilo de Comunicação</Label>
                  <Select value={newAgent.communication_style} onValueChange={(value) => setNewAgent({...newAgent, communication_style: value})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="professional">Profissional</SelectItem>
                      <SelectItem value="friendly">Amigável</SelectItem>
                      <SelectItem value="formal">Formal</SelectItem>
                      <SelectItem value="casual">Casual</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="training_type">Tipo de Treinamento</Label>
                  <Select value={newAgent.training_type} onValueChange={(value) => setNewAgent({...newAgent, training_type: value})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="conversational">Conversacional</SelectItem>
                      <SelectItem value="technical">Técnico</SelectItem>
                      <SelectItem value="sales">Vendas</SelectItem>
                      <SelectItem value="support">Suporte</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-4">
                <Label>Canais de Comunicação</Label>
                <div className="grid grid-cols-3 gap-4">
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="whatsapp"
                      checked={newAgent.whatsapp}
                      onChange={(e) => setNewAgent({...newAgent, whatsapp: e.target.checked})}
                    />
                    <Label htmlFor="whatsapp">WhatsApp</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="email"
                      checked={newAgent.email}
                      onChange={(e) => setNewAgent({...newAgent, email: e.target.checked})}
                    />
                    <Label htmlFor="email">Email</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="website"
                      checked={newAgent.website}
                      onChange={(e) => setNewAgent({...newAgent, website: e.target.checked})}
                    />
                    <Label htmlFor="website">Website</Label>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <Label>Integrações</Label>
                <div className="grid grid-cols-3 gap-4">
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="crm"
                      checked={newAgent.crm}
                      onChange={(e) => setNewAgent({...newAgent, crm: e.target.checked})}
                    />
                    <Label htmlFor="crm">CRM</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="calendar"
                      checked={newAgent.calendar}
                      onChange={(e) => setNewAgent({...newAgent, calendar: e.target.checked})}
                    />
                    <Label htmlFor="calendar">Calendário</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="documents"
                      checked={newAgent.documents}
                      onChange={(e) => setNewAgent({...newAgent, documents: e.target.checked})}
                    />
                    <Label htmlFor="documents">Documentos</Label>
                  </div>
                </div>
              </div>

              <div className="flex justify-end space-x-2 pt-4">
                <Button type="button" variant="outline" onClick={() => setIsCreateModalOpen(false)}>
                  Cancelar
                </Button>
                <Button type="submit" disabled={isCreating}>
                  {isCreating ? 'Criando...' : 'Criar Agente'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Agent Modal */}
      {isEditModalOpen && selectedAgent && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto">
            <div className="mb-4">
              <h3 className="text-lg font-semibold">Editar Agente de IA</h3>
              <p className="text-sm text-gray-600">
                Edite as configurações do agente.
              </p>
            </div>
            <form onSubmit={handleEditAgent} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit_name">Nome do Agente</Label>
                  <Input
                    id="edit_name"
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    placeholder="Ex: Assistente de Vendas"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit_purpose">Propósito</Label>
                  <Input
                    id="edit_purpose"
                    value={formData.purpose}
                    onChange={(e) => setFormData({...formData, purpose: e.target.value})}
                    placeholder="Ex: Qualificação de leads"
                    required
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="edit_description">Descrição</Label>
                <Input
                  id="edit_description"
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  placeholder="Descrição detalhada do agente"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit_communication_style">Estilo de Comunicação</Label>
                  <Select value={formData.communication_style} onValueChange={(value) => setFormData({...formData, communication_style: value})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="professional">Profissional</SelectItem>
                      <SelectItem value="friendly">Amigável</SelectItem>
                      <SelectItem value="formal">Formal</SelectItem>
                      <SelectItem value="casual">Casual</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit_training_type">Tipo de Treinamento</Label>
                  <Select value={formData.training_type} onValueChange={(value) => setFormData({...formData, training_type: value})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="conversational">Conversacional</SelectItem>
                      <SelectItem value="technical">Técnico</SelectItem>
                      <SelectItem value="sales">Vendas</SelectItem>
                      <SelectItem value="support">Suporte</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-4">
                <Label>Canais de Comunicação</Label>
                <div className="grid grid-cols-3 gap-4">
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="edit_whatsapp"
                      checked={formData.whatsapp}
                      onChange={(e) => setFormData({...formData, whatsapp: e.target.checked})}
                    />
                    <Label htmlFor="edit_whatsapp">WhatsApp</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="edit_email"
                      checked={formData.email}
                      onChange={(e) => setFormData({...formData, email: e.target.checked})}
                    />
                    <Label htmlFor="edit_email">Email</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="edit_website"
                      checked={formData.website}
                      onChange={(e) => setFormData({...formData, website: e.target.checked})}
                    />
                    <Label htmlFor="edit_website">Website</Label>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <Label>Integrações</Label>
                <div className="grid grid-cols-3 gap-4">
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="edit_crm"
                      checked={formData.crm}
                      onChange={(e) => setFormData({...formData, crm: e.target.checked})}
                    />
                    <Label htmlFor="edit_crm">CRM</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="edit_calendar"
                      checked={formData.calendar}
                      onChange={(e) => setFormData({...formData, calendar: e.target.checked})}
                    />
                    <Label htmlFor="edit_calendar">Calendário</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="edit_documents"
                      checked={formData.documents}
                      onChange={(e) => setFormData({...formData, documents: e.target.checked})}
                    />
                    <Label htmlFor="edit_documents">Documentos</Label>
                  </div>
                </div>
              </div>

              <div className="flex justify-end space-x-2 pt-4">
                <Button type="button" variant="outline" onClick={() => setIsEditModalOpen(false)}>
                  Cancelar
                </Button>
                <Button type="submit" disabled={isUpdating}>
                  {isUpdating ? 'Salvando...' : 'Salvar Alterações'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}