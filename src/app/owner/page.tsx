'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { 
  TrendingUp, 
  TrendingDown, 
  Users, 
  DollarSign, 
  Home, 
  MessageSquare,
  Target,
  Calendar,
  BarChart3,
  PieChart,
  Activity,
  Zap,
  Shield,
  Settings,
  Download,
  RefreshCw,
  ArrowUpRight,
  ArrowDownRight,
  Eye,
  Filter,
  MoreHorizontal
} from 'lucide-react'
import { cn } from '@/lib/utils'

// Mock data - em produção viria do banco de dados
const organizationStats = {
  totalRevenue: 2450000,
  monthlyRevenue: 180000,
  totalLeads: 1247,
  monthlyLeads: 156,
  conversionRate: 12.5,
  averageDealValue: 45000,
  activeProperties: 89,
  totalAgents: 12,
  customerSatisfaction: 4.8,
  monthlyGrowth: 8.2,
  churnRate: 2.1,
  mrr: 180000,
  arr: 2160000
}

const revenueData = [
  { month: 'Jan', revenue: 120000, leads: 45, deals: 8 },
  { month: 'Fev', revenue: 135000, leads: 52, deals: 9 },
  { month: 'Mar', revenue: 150000, leads: 48, deals: 11 },
  { month: 'Abr', revenue: 165000, leads: 61, deals: 12 },
  { month: 'Mai', revenue: 180000, leads: 58, deals: 13 },
  { month: 'Jun', revenue: 195000, leads: 67, deals: 15 },
]

const topAgents = [
  { name: 'Ana Silva', deals: 23, revenue: 450000, conversion: 18.5, avatar: 'AS' },
  { name: 'Carlos Santos', deals: 19, revenue: 380000, conversion: 15.2, avatar: 'CS' },
  { name: 'Maria Costa', deals: 17, revenue: 320000, conversion: 14.8, avatar: 'MC' },
  { name: 'João Lima', deals: 15, revenue: 290000, conversion: 13.1, avatar: 'JL' },
  { name: 'Pedro Alves', deals: 12, revenue: 240000, conversion: 11.9, avatar: 'PA' },
]

const leadSources = [
  { source: 'WhatsApp', count: 456, percentage: 36.5, revenue: 890000 },
  { source: 'Instagram', count: 234, percentage: 18.8, revenue: 450000 },
  { source: 'Site', count: 189, percentage: 15.2, revenue: 380000 },
  { source: 'Indicação', count: 156, percentage: 12.5, revenue: 320000 },
  { source: 'Facebook', count: 98, percentage: 7.9, revenue: 190000 },
  { source: 'Outros', count: 114, percentage: 9.1, revenue: 220000 },
]

const recentActivities = [
  {
    id: '1',
    type: 'deal_closed',
    title: 'Deal fechado - Apartamento 3 quartos',
    description: 'Ana Silva fechou um deal de R$ 450.000',
    timestamp: '2024-01-20T14:30:00Z',
    value: 450000
  },
  {
    id: '2',
    type: 'new_lead',
    title: 'Novo lead qualificado',
    description: 'Lead de alto valor via WhatsApp',
    timestamp: '2024-01-20T13:15:00Z',
    value: null
  },
  {
    id: '3',
    type: 'property_added',
    title: 'Nova propriedade cadastrada',
    description: 'Casa de 4 quartos na Vila Madalena',
    timestamp: '2024-01-20T11:45:00Z',
    value: null
  },
  {
    id: '4',
    type: 'payment_received',
    title: 'Pagamento recebido',
    description: 'Comissão de R$ 22.500 processada',
    timestamp: '2024-01-20T10:20:00Z',
    value: 22500
  }
]

const getActivityIcon = (type: string) => {
  switch (type) {
    case 'deal_closed':
      return <Target className="h-4 w-4 text-green-600" />
    case 'new_lead':
      return <Users className="h-4 w-4 text-blue-600" />
    case 'property_added':
      return <Home className="h-4 w-4 text-purple-600" />
    case 'payment_received':
      return <DollarSign className="h-4 w-4 text-yellow-600" />
    default:
      return <Activity className="h-4 w-4 text-gray-600" />
  }
}

const getActivityColor = (type: string) => {
  switch (type) {
    case 'deal_closed':
      return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
    case 'new_lead':
      return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
    case 'property_added':
      return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200'
    case 'payment_received':
      return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
    default:
      return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200'
  }
}

