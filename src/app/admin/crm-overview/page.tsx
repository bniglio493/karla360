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
import { 
  Database, 
  Search, 
  Users, 
  Building2,
  TrendingUp,
  TrendingDown,
  Activity,
  MessageSquare,
  Calendar,
  Target,
  CheckCircle,
  Clock,
  AlertTriangle,
  BarChart3
} from 'lucide-react'
import { useRouter } from 'next/navigation'

interface CRMStats {
  totalLeads: number
  totalContacts: number
  totalProperties: number
  totalMessages: number
  leadsThisMonth: number
  leadsLastMonth: number
  conversionRate: number
  avgResponseTime: number
  activeOrganizations: number
  topPerformingOrg: string
  leadsByStatus: {
    NEW: number
    QUALIFIED: number
    NEGOTIATION: number
    WON: number
    LOST: number
  }
  leadsBySource: {
    [key: string]: number
  }
  monthlyGrowth: {
    leads: number
    contacts: number
    properties: number
    messages: number
  }
}

interface TopOrganization {
  id: string
  name: string
  organization_type: string
  total_leads: number
  total_contacts: number
  total_properties: number
  conversion_rate: number
  last_activity: string
}

interface RecentLead {
  id: string
  full_name: string
  email?: string
  phone?: string
  source: string
  status: string
  organization_name: string
  created_at: string
  last_contacted_at?: string
  score: number
}

