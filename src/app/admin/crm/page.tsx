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
  Users, 
  Search, 
  Plus, 
  Edit, 
  Trash2, 
  MessageSquare,
  Phone,
  Mail,
  Calendar,
  MapPin,
  Star,
  Filter,
  MoreVertical,
  Bot,
  Zap,
  Activity,
  AlertCircle,
  CheckCircle,
  Clock,
  Database,
  XCircle,
  Eye,
  UserPlus,
  TrendingUp
} from 'lucide-react'

interface Lead {
  id: string
  name: string
  email: string
  phone: string
  source: string
  status: 'novo' | 'contatado' | 'qualificado' | 'proposta' | 'negociacao' | 'fechado' | 'perdido'
  priority: 'baixa' | 'media' | 'alta' | 'urgente'
  value: number
  assigned_to: string
  created_at: string
  last_contact: string
  notes: string
  organization: string
  score: number
  tags: string[]
}

interface AIAgent {
  id: string
  name: string
  is_active: boolean
  purpose: string
}

const KANBAN_COLUMNS = [
  { id: 'novo', title: 'Novos Leads', color: 'bg-blue-100', textColor: 'text-blue-800' },
  { id: 'contatado', title: 'Contatados', color: 'bg-yellow-100', textColor: 'text-yellow-800' },
  { id: 'qualificado', title: 'Qualificados', color: 'bg-green-100', textColor: 'text-green-800' },
  { id: 'proposta', title: 'Propostas', color: 'bg-purple-100', textColor: 'text-purple-800' },
  { id: 'negociacao', title: 'Negociação', color: 'bg-orange-100', textColor: 'text-orange-800' },
  { id: 'fechado', title: 'Fechados', color: 'bg-emerald-100', textColor: 'text-emerald-800' },
  { id: 'perdido', title: 'Perdidos', color: 'bg-red-100', textColor: 'text-red-800' }
]

