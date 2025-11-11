'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { 
  Plus, 
  Search, 
  Filter, 
  MoreVertical,
  Phone,
  Mail,
  MessageSquare,
  Calendar,
  Star,
  Target,
  TrendingUp,
  Users,
  DollarSign,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle
} from 'lucide-react'
import { cn } from '@/lib/utils'

// Mock data - em produção viria do banco de dados
const pipelineStages = [
  {
    id: 'new',
    name: 'Novos Leads',
    color: 'bg-blue-500',
    count: 12,
    leads: [
      {
        id: '1',
        name: 'João Silva',
        email: 'joao@email.com',
        phone: '+55 11 99999-9999',
        source: 'WhatsApp',
        score: 85,
        intent: 'buy',
        value: 450000,
        lastContact: '2 horas atrás',
        avatar: null,
        tags: ['apartamento', '3-quartos'],
        aiSummary: 'Interessado em apartamento de 3 quartos na Zona Sul. Orçamento de R$ 450k.',
      },
      {
        id: '2',
        name: 'Maria Santos',
        email: 'maria@email.com',
        phone: '+55 11 88888-8888',
        source: 'Instagram',
        score: 72,
        intent: 'rent',
        value: 2500,
        lastContact: '1 dia atrás',
        avatar: null,
        tags: ['aluguel', '2-quartos'],
        aiSummary: 'Buscando apartamento para alugar. Preferência por 2 quartos.',
      },
    ]
  },
  {
    id: 'qualified',
    name: 'Qualificados',
    color: 'bg-green-500',
    count: 8,
    leads: [
      {
        id: '3',
        name: 'Carlos Costa',
        email: 'carlos@email.com',
        phone: '+55 11 77777-7777',
        source: 'Email',
        score: 95,
        intent: 'buy',
        value: 680000,
        lastContact: '30 min atrás',
        avatar: null,
        tags: ['casa', '4-quartos'],
        aiSummary: 'Cliente qualificado com alto potencial. Interessado em casa de 4 quartos.',
      },
      {
        id: '4',
        name: 'Ana Oliveira',
        email: 'ana@email.com',
        phone: '+55 11 66666-6666',
        source: 'Messenger',
        score: 88,
        intent: 'invest',
        value: 1200000,
        lastContact: '1 hora atrás',
        avatar: null,
        tags: ['investimento', 'comercial'],
        aiSummary: 'Investidor experiente. Busca imóveis comerciais para investimento.',
      },
    ]
  },
  {
    id: 'negotiation',
    name: 'Negociação',
    color: 'bg-yellow-500',
    count: 5,
    leads: [
      {
        id: '5',
        name: 'Pedro Lima',
        email: 'pedro@email.com',
        phone: '+55 11 55555-5555',
        source: 'WhatsApp',
        score: 92,
        intent: 'buy',
        value: 320000,
        lastContact: '15 min atrás',
        avatar: null,
        tags: ['apartamento', '2-quartos'],
        aiSummary: 'Em negociação avançada. Proposta enviada aguardando resposta.',
      },
    ]
  },
  {
    id: 'won',
    name: 'Fechados',
    color: 'bg-purple-500',
    count: 3,
    leads: [
      {
        id: '6',
        name: 'Lucia Ferreira',
        email: 'lucia@email.com',
        phone: '+55 11 44444-4444',
        source: 'Email',
        score: 100,
        intent: 'buy',
        value: 580000,
        lastContact: '1 semana atrás',
        avatar: null,
        tags: ['apartamento', '3-quartos'],
        aiSummary: 'Deal fechado com sucesso! Apartamento de 3 quartos vendido.',
      },
    ]
  },
  {
    id: 'lost',
    name: 'Perdidos',
    color: 'bg-red-500',
    count: 2,
    leads: [
      {
        id: '7',
        name: 'Roberto Silva',
        email: 'roberto@email.com',
        phone: '+55 11 33333-3333',
        source: 'WhatsApp',
        score: 45,
        intent: 'buy',
        value: 0,
        lastContact: '2 semanas atrás',
        avatar: null,
        tags: ['orçamento', 'alto'],
        aiSummary: 'Lead perdido. Orçamento muito alto para o cliente.',
      },
    ]
  },
]

const getIntentIcon = (intent: string) => {
  switch (intent) {
    case 'buy':
      return <Target className="h-4 w-4 text-green-500" />
    case 'rent':
      return <Clock className="h-4 w-4 text-blue-500" />
    case 'invest':
      return <TrendingUp className="h-4 w-4 text-purple-500" />
    default:
      return <AlertCircle className="h-4 w-4 text-gray-500" />
  }
}

const getIntentColor = (intent: string) => {
  switch (intent) {
    case 'buy':
      return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
    case 'rent':
      return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
    case 'invest':
      return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200'
    default:
      return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200'
  }
}

const getScoreColor = (score: number) => {
  if (score >= 80) return 'text-green-600'
  if (score >= 60) return 'text-yellow-600'
  return 'text-red-600'
}