export default function OwnerConsole() {
  const [selectedPeriod, setSelectedPeriod] = useState('6m')
  const [selectedMetric, setSelectedMetric] = useState('revenue')

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value)
  }

  const formatNumber = (value: number) => {
    return new Intl.NumberFormat('pt-BR').format(value)
  }

  const formatPercentage = (value: number) => {
    return `${value.toFixed(1)}%`
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Console do Proprietário
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Visão geral completa da performance da organização
          </p>
        </div>
        <div className="flex space-x-3">
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Exportar Relatório
          </Button>
          <Button variant="outline">
            <RefreshCw className="h-4 w-4 mr-2" />
            Atualizar
          </Button>
          <Button>
            <Settings className="h-4 w-4 mr-2" />
            Configurações
          </Button>
        </div>
      </div>

      {/* Period Selector */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <span className="text-sm font-medium">Período:</span>
              <div className="flex space-x-2">
                {['1m', '3m', '6m', '1y', 'all'].map((period) => (
                  <Button
                    key={period}
                    variant={selectedPeriod === period ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setSelectedPeriod(period)}
                  >
                    {period === '1m' ? '1 Mês' :
                     period === '3m' ? '3 Meses' :
                     period === '6m' ? '6 Meses' :
                     period === '1y' ? '1 Ano' : 'Todo Período'}
                  </Button>
                ))}
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm font-medium">Métrica:</span>
              <div className="flex space-x-2">
                {['revenue', 'leads', 'deals', 'conversion'].map((metric) => (
                  <Button
                    key={metric}
                    variant={selectedMetric === metric ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setSelectedMetric(metric)}
                  >
                    {metric === 'revenue' ? 'Receita' :
                     metric === 'leads' ? 'Leads' :
                     metric === 'deals' ? 'Deals' : 'Conversão'}
                  </Button>
                ))}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Receita Total</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(organizationStats.totalRevenue)}</div>
            <div className="flex items-center text-xs text-muted-foreground">
              <TrendingUp className="h-3 w-3 mr-1 text-green-600" />
              <span className="text-green-600">+{formatPercentage(organizationStats.monthlyGrowth)}</span>
              <span className="ml-1">vs mês anterior</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Leads Totais</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatNumber(organizationStats.totalLeads)}</div>
            <div className="flex items-center text-xs text-muted-foreground">
              <TrendingUp className="h-3 w-3 mr-1 text-green-600" />
              <span className="text-green-600">+{formatNumber(organizationStats.monthlyLeads)}</span>
              <span className="ml-1">este mês</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Taxa de Conversão</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatPercentage(organizationStats.conversionRate)}</div>
            <div className="flex items-center text-xs text-muted-foreground">
              <TrendingUp className="h-3 w-3 mr-1 text-green-600" />
              <span className="text-green-600">+2.1%</span>
              <span className="ml-1">vs mês anterior</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Propriedades Ativas</CardTitle>
            <Home className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{organizationStats.activeProperties}</div>
            <div className="flex items-center text-xs text-muted-foreground">
              <TrendingUp className="h-3 w-3 mr-1 text-green-600" />
              <span className="text-green-600">+5</span>
              <span className="ml-1">novas este mês</span>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revenue Chart */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Evolução da Receita</CardTitle>
              <CardDescription>
                Receita mensal dos últimos 6 meses
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-80 flex items-center justify-center text-gray-500">
                <div className="text-center">
                  <BarChart3 className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                  <p>Gráfico de receita - Em desenvolvimento</p>
                  <p className="text-sm">Integração com Recharts em breve</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Top Agents */}
        <div>
          <Card>
            <CardHeader>
              <CardTitle>Top Agentes</CardTitle>
              <CardDescription>
                Performance dos melhores vendedores
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {topAgents.map((agent, index) => (
                  <div key={agent.name} className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary text-primary-foreground text-sm font-medium">
                        {agent.avatar}
                      </div>
                      <div>
                        <p className="text-sm font-medium">{agent.name}</p>
                        <p className="text-xs text-gray-500">{agent.deals} deals</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium">{formatCurrency(agent.revenue)}</p>
                      <p className="text-xs text-green-600">{formatPercentage(agent.conversion)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Lead Sources */}
        <Card>
          <CardHeader>
            <CardTitle>Fontes de Leads</CardTitle>
            <CardDescription>
              Distribuição por canal de aquisição
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {leadSources.map((source, index) => (
                <div key={source.source} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">{source.source}</span>
                    <div className="flex items-center space-x-2">
                      <span className="text-sm text-gray-500">{source.count} leads</span>
                      <Badge variant="secondary">{formatPercentage(source.percentage)}</Badge>
                    </div>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                    <div
                      className="bg-primary h-2 rounded-full transition-all duration-300"
                      style={{ width: `${source.percentage}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-xs text-gray-500">
                    <span>{formatCurrency(source.revenue)} em receita</span>
                    <span>R$ {Math.round(source.revenue / source.count).toLocaleString()} por lead</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Recent Activities */}
        <Card>
          <CardHeader>
            <CardTitle>Atividades Recentes</CardTitle>
            <CardDescription>
              Últimas ações da equipe
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentActivities.map((activity) => (
                <div key={activity.id} className="flex items-start space-x-3">
                  <div className="flex-shrink-0">
                    <div className={cn(
                      "w-8 h-8 rounded-full flex items-center justify-center",
                      getActivityColor(activity.type)
                    )}>
                      {getActivityIcon(activity.type)}
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 dark:text-white">
                      {activity.title}
                    </p>
                    <p className="text-xs text-gray-500">
                      {activity.description}
                    </p>
                    <div className="flex items-center justify-between mt-1">
                      <span className="text-xs text-gray-400">
                        {new Date(activity.timestamp).toLocaleString('pt-BR')}
                      </span>
                      {activity.value && (
                        <span className="text-xs font-medium text-green-600">
                          {formatCurrency(activity.value)}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Advanced Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">MRR</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(organizationStats.mrr)}</div>
            <p className="text-xs text-muted-foreground">Receita Recorrente Mensal</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">ARR</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(organizationStats.arr)}</div>
            <p className="text-xs text-muted-foreground">Receita Recorrente Anual</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Satisfação</CardTitle>
            <Zap className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{organizationStats.customerSatisfaction}/5</div>
            <p className="text-xs text-muted-foreground">Avaliação dos Clientes</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Churn Rate</CardTitle>
            <TrendingDown className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatPercentage(organizationStats.churnRate)}</div>
            <p className="text-xs text-muted-foreground">Taxa de Cancelamento</p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

