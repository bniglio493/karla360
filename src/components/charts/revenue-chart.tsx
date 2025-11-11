'use client'

import { useState } from 'react'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  BarChart,
  Bar,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell
} from 'recharts'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { 
  TrendingUp, 
  TrendingDown, 
  BarChart3, 
  PieChart as PieChartIcon,
  Activity,
  DollarSign,
  Users,
  Home
} from 'lucide-react'
import { cn } from '@/lib/utils'

// Mock data - em produção viria do banco de dados
const revenueData = [
  { month: 'Jan', revenue: 120000, leads: 45, deals: 8, expenses: 80000 },
  { month: 'Fev', revenue: 135000, leads: 52, deals: 9, expenses: 85000 },
  { month: 'Mar', revenue: 150000, leads: 48, deals: 11, expenses: 90000 },
  { month: 'Abr', revenue: 165000, leads: 61, deals: 12, expenses: 95000 },
  { month: 'Mai', revenue: 180000, leads: 58, deals: 13, expenses: 100000 },
  { month: 'Jun', revenue: 195000, leads: 67, deals: 15, expenses: 105000 },
  { month: 'Jul', revenue: 210000, leads: 72, deals: 16, expenses: 110000 },
  { month: 'Ago', revenue: 225000, leads: 69, deals: 18, expenses: 115000 },
  { month: 'Set', revenue: 240000, leads: 75, deals: 20, expenses: 120000 },
  { month: 'Out', revenue: 255000, leads: 78, deals: 22, expenses: 125000 },
  { month: 'Nov', revenue: 270000, leads: 82, deals: 24, expenses: 130000 },
  { month: 'Dez', revenue: 285000, leads: 85, deals: 26, expenses: 135000 }
]

const leadSourcesData = [
  { name: 'WhatsApp', value: 456, color: '#25D366' },
  { name: 'Instagram', value: 234, color: '#E4405F' },
  { name: 'Site', value: 189, color: '#3B82F6' },
  { name: 'Indicação', value: 156, color: '#10B981' },
  { name: 'Facebook', value: 98, color: '#1877F2' },
  { name: 'Outros', value: 114, color: '#6B7280' }
]

const conversionFunnelData = [
  { stage: 'Visitas', count: 1000, percentage: 100 },
  { stage: 'Leads', count: 200, percentage: 20 },
  { stage: 'Qualificados', count: 80, percentage: 8 },
  { stage: 'Propostas', count: 40, percentage: 4 },
  { stage: 'Fechados', count: 20, percentage: 2 }
]

const agentPerformanceData = [
  { name: 'Ana Silva', deals: 23, revenue: 450000, conversion: 18.5 },
  { name: 'Carlos Santos', deals: 19, revenue: 380000, conversion: 15.2 },
  { name: 'Maria Costa', deals: 17, revenue: 320000, conversion: 14.8 },
  { name: 'João Lima', deals: 15, revenue: 290000, conversion: 13.1 },
  { name: 'Pedro Alves', deals: 12, revenue: 240000, conversion: 11.9 }
]

type ChartType = 'line' | 'bar' | 'area' | 'pie'
type TimeRange = '6m' | '1y' | '2y' | 'all'

interface RevenueChartProps {
  className?: string
}