export default function CRMPage() {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedStage, setSelectedStage] = useState('all')

  const filteredStages = pipelineStages.map(stage => ({
    ...stage,
    leads: stage.leads.filter(lead =>
      searchQuery === '' || 
      lead.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      lead.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      lead.phone.includes(searchQuery)
    )
  }))

  const totalLeads = pipelineStages.reduce((sum, stage) => sum + stage.count, 0)
  const totalValue = pipelineStages.reduce((sum, stage) => 
    sum + stage.leads.reduce((stageSum, lead) => stageSum + lead.value, 0), 0
  )

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            CRM Pipeline
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Gerencie seus leads e acompanhe o funil de vendas
          </p>
        </div>
        <div className="flex space-x-3">
          <Button variant="outline">
            <Filter className="h-4 w-4 mr-2" />
            Filtros
          </Button>
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Novo Lead
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total de Leads</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalLeads}</div>
            <p className="text-xs text-muted-foreground">
              +12% vs mês anterior
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Valor Total</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              R$ {totalValue.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">
              +8% vs mês anterior
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Taxa de Conversão</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">24.2%</div>
            <p className="text-xs text-muted-foreground">
              +3.1% vs mês anterior
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Tempo Médio</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">18 dias</div>
            <p className="text-xs text-muted-foreground">
              -5 dias vs mês anterior
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Search */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center space-x-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Buscar leads..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex space-x-2">
              {pipelineStages.map((stage) => (
                <Button
                  key={stage.id}
                  variant={selectedStage === stage.id ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setSelectedStage(stage.id)}
                >
                  <div className={cn("w-2 h-2 rounded-full mr-2", stage.color)} />
                  {stage.name}
                  <Badge variant="secondary" className="ml-2">
                    {stage.count}
                  </Badge>
                </Button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Pipeline Kanban */}
      <div className="flex space-x-6 overflow-x-auto pb-4">
        {filteredStages.map((stage) => (
          <div key={stage.id} className="flex-shrink-0 w-80">
            <Card className="h-full">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <div className={cn("w-3 h-3 rounded-full", stage.color)} />
                    <CardTitle className="text-sm font-medium">
                      {stage.name}
                    </CardTitle>
                  </div>
                  <Badge variant="secondary">
                    {stage.leads.length}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {stage.leads.map((lead) => (
                  <Card key={lead.id} className="p-4 hover:shadow-md transition-shadow cursor-pointer">
                    <div className="space-y-3">
                      {/* Lead Header */}
                      <div className="flex items-start justify-between">
                        <div className="flex items-center space-x-3">
                          <div className="h-8 w-8 rounded-full bg-primary flex items-center justify-center">
                            <span className="text-primary-foreground text-sm font-medium">
                              {lead.name.split(' ').map(n => n[0]).join('')}
                            </span>
                          </div>
                          <div>
                            <h4 className="text-sm font-medium text-gray-900 dark:text-white">
                              {lead.name}
                            </h4>
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                              {lead.source}
                            </p>
                          </div>
                        </div>
                        <Button variant="ghost" size="sm">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </div>

                      {/* Lead Info */}
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-gray-500">Score</span>
                          <span className={cn("text-sm font-medium", getScoreColor(lead.score))}>
                            {lead.score}
                          </span>
                        </div>
                        
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-gray-500">Valor</span>
                          <span className="text-sm font-medium">
                            R$ {lead.value.toLocaleString()}
                          </span>
                        </div>

                        <div className="flex items-center justify-between">
                          <span className="text-xs text-gray-500">Último contato</span>
                          <span className="text-xs text-gray-500">
                            {lead.lastContact}
                          </span>
                        </div>
                      </div>

                      {/* Intent and Tags */}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-1">
                          {getIntentIcon(lead.intent)}
                          <Badge 
                            variant="secondary" 
                            className={cn("text-xs", getIntentColor(lead.intent))}
                          >
                            {lead.intent}
                          </Badge>
                        </div>
                        <div className="flex space-x-1">
                          {lead.tags.slice(0, 2).map((tag, index) => (
                            <Badge key={index} variant="outline" className="text-xs">
                              {tag}
                            </Badge>
                          ))}
                        </div>
                      </div>

                      {/* AI Summary */}
                      <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-3">
                        <p className="text-xs text-gray-600 dark:text-gray-300">
                          {lead.aiSummary}
                        </p>
                      </div>

                      {/* Actions */}
                      <div className="flex items-center justify-between pt-2">
                        <div className="flex space-x-1">
                          <Button variant="ghost" size="sm">
                            <Phone className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm">
                            <Mail className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm">
                            <MessageSquare className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm">
                            <Calendar className="h-4 w-4" />
                          </Button>
                        </div>
                        <Button variant="ghost" size="sm">
                          <Star className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </Card>
                ))}
              </CardContent>
            </Card>
          </div>
        ))}
      </div>
    </div>
  )
}