export default function AdminCRMPage() {
  const [leads, setLeads] = useState<Lead[]>([])
  const [aiAgents, setAIAgents] = useState<AIAgent[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null)
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [isAIChatOpen, setIsAIChatOpen] = useState(false)
  const [selectedAgent, setSelectedAgent] = useState<AIAgent | null>(null)
  const [isCreating, setIsCreating] = useState(false)
  const [isUpdating, setIsUpdating] = useState(false)
  const [filterStatus, setFilterStatus] = useState<string>('all')
  const [filterPriority, setFilterPriority] = useState<string>('all')
  
  const [newLead, setNewLead] = useState({
    name: '',
    email: '',
    phone: '',
    source: '',
    status: 'novo' as Lead['status'],
    priority: 'media' as Lead['priority'],
    value: 0,
    assigned_to: '',
    notes: '',
    organization: '',
    tags: ''
  })
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    source: '',
    status: 'novo' as Lead['status'],
    priority: 'media' as Lead['priority'],
    value: 0,
    assigned_to: '',
    notes: '',
    organization: '',
    tags: ''
  })

  const supabase = createClient()

  useEffect(() => {
    loadLeads()
    loadAIAgents()
  }, [])

  const loadLeads = async () => {
    try {
      setLoading(true)
      // Mock data for demonstration
      const mockLeads: Lead[] = [
        {
          id: '1',
          name: 'João Silva',
          email: 'joao@email.com',
          phone: '+55 11 99999-9999',
          source: 'Website',
          status: 'novo',
          priority: 'alta',
          value: 150000,
          assigned_to: 'admin',
          created_at: '2024-01-20T10:00:00Z',
          last_contact: '2024-01-20T10:00:00Z',
          notes: 'Interessado em apartamento 3 quartos',
          organization: 'Imobiliária ABC',
          score: 85,
          tags: ['apartamento', '3-quartos', 'zona-sul']
        },
        {
          id: '2',
          name: 'Maria Santos',
          email: 'maria@email.com',
          phone: '+55 11 88888-8888',
          source: 'Indicação',
          status: 'contatado',
          priority: 'media',
          value: 200000,
          assigned_to: 'admin',
          created_at: '2024-01-19T14:30:00Z',
          last_contact: '2024-01-20T09:15:00Z',
          notes: 'Primeira conversa realizada, aguardando retorno',
          organization: 'Corretora XYZ',
          score: 72,
          tags: ['casa', '2-quartos', 'jardim']
        },
        {
          id: '3',
          name: 'Pedro Costa',
          email: 'pedro@email.com',
          phone: '+55 11 77777-7777',
          source: 'Facebook',
          status: 'qualificado',
          priority: 'urgente',
          value: 300000,
          assigned_to: 'admin',
          created_at: '2024-01-18T16:45:00Z',
          last_contact: '2024-01-19T11:20:00Z',
          notes: 'Cliente qualificado, pronto para proposta',
          organization: 'Imobiliária ABC',
          score: 95,
          tags: ['casa', '4-quartos', 'piscina']
        },
        {
          id: '4',
          name: 'Ana Oliveira',
          email: 'ana@email.com',
          phone: '+55 11 66666-6666',
          source: 'Google Ads',
          status: 'proposta',
          priority: 'alta',
          value: 180000,
          assigned_to: 'admin',
          created_at: '2024-01-17T12:15:00Z',
          last_contact: '2024-01-18T15:30:00Z',
          notes: 'Proposta enviada, aguardando resposta',
          organization: 'Corretora XYZ',
          score: 88,
          tags: ['apartamento', '2-quartos', 'centro']
        },
        {
          id: '5',
          name: 'Carlos Ferreira',
          email: 'carlos@email.com',
          phone: '+55 11 55555-5555',
          source: 'WhatsApp',
          status: 'negociacao',
          priority: 'media',
          value: 250000,
          assigned_to: 'admin',
          created_at: '2024-01-16T09:20:00Z',
          last_contact: '2024-01-17T14:45:00Z',
          notes: 'Em negociação de preço e condições',
          organization: 'Imobiliária ABC',
          score: 78,
          tags: ['casa', '3-quartos', 'garagem']
        }
      ]
      
      setLeads(mockLeads)
    } catch (error) {
      console.error('Error loading leads:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadAIAgents = async () => {
    try {
      // Mock data for AI agents
      const mockAgents: AIAgent[] = [
        {
          id: '1',
          name: 'Assistente de Vendas',
          is_active: true,
          purpose: 'Qualificação e atendimento de leads'
        },
        {
          id: '2',
          name: 'Suporte Técnico',
          is_active: true,
          purpose: 'Resolução de dúvidas técnicas'
        },
        {
          id: '3',
          name: 'Coach de Vendas',
          is_active: false,
          purpose: 'Treinamento e coaching'
        }
      ]
      
      setAIAgents(mockAgents)
    } catch (error) {
      console.error('Error loading AI agents:', error)
    }
  }

  const handleCreateLead = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsCreating(true)

    try {
      const tags = newLead.tags.split(',').map(tag => tag.trim()).filter(tag => tag)
      
      const newLeadData: Lead = {
        id: Date.now().toString(),
        name: newLead.name,
        email: newLead.email,
        phone: newLead.phone,
        source: newLead.source,
        status: newLead.status,
        priority: newLead.priority,
        value: newLead.value,
        assigned_to: newLead.assigned_to || 'admin',
        created_at: new Date().toISOString(),
        last_contact: new Date().toISOString(),
        notes: newLead.notes,
        organization: newLead.organization,
        score: Math.floor(Math.random() * 40) + 60, // Random score between 60-100
        tags
      }

      setLeads(prev => [newLeadData, ...prev])
      setNewLead({
        name: '',
        email: '',
        phone: '',
        source: '',
        status: 'novo',
        priority: 'media',
        value: 0,
        assigned_to: '',
        notes: '',
        organization: '',
        tags: ''
      })
      setIsCreateModalOpen(false)
    } catch (error) {
      console.error('Error creating lead:', error)
    } finally {
      setIsCreating(false)
    }
  }

  const handleEditLead = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedLead) return

    setIsUpdating(true)
    try {
      const tags = formData.tags.split(',').map(tag => tag.trim()).filter(tag => tag)
      
      const updatedLead: Lead = {
        ...selectedLead,
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        source: formData.source,
        status: formData.status,
        priority: formData.priority,
        value: formData.value,
        assigned_to: formData.assigned_to,
        notes: formData.notes,
        organization: formData.organization,
        tags
      }

      setLeads(prev => prev.map(lead => lead.id === selectedLead.id ? updatedLead : lead))
      setIsEditModalOpen(false)
      setSelectedLead(null)
    } catch (error) {
      console.error('Error updating lead:', error)
    } finally {
      setIsUpdating(false)
    }
  }

  const handleStatusChange = async (leadId: string, newStatus: Lead['status']) => {
    try {
      setLeads(prev => prev.map(lead => 
        lead.id === leadId ? { ...lead, status: newStatus } : lead
      ))
    } catch (error) {
      console.error('Error updating lead status:', error)
    }
  }

  const openEditModal = (lead: Lead) => {
    setSelectedLead(lead)
    setFormData({
      name: lead.name,
      email: lead.email,
      phone: lead.phone,
      source: lead.source,
      status: lead.status,
      priority: lead.priority,
      value: lead.value,
      assigned_to: lead.assigned_to,
      notes: lead.notes,
      organization: lead.organization,
      tags: lead.tags.join(', ')
    })
    setIsEditModalOpen(true)
  }

  const openAIChat = (agent: AIAgent) => {
    setSelectedAgent(agent)
    setIsAIChatOpen(true)
  }

  const getPriorityColor = (priority: Lead['priority']) => {
    switch (priority) {
      case 'urgente': return 'bg-red-100 text-red-800'
      case 'alta': return 'bg-orange-100 text-orange-800'
      case 'media': return 'bg-yellow-100 text-yellow-800'
      case 'baixa': return 'bg-green-100 text-green-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getScoreColor = (score: number) => {
    if (score >= 90) return 'text-green-600'
    if (score >= 70) return 'text-yellow-600'
    return 'text-red-600'
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR')
  }

  const filteredLeads = leads.filter(lead => {
    const matchesSearch = lead.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         lead.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         lead.organization.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = filterStatus === 'all' || lead.status === filterStatus
    const matchesPriority = filterPriority === 'all' || lead.priority === filterPriority
    
    return matchesSearch && matchesStatus && matchesPriority
  })

  const leadsByStatus = KANBAN_COLUMNS.map(column => ({
    ...column,
    leads: filteredLeads.filter(lead => lead.status === column.id)
  }))

  const totalValue = leads.reduce((acc, lead) => acc + lead.value, 0)
  const activeLeads = leads.filter(lead => !['fechado', 'perdido'].includes(lead.status)).length
  const conversionRate = leads.length > 0 ? (leads.filter(lead => lead.status === 'fechado').length / leads.length) * 100 : 0

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">CRM Administrativo</h1>
          <p className="text-gray-600">Gerencie leads e clientes com sistema Kanban</p>
        </div>
        <div className="flex space-x-2">
          <Button variant="outline" onClick={() => setIsAIChatOpen(true)}>
            <Bot className="h-4 w-4 mr-2" />
            Chat IA
          </Button>
          <Button onClick={() => setIsCreateModalOpen(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Novo Lead
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total de Leads</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{leads.length}</div>
            <p className="text-xs text-muted-foreground">
              {activeLeads} ativos
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Valor Total</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(totalValue)}</div>
            <p className="text-xs text-muted-foreground">
              pipeline total
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Taxa de Conversão</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{conversionRate.toFixed(1)}%</div>
            <p className="text-xs text-muted-foreground">
              leads fechados
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Agentes IA</CardTitle>
            <Bot className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {aiAgents.filter(agent => agent.is_active).length}
            </div>
            <p className="text-xs text-muted-foreground">
              agentes ativos
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-wrap gap-4">
            <div className="flex-1 min-w-[200px]">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  placeholder="Buscar leads..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-[150px]">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos Status</SelectItem>
                {KANBAN_COLUMNS.map(column => (
                  <SelectItem key={column.id} value={column.id}>
                    {column.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={filterPriority} onValueChange={setFilterPriority}>
              <SelectTrigger className="w-[150px]">
                <SelectValue placeholder="Prioridade" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas</SelectItem>
                <SelectItem value="urgente">Urgente</SelectItem>
                <SelectItem value="alta">Alta</SelectItem>
                <SelectItem value="media">Média</SelectItem>
                <SelectItem value="baixa">Baixa</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Kanban Board */}
      <div className="grid grid-cols-1 lg:grid-cols-7 gap-6">
        {leadsByStatus.map(column => (
          <Card key={column.id} className="min-h-[600px]">
            <CardHeader className={`${column.color} rounded-t-lg`}>
              <CardTitle className={`text-sm font-medium ${column.textColor}`}>
                {column.title}
                <Badge variant="secondary" className="ml-2">
                  {column.leads.length}
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 space-y-3">
              {column.leads.map(lead => (
                <div
                  key={lead.id}
                  className="bg-white border rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow cursor-pointer"
                  onClick={() => openEditModal(lead)}
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between">
                      <h4 className="font-medium text-sm">{lead.name}</h4>
                      <Badge className={getPriorityColor(lead.priority)}>
                        {lead.priority}
                      </Badge>
                    </div>
                    
                    <div className="text-xs text-gray-500 space-y-1">
                      <div className="flex items-center">
                        <Mail className="h-3 w-3 mr-1" />
                        {lead.email}
                      </div>
                      <div className="flex items-center">
                        <Phone className="h-3 w-3 mr-1" />
                        {lead.phone}
                      </div>
                      <div className="flex items-center">
                        <MapPin className="h-3 w-3 mr-1" />
                        {lead.organization}
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-green-600">
                        {formatCurrency(lead.value)}
                      </span>
                      <div className="flex items-center">
                        <Star className={`h-3 w-3 mr-1 ${getScoreColor(lead.score)}`} />
                        <span className={`text-xs ${getScoreColor(lead.score)}`}>
                          {lead.score}
                        </span>
                      </div>
                    </div>
                    
                    <div className="flex flex-wrap gap-1">
                      {lead.tags.slice(0, 2).map(tag => (
                        <Badge key={tag} variant="outline" className="text-xs">
                          {tag}
                        </Badge>
                      ))}
                      {lead.tags.length > 2 && (
                        <Badge variant="outline" className="text-xs">
                          +{lead.tags.length - 2}
                        </Badge>
                      )}
                    </div>
                    
                    <div className="text-xs text-gray-400">
                      <Clock className="h-3 w-3 inline mr-1" />
                      {formatDate(lead.last_contact)}
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* AI Agents Panel */}
      <Card>
        <CardHeader>
          <CardTitle>Agentes de IA Disponíveis</CardTitle>
          <CardDescription>
            Converse com agentes de IA para auxiliar no atendimento
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {aiAgents.map(agent => (
              <div
                key={agent.id}
                className="border rounded-lg p-4 hover:bg-gray-50 transition-colors cursor-pointer"
                onClick={() => openAIChat(agent)}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center">
                    <Bot className="h-5 w-5 mr-2 text-blue-600" />
                    <h4 className="font-medium">{agent.name}</h4>
                  </div>
                  <Badge className={agent.is_active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}>
                    {agent.is_active ? 'Ativo' : 'Inativo'}
                  </Badge>
                </div>
                <p className="text-sm text-gray-600">{agent.purpose}</p>
                <Button size="sm" className="mt-3 w-full" disabled={!agent.is_active}>
                  <MessageSquare className="h-4 w-4 mr-2" />
                  Conversar
                </Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Create Lead Modal */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto">
            <div className="mb-4">
              <h3 className="text-lg font-semibold">Criar Novo Lead</h3>
              <p className="text-sm text-gray-600">
                Adicione um novo lead ao sistema.
              </p>
            </div>
            <form onSubmit={handleCreateLead} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Nome</Label>
                  <Input
                    id="name"
                    value={newLead.name}
                    onChange={(e) => setNewLead({...newLead, name: e.target.value})}
                    placeholder="Nome completo"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={newLead.email}
                    onChange={(e) => setNewLead({...newLead, email: e.target.value})}
                    placeholder="email@exemplo.com"
                    required
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="phone">Telefone</Label>
                  <Input
                    id="phone"
                    value={newLead.phone}
                    onChange={(e) => setNewLead({...newLead, phone: e.target.value})}
                    placeholder="+55 11 99999-9999"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="source">Origem</Label>
                  <Select value={newLead.source} onValueChange={(value) => setNewLead({...newLead, source: value})}>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione a origem" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Website">Website</SelectItem>
                      <SelectItem value="Facebook">Facebook</SelectItem>
                      <SelectItem value="Google Ads">Google Ads</SelectItem>
                      <SelectItem value="Indicação">Indicação</SelectItem>
                      <SelectItem value="WhatsApp">WhatsApp</SelectItem>
                      <SelectItem value="Outros">Outros</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="status">Status</Label>
                  <Select value={newLead.status} onValueChange={(value) => setNewLead({...newLead, status: value as Lead['status']})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {KANBAN_COLUMNS.map(column => (
                        <SelectItem key={column.id} value={column.id}>
                          {column.title}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="priority">Prioridade</Label>
                  <Select value={newLead.priority} onValueChange={(value) => setNewLead({...newLead, priority: value as Lead['priority']})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="baixa">Baixa</SelectItem>
                      <SelectItem value="media">Média</SelectItem>
                      <SelectItem value="alta">Alta</SelectItem>
                      <SelectItem value="urgente">Urgente</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="value">Valor (R$)</Label>
                  <Input
                    id="value"
                    type="number"
                    value={newLead.value}
                    onChange={(e) => setNewLead({...newLead, value: parseFloat(e.target.value)})}
                    placeholder="0"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="organization">Organização</Label>
                <Input
                  id="organization"
                  value={newLead.organization}
                  onChange={(e) => setNewLead({...newLead, organization: e.target.value})}
                  placeholder="Nome da organização"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="notes">Observações</Label>
                <Input
                  id="notes"
                  value={newLead.notes}
                  onChange={(e) => setNewLead({...newLead, notes: e.target.value})}
                  placeholder="Observações sobre o lead"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="tags">Tags (separadas por vírgula)</Label>
                <Input
                  id="tags"
                  value={newLead.tags}
                  onChange={(e) => setNewLead({...newLead, tags: e.target.value})}
                  placeholder="apartamento, 3-quartos, zona-sul"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-4">
                <Button type="button" variant="outline" onClick={() => setIsCreateModalOpen(false)}>
                  Cancelar
                </Button>
                <Button type="submit" disabled={isCreating}>
                  {isCreating ? 'Criando...' : 'Criar Lead'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Lead Modal */}
      {isEditModalOpen && selectedLead && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto">
            <div className="mb-4">
              <h3 className="text-lg font-semibold">Editar Lead</h3>
              <p className="text-sm text-gray-600">
                Edite as informações do lead.
              </p>
            </div>
            <form onSubmit={handleEditLead} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit_name">Nome</Label>
                  <Input
                    id="edit_name"
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    placeholder="Nome completo"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit_email">Email</Label>
                  <Input
                    id="edit_email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                    placeholder="email@exemplo.com"
                    required
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit_phone">Telefone</Label>
                  <Input
                    id="edit_phone"
                    value={formData.phone}
                    onChange={(e) => setFormData({...formData, phone: e.target.value})}
                    placeholder="+55 11 99999-9999"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit_source">Origem</Label>
                  <Select value={formData.source} onValueChange={(value) => setFormData({...formData, source: value})}>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione a origem" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Website">Website</SelectItem>
                      <SelectItem value="Facebook">Facebook</SelectItem>
                      <SelectItem value="Google Ads">Google Ads</SelectItem>
                      <SelectItem value="Indicação">Indicação</SelectItem>
                      <SelectItem value="WhatsApp">WhatsApp</SelectItem>
                      <SelectItem value="Outros">Outros</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit_status">Status</Label>
                  <Select value={formData.status} onValueChange={(value) => setFormData({...formData, status: value as Lead['status']})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {KANBAN_COLUMNS.map(column => (
                        <SelectItem key={column.id} value={column.id}>
                          {column.title}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit_priority">Prioridade</Label>
                  <Select value={formData.priority} onValueChange={(value) => setFormData({...formData, priority: value as Lead['priority']})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="baixa">Baixa</SelectItem>
                      <SelectItem value="media">Média</SelectItem>
                      <SelectItem value="alta">Alta</SelectItem>
                      <SelectItem value="urgente">Urgente</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit_value">Valor (R$)</Label>
                  <Input
                    id="edit_value"
                    type="number"
                    value={formData.value}
                    onChange={(e) => setFormData({...formData, value: parseFloat(e.target.value)})}
                    placeholder="0"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="edit_organization">Organização</Label>
                <Input
                  id="edit_organization"
                  value={formData.organization}
                  onChange={(e) => setFormData({...formData, organization: e.target.value})}
                  placeholder="Nome da organização"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="edit_notes">Observações</Label>
                <Input
                  id="edit_notes"
                  value={formData.notes}
                  onChange={(e) => setFormData({...formData, notes: e.target.value})}
                  placeholder="Observações sobre o lead"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="edit_tags">Tags (separadas por vírgula)</Label>
                <Input
                  id="edit_tags"
                  value={formData.tags}
                  onChange={(e) => setFormData({...formData, tags: e.target.value})}
                  placeholder="apartamento, 3-quartos, zona-sul"
                />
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

      {/* AI Chat Modal */}
      {isAIChatOpen && selectedAgent && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg w-full max-w-2xl mx-4 h-[600px] flex flex-col">
            <div className="p-4 border-b">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <Bot className="h-5 w-5 mr-2 text-blue-600" />
                  <h3 className="text-lg font-semibold">{selectedAgent.name}</h3>
                </div>
                <Button variant="outline" size="sm" onClick={() => setIsAIChatOpen(false)}>
                  <XCircle className="h-4 w-4" />
                </Button>
              </div>
              <p className="text-sm text-gray-600">{selectedAgent.purpose}</p>
            </div>
            <div className="flex-1 p-4 overflow-y-auto">
              <div className="space-y-4">
                <div className="bg-blue-50 p-3 rounded-lg">
                  <p className="text-sm">Olá! Sou o {selectedAgent.name}. Como posso ajudá-lo com o atendimento de leads hoje?</p>
                </div>
                <div className="text-center text-gray-500 text-sm">
                  Digite sua mensagem abaixo para começar a conversa...
                </div>
              </div>
            </div>
            <div className="p-4 border-t">
              <div className="flex space-x-2">
                <Input placeholder="Digite sua mensagem..." />
                <Button>
                  <MessageSquare className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