export function RevenueChart({ className }: RevenueChartProps) {
  const [chartType, setChartType] = useState<ChartType>('line')
  const [timeRange, setTimeRange] = useState<TimeRange>('1y')
  const [selectedMetric, setSelectedMetric] = useState('revenue')

  const getData = () => {
    switch (timeRange) {
      case '6m':
        return revenueData.slice(-6)
      case '1y':
        return revenueData
      case '2y':
        return [...revenueData, ...revenueData.map(d => ({ ...d, month: d.month + ' 2023' }))]
      default:
        return revenueData
    }
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      minimumFractionDigits: 0
    }).format(value)
  }

  const formatNumber = (value: number) => {
    return new Intl.NumberFormat('pt-BR').format(value)
  }

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white dark:bg-gray-800 p-3 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg">
          <p className="font-medium text-gray-900 dark:text-white">{label}</p>
          {payload.map((entry: any, index: number) => (
            <p key={index} className="text-sm" style={{ color: entry.color }}>
              {entry.name}: {entry.name.includes('revenue') || entry.name.includes('expenses') 
                ? formatCurrency(entry.value) 
                : formatNumber(entry.value)}
            </p>
          ))}
        </div>
      )
    }
    return null
  }

  const renderChart = () => {
    const data = getData()
    
    switch (chartType) {
      case 'line':
        return (
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
            <XAxis dataKey="month" />
            <YAxis tickFormatter={(value) => formatCurrency(value)} />
            <Tooltip content={<CustomTooltip />} />
            <Legend />
            <Line 
              type="monotone" 
              dataKey="revenue" 
              stroke="#3B82F6" 
              strokeWidth={2}
              dot={{ fill: '#3B82F6', strokeWidth: 2, r: 4 }}
              activeDot={{ r: 6 }}
            />
            <Line 
              type="monotone" 
              dataKey="expenses" 
              stroke="#EF4444" 
              strokeWidth={2}
              dot={{ fill: '#EF4444', strokeWidth: 2, r: 4 }}
              activeDot={{ r: 6 }}
            />
          </LineChart>
        )
      
      case 'bar':
        return (
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
            <XAxis dataKey="month" />
            <YAxis tickFormatter={(value) => formatCurrency(value)} />
            <Tooltip content={<CustomTooltip />} />
            <Legend />
            <Bar dataKey="revenue" fill="#3B82F6" radius={[4, 4, 0, 0]} />
            <Bar dataKey="expenses" fill="#EF4444" radius={[4, 4, 0, 0]} />
          </BarChart>
        )
      
      case 'area':
        return (
          <AreaChart data={data}>
            <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
            <XAxis dataKey="month" />
            <YAxis tickFormatter={(value) => formatCurrency(value)} />
            <Tooltip content={<CustomTooltip />} />
            <Legend />
            <Area 
              type="monotone" 
              dataKey="revenue" 
              stackId="1" 
              stroke="#3B82F6" 
              fill="#3B82F6" 
              fillOpacity={0.6}
            />
            <Area 
              type="monotone" 
              dataKey="expenses" 
              stackId="2" 
              stroke="#EF4444" 
              fill="#EF4444" 
              fillOpacity={0.6}
            />
          </AreaChart>
        )
      
      case 'pie':
        return (
          <PieChart>
            <Pie
              data={leadSourcesData}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={({ name, percentage }) => `${name} ${percentage}%`}
              outerRadius={80}
              fill="#8884d8"
              dataKey="value"
            >
              {leadSourcesData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip />
            <Legend />
          </PieChart>
        )
      
      default:
        return null
    }
  }

  return (
    <div className={cn("space-y-6", className)}>
      {/* Revenue Chart */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center space-x-2">
                <DollarSign className="h-5 w-5" />
                <span>Evolução da Receita</span>
              </CardTitle>
              <CardDescription>
                Acompanhe o crescimento da receita ao longo do tempo
              </CardDescription>
            </div>
            <div className="flex items-center space-x-2">
              <Badge variant="outline" className="text-green-600 border-green-600">
                <TrendingUp className="h-3 w-3 mr-1" />
                +15.2% vs mês anterior
              </Badge>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {/* Controls */}
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <span className="text-sm font-medium">Período:</span>
                {(['6m', '1y', '2y', 'all'] as TimeRange[]).map((range) => (
                  <Button
                    key={range}
                    variant={timeRange === range ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setTimeRange(range)}
                  >
                    {range === '6m' ? '6 Meses' :
                     range === '1y' ? '1 Ano' :
                     range === '2y' ? '2 Anos' : 'Todo Período'}
                  </Button>
                ))}
              </div>
              
              <div className="flex items-center space-x-2">
                <span className="text-sm font-medium">Tipo:</span>
                <div className="flex border border-gray-300 rounded-md">
                  <Button
                    variant={chartType === 'line' ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => setChartType('line')}
                    className="rounded-r-none"
                  >
                    <Activity className="h-4 w-4" />
                  </Button>
                  <Button
                    variant={chartType === 'bar' ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => setChartType('bar')}
                    className="rounded-none"
                  >
                    <BarChart3 className="h-4 w-4" />
                  </Button>
                  <Button
                    variant={chartType === 'area' ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => setChartType('area')}
                    className="rounded-none"
                  >
                    <TrendingUp className="h-4 w-4" />
                  </Button>
                  <Button
                    variant={chartType === 'pie' ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => setChartType('pie')}
                    className="rounded-l-none"
                  >
                    <PieChartIcon className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>

            {/* Chart */}
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                {renderChart()}
              </ResponsiveContainer>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Additional Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Lead Sources */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Users className="h-5 w-5" />
              <span>Fontes de Leads</span>
            </CardTitle>
            <CardDescription>
              Distribuição por canal de aquisição
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={leadSourcesData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percentage }) => `${name} ${percentage}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {leadSourcesData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Conversion Funnel */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Home className="h-5 w-5" />
              <span>Funil de Conversão</span>
            </CardTitle>
            <CardDescription>
              Taxa de conversão por etapa
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={conversionFunnelData} layout="horizontal">
                  <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                  <XAxis type="number" />
                  <YAxis dataKey="stage" type="category" width={80} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#3B82F6" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Agent Performance */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <BarChart3 className="h-5 w-5" />
            <span>Performance dos Agentes</span>
          </CardTitle>
          <CardDescription>
            Ranking de vendas e conversão
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={agentPerformanceData} layout="horizontal">
                <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                <XAxis type="number" />
                <YAxis dataKey="name" type="category" width={100} />
                <Tooltip />
                <Legend />
                <Bar dataKey="deals" fill="#3B82F6" name="Deals" radius={[0, 4, 4, 0]} />
                <Bar dataKey="revenue" fill="#10B981" name="Receita" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