export default function AdminCRMOverviewPage() {
  const [stats, setStats] = useState<CRMStats | null>(null)
  const [topOrganizations, setTopOrganizations] = useState<TopOrganization[]>([])
  const [recentLeads, setRecentLeads] = useState<RecentLead[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterOrganization, setFilterOrganization] = useState('all')
  const [filterStatus, setFilterStatus] = useState('all')
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    loadCRMData()
  }, [])

  const loadCRMData = async () => {
    try {
      if (!supabase) return
      
      // Load leads, contacts, properties, and messages counts
      const [
        leadsResult,
        contactsResult,
        propertiesResult,
        messagesResult,
        organizationsResult
      ] = await Promise.all([
        supabase.from('leads').select('id, status, source, created_at, organization_id', { count: 'exact' }),
        supabase.from('contacts').select('id', { count: 'exact' }),
        supabase.from('properties').select('id', { count: 'exact' }),
        supabase.from('messages').select('id', { count: 'exact' }),
        supabase.from('organizations').select('id, name, organization_type').eq('is_active', true)
      ])

      // Mock additional stats for demo
      const mockStats: CRMStats = {
        totalLeads: leadsResult.count || 0,
        totalContacts: contactsResult.count || 0,
        totalProperties: propertiesResult.count || 0,
        totalMessages: messagesResult.count || 0,
        leadsThisMonth: Math.floor((leadsResult.count || 0) * 0.3),
        leadsLastMonth: Math.floor((leadsResult.count || 0) * 0.25),
        conversionRate: 15.5,
        avgResponseTime: 2.5,
        activeOrganizations: organizationsResult.data?.length || 0,
        topPerformingOrg: organizationsResult.data?.[0]?.name || 'N/A',
        leadsByStatus: {
          NEW: Math.floor((leadsResult.count || 0) * 0.4),
          QUALIFIED: Math.floor((leadsResult.count || 0) * 0.25),
          NEGOTIATION: Math.floor((leadsResult.count || 0) * 0.15),
          WON: Math.floor((leadsResult.count || 0) * 0.15),
          LOST: Math.floor((leadsResult.count || 0) * 0.05)
        },
        leadsBySource: {
          'WhatsApp': Math.floor((leadsResult.count || 0) * 0.4),
          'Website': Math.floor((leadsResult.count || 0) * 0.25),
          'Instagram': Math.floor((leadsResult.count || 0) * 0.15),
          'Email': Math.floor((leadsResult.count || 0) * 0.1),
          'Indicação': Math.floor((leadsResult.count || 0) * 0.1)
        },
        monthlyGrowth: {
          leads: 12.5,
          contacts: 8.3,
          properties: 15.2,
          messages: 22.1
        }
      }

      setStats(mockStats)

      // Load top organizations with mock data
      const mockTopOrgs: TopOrganization[] = (organizationsResult.data || []).slice(0, 5).map((org, index) => ({
        id: org.id,
        name: org.name,
        organization_type: org.organization_type || 'CORRETOR_ORG',
        total_leads: Math.floor(Math.random() * 100) + 20,
        total_contacts: Math.floor(Math.random() * 200) + 50,
        total_properties: Math.floor(Math.random() * 50) + 10,
        conversion_rate: Math.random() * 20 + 5,
        last_activity: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString()
      }))

      setTopOrganizations(mockTopOrgs)

      // Load recent leads
      const { data: leadsData } = await supabase
        .from('leads')
        .select(`
          id,
          full_name,
          email,
          phone_whatsapp,
          source,
          status,
          score,
          created_at,
          organizations (
            name
          )
        `)
        .order('created_at', { ascending: false })
        .limit(10)

      const mockRecentLeads: RecentLead[] = (leadsData || []).map(lead => ({
        id: lead.id,
        full_name: lead.full_name || 'Lead sem nome',
        email: lead.email || undefined,
        phone: lead.phone_whatsapp || undefined,
        source: lead.source,
        status: lead.status || 'NEW',
        organization_name: lead.organizations?.name || 'N/A',
        created_at: lead.created_at || new Date().toISOString(),
        last_contacted_at: undefined, // Campo removido da query
        score: lead.score || 0
      }))

      setRecentLeads(mockRecentLeads)

    } catch (error) {
      console.error('Error loading CRM data:', error)
    } finally {
      setLoading(false)
    }
  }

  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case 'NEW':
        return 'bg-blue-100 text-blue-800'
      case 'QUALIFIED':
        return 'bg-yellow-100 text-yellow-800'
      case 'NEGOTIATION':
        return 'bg-orange-100 text-orange-800'
      case 'WON':
        return 'bg-green-100 text-green-800'
      case 'LOST':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getGrowthIcon = (growth: number) => {
    return growth > 0 ? (
      <TrendingUp className="h-4 w-4 text-green-600" />
    ) : (
      <TrendingDown className="h-4 w-4 text-red-600" />
    )
  }

  const getGrowthColor = (growth: number) => {
    return growth > 0 ? 'text-green-600' : 'text-red-600'
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="h-8 bg-gray-200 rounded w-64 animate-pulse"></div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[...Array(8)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader className="pb-2">
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
              </CardHeader>
              <CardContent>
                <div className="h-8 bg-gray-200 rounded w-1/2"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">CRM Overview</h1>
          <p className="text-gray-600 mt-2">Visão geral do sistema de CRM</p>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total de Leads</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.totalLeads.toLocaleString()}</div>
            <div className="flex items-center text-xs text-muted-foreground">
              {getGrowthIcon(stats?.monthlyGrowth.leads || 0)}
              <span className={`ml-1 ${getGrowthColor(stats?.monthlyGrowth.leads || 0)}`}>
                +{stats?.monthlyGrowth.leads}% este mês
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Contatos</CardTitle>
            <Database className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.totalContacts.toLocaleString()}</div>
            <div className="flex items-center text-xs text-muted-foreground">
              {getGrowthIcon(stats?.monthlyGrowth.contacts || 0)}
              <span className={`ml-1 ${getGrowthColor(stats?.monthlyGrowth.contacts || 0)}`}>
                +{stats?.monthlyGrowth.contacts}% este mês
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Propriedades</CardTitle>
            <Building2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.totalProperties.toLocaleString()}</div>
            <div className="flex items-center text-xs text-muted-foreground">
              {getGrowthIcon(stats?.monthlyGrowth.properties || 0)}
              <span className={`ml-1 ${getGrowthColor(stats?.monthlyGrowth.properties || 0)}`}>
                +{stats?.monthlyGrowth.properties}% este mês
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Mensagens</CardTitle>
            <MessageSquare className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.totalMessages.toLocaleString()}</div>
            <div className="flex items-center text-xs text-muted-foreground">
              {getGrowthIcon(stats?.monthlyGrowth.messages || 0)}
              <span className={`ml-1 ${getGrowthColor(stats?.monthlyGrowth.messages || 0)}`}>
                +{stats?.monthlyGrowth.messages}% este mês
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Performance Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Target className="h-5 w-5 mr-2" />
              Taxa de Conversão
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-600">{stats?.conversionRate}%</div>
            <p className="text-sm text-gray-500 mt-2">
              {stats?.leadsThisMonth} leads este mês vs {stats?.leadsLastMonth} mês passado
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Activity className="h-5 w-5 mr-2" />
              Tempo Médio de Resposta
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-blue-600">{stats?.avgResponseTime}h</div>
            <p className="text-sm text-gray-500 mt-2">
              Tempo médio para responder leads
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Building2 className="h-5 w-5 mr-2" />
              Organizações Ativas
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-purple-600">{stats?.activeOrganizations}</div>
            <p className="text-sm text-gray-500 mt-2">
              Melhor performance: {stats?.topPerformingOrg}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Leads by Status and Source */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Leads por Status</CardTitle>
            <CardDescription>Distribuição dos leads por estágio do funil</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {stats?.leadsByStatus && Object.entries(stats.leadsByStatus).map(([status, count]) => (
                <div key={status} className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Badge className={getStatusBadgeColor(status)}>
                      {status}
                    </Badge>
                  </div>
                  <div className="text-right">
                    <div className="font-medium">{count}</div>
                    <div className="text-sm text-gray-500">
                      {stats.totalLeads > 0 ? Math.round((count / stats.totalLeads) * 100) : 0}%
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Leads por Origem</CardTitle>
            <CardDescription>Principais fontes de leads</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {stats?.leadsBySource && Object.entries(stats.leadsBySource).map(([source, count]) => (
                <div key={source} className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <span className="text-sm font-medium">{source}</span>
                  </div>
                  <div className="text-right">
                    <div className="font-medium">{count}</div>
                    <div className="text-sm text-gray-500">
                      {stats.totalLeads > 0 ? Math.round((count / stats.totalLeads) * 100) : 0}%
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Top Organizations */}
      <Card>
        <CardHeader>
          <CardTitle>Top Organizações</CardTitle>
          <CardDescription>Organizações com melhor performance no CRM</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Organização</TableHead>
                <TableHead>Leads</TableHead>
                <TableHead>Contatos</TableHead>
                <TableHead>Propriedades</TableHead>
                <TableHead>Conversão</TableHead>
                <TableHead>Última Atividade</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {topOrganizations.map((org) => (
                <TableRow key={org.id}>
                  <TableCell>
                    <div>
                      <div className="font-medium">{org.name}</div>
                      <Badge variant="outline" className="text-xs">
                        {org.organization_type}
                      </Badge>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="font-medium">{org.total_leads}</div>
                  </TableCell>
                  <TableCell>
                    <div className="font-medium">{org.total_contacts}</div>
                  </TableCell>
                  <TableCell>
                    <div className="font-medium">{org.total_properties}</div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center">
                      <Target className="h-4 w-4 mr-1 text-green-600" />
                      <span className="font-medium text-green-600">{org.conversion_rate.toFixed(1)}%</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center text-sm text-gray-500">
                      <Calendar className="h-4 w-4 mr-1" />
                      {new Date(org.last_activity).toLocaleDateString('pt-BR')}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Recent Leads */}
      <Card>
        <CardHeader>
          <CardTitle>Leads Recentes</CardTitle>
          <CardDescription>Últimos leads cadastrados no sistema</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Lead</TableHead>
                <TableHead>Contato</TableHead>
                <TableHead>Origem</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Organização</TableHead>
                <TableHead>Score</TableHead>
                <TableHead>Criado em</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {recentLeads.map((lead) => (
                <TableRow key={lead.id}>
                  <TableCell>
                    <div>
                      <div className="font-medium">{lead.full_name}</div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="space-y-1">
                      {lead.email && (
                        <div className="text-sm text-gray-500">{lead.email}</div>
                      )}
                      {lead.phone && (
                        <div className="text-sm text-gray-500">{lead.phone}</div>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{lead.source}</Badge>
                  </TableCell>
                  <TableCell>
                    <Badge className={getStatusBadgeColor(lead.status)}>
                      {lead.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm">{lead.organization_name}</div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center">
                      <BarChart3 className="h-4 w-4 mr-1 text-gray-400" />
                      <span className="font-medium">{lead.score}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center text-sm text-gray-500">
                      <Calendar className="h-4 w-4 mr-1" />
                      {new Date(lead.created_at).toLocaleDateString('pt-BR')}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
