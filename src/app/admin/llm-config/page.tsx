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
  Cpu, 
  Search, 
  Plus, 
  Edit, 
  Trash2, 
  Settings,
  DollarSign,
  Zap,
  Activity,
  AlertCircle,
  CheckCircle,
  Clock,
  Database,
  XCircle
} from 'lucide-react'

interface LLMProvider {
  id: string
  name: string
  api_key: string
  base_url: string
  models: string[]
  cost_per_token: number
  max_tokens: number
  is_active: boolean
  usage_count: number
  total_cost: number
  last_used: string
  created_at: string
}

interface CreditConfig {
  organization_id: string
  organization_name: string
  credits_purchased: number
  credits_used: number
  credits_remaining: number
  last_purchase_at?: string | null
  last_usage_at?: string | null
  last_transaction_at?: string | null
  total_transactions: number
}

interface CreditSummary {
  totalPurchased: number
  totalUsed: number
  totalRemaining: number
}

export default function AdminLLMConfigPage() {
  const [providers, setProviders] = useState<LLMProvider[]>([])
  const [credits, setCredits] = useState<CreditConfig[]>([])
  const [creditSummary, setCreditSummary] = useState<CreditSummary>({
    totalPurchased: 0,
    totalUsed: 0,
    totalRemaining: 0
  })
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [isCreditModalOpen, setIsCreditModalOpen] = useState(false)
  const [selectedProvider, setSelectedProvider] = useState<LLMProvider | null>(null)
  const [isCreating, setIsCreating] = useState(false)
  const [isUpdating, setIsUpdating] = useState(false)
  
  const [newProvider, setNewProvider] = useState({
    name: '',
    api_key: '',
    base_url: '',
    models: '',
    cost_per_token: 0,
    max_tokens: 4000
  })
  
  const [formData, setFormData] = useState({
    name: '',
    api_key: '',
    base_url: '',
    models: '',
    cost_per_token: 0,
    max_tokens: 4000
  })

  const [creditForm, setCreditForm] = useState({
    organization_id: '',
    amount: 0,
    description: ''
  })
  const [isAddingCredits, setIsAddingCredits] = useState(false)

  const supabase = createClient()

  useEffect(() => {
    loadProviders()
    loadCredits()
  }, [])

  const loadProviders = async () => {
    try {
      setLoading(true)
      
      // Check for admin session in localStorage first
      const adminSession = localStorage.getItem('admin_session')
      let organizationId: string | null = null

      if (adminSession) {
        // Admin user - buscar organização via API (contorna RLS)
        console.log('✅ Admin session detected')
        
        try {
          const response = await fetch('/api/admin/default-organization')
          if (response.ok) {
            const { organizationId: orgId } = await response.json()
            organizationId = orgId
            console.log('Using default organization:', organizationId)
          } else {
            console.error('Failed to get default organization from API')
          }
        } catch (apiError) {
          console.error('Error fetching default org via API:', apiError)
        }
      } else {
        // Regular user - try Supabase auth
        const { data: { user }, error: authError } = await supabase.auth.getUser()
        if (authError || !user) {
          console.error('No user found:', authError?.message)
          return
        }

        // Try to get user's organization from the users table
        const { data: userData } = await supabase
          .from('users')
          .select('primary_organization_id')
          .eq('id', user.id)
          .maybeSingle()

        organizationId = userData?.primary_organization_id

        if (!organizationId) {
          console.warn('User not found in users table or no organization. Trying to get default organization...')
          
          // Get the first available organization as fallback
          const { data: defaultOrg } = await supabase
            .from('organizations')
            .select('id')
            .limit(1)
            .maybeSingle()

          if (defaultOrg) {
            organizationId = defaultOrg.id
            console.log('Using default organization:', organizationId)
          }
        }
      }

      if (!organizationId) {
        console.error('No organization found')
        return
      }

      // Load LLM providers via API (contorna RLS para admin)
      try {
        const response = await fetch(`/api/admin/llm-providers?organization_id=${organizationId}`)
        
        if (!response.ok) {
          console.error('Error loading providers from API:', response.status)
          return
        }

        const { success, data: providersData } = await response.json()
        
        if (!success || !providersData) {
          console.error('Invalid response from API')
          return
        }

        // Map database fields to component interface
        const mappedProviders: LLMProvider[] = (providersData || []).map(p => ({
          id: p.id,
          name: p.name,
          api_key: maskApiKey(p.api_key), // Mask for display
          base_url: p.base_url,
          models: p.models || [],
          cost_per_token: parseFloat(p.cost_per_1k_tokens || 0) / 1000,
          max_tokens: p.max_tokens || 4000,
          is_active: p.is_active || false,
          usage_count: p.usage_count || 0,
          total_cost: parseFloat(p.total_cost_usd || 0),
          last_used: p.last_used_at || '',
          created_at: p.created_at
        }))
        
        setProviders(mappedProviders)
      } catch (apiError) {
        console.error('Error fetching providers via API:', apiError)
      }
    } catch (error) {
      console.error('Error loading providers:', error)
    } finally {
      setLoading(false)
    }
  }

  // Helper to mask API key for display
  const maskApiKey = (key: string): string => {
    if (!key || key.length < 10) return '***'
    return `${key.substring(0, 7)}...***`
  }

  const loadCredits = async () => {
    try {
      const response = await fetch('/api/admin/ai-credits')
      if (!response.ok) {
        console.error('Failed to load AI credits:', response.status)
        return
      }

      const payload = await response.json()

      if (!payload?.success || !payload?.data?.credits) {
        console.error('Invalid AI credits payload')
        return
      }

      setCredits(payload.data.credits || [])
      setCreditSummary(payload.data.summary || {
        totalPurchased: 0,
        totalUsed: 0,
        totalRemaining: 0
      })
    } catch (error) {
      console.error('Error loading credits:', error)
      setCredits([])
      setCreditSummary({
        totalPurchased: 0,
        totalUsed: 0,
        totalRemaining: 0
      })
    }
  }

  const handleCreateProvider = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsCreating(true)

    try {
      // Check for admin session in localStorage first
      const adminSession = localStorage.getItem('admin_session')
      let userId: string | null = null
      let organizationId: string | null = null

      if (adminSession) {
        // Admin user - buscar organização via API
        console.log('✅ Creating provider as admin')
        try {
          const response = await fetch('/api/admin/default-organization')
          if (!response.ok) {
            throw new Error('Failed to get default organization from API')
          }
          const { organizationId: orgId } = await response.json()
          if (!orgId) {
            throw new Error('Nenhuma organização disponível. Entre em contato com o suporte.')
          }
          organizationId = orgId
        } catch (apiError: any) {
          console.error('Error fetching default org via API:', apiError)
          throw new Error('Erro ao buscar organização padrão: ' + apiError.message)
        }
      } else {
        // Regular user - try Supabase auth
        const { data: { user }, error: userError } = await supabase.auth.getUser()
        if (userError || !user) {
          throw new Error('Usuário não autenticado. Faça login novamente.')
        }

        userId = user.id

        // Try to get user's organization
        const { data: userData } = await supabase
          .from('users')
          .select('primary_organization_id')
          .eq('id', user.id)
          .maybeSingle()

        organizationId = userData?.primary_organization_id || ''

        // If no organization found, use default
        if (!organizationId) {
          const { data: defaultOrg } = await supabase
            .from('organizations')
            .select('id')
            .limit(1)
            .maybeSingle()

          if (!defaultOrg) {
            throw new Error('Nenhuma organização disponível. Entre em contato com o suporte.')
          }

          organizationId = defaultOrg.id
        }
      }

      if (!organizationId) {
        throw new Error('Nenhuma organização disponível. Entre em contato com o suporte.')
      }

      const models = newProvider.models.split(',').map(m => m.trim()).filter(m => m)
      
      // Detect provider type from base URL
      let providerType = 'custom'
      if (newProvider.base_url.includes('openai.com')) providerType = 'openai'
      else if (newProvider.base_url.includes('anthropic.com')) providerType = 'anthropic'
      else if (newProvider.base_url.includes('googleapis.com')) providerType = 'google'

      // Criar via API (contorna RLS para admin)
      const payload = {
        organization_id: organizationId,
        name: newProvider.name,
        provider_type: providerType,
        api_key: newProvider.api_key,
        base_url: newProvider.base_url,
        models: models,
        cost_per_1k_tokens: newProvider.cost_per_token * 1000,
        max_tokens: newProvider.max_tokens,
        is_active: true,
        ...(userId ? { created_by: userId, updated_by: userId } : {})
      }

      const createResponse = await fetch('/api/admin/llm-providers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })

      if (!createResponse.ok) {
        const errorData = await createResponse.json()
        throw new Error(errorData.error || 'Erro ao criar provedor')
      }

      const { data } = await createResponse.json()

      // Reset form and reload
      setNewProvider({
        name: '',
        api_key: '',
        base_url: '',
        models: '',
        cost_per_token: 0,
        max_tokens: 4000
      })
      setIsCreateModalOpen(false)
      await loadProviders() // Reload list
      
      console.log('✅ Provider created successfully')
    } catch (error: any) {
      console.error('Error creating provider:', error)
      alert(`Erro ao criar provedor: ${error.message}`)
    } finally {
      setIsCreating(false)
    }
  }

  const handleEditProvider = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedProvider) return

    setIsUpdating(true)
    try {
      const models = formData.models.split(',').map(m => m.trim()).filter(m => m)
      
      const updatedProv: LLMProvider = {
        ...selectedProvider,
        name: formData.name,
        api_key: formData.api_key,
        base_url: formData.base_url,
        models,
        cost_per_token: formData.cost_per_token,
        max_tokens: formData.max_tokens
      }

      setProviders(prev => prev.map(prov => prov.id === selectedProvider.id ? updatedProv : prov))
      setIsEditModalOpen(false)
      setSelectedProvider(null)
    } catch (error) {
      console.error('Error updating provider:', error)
    } finally {
      setIsUpdating(false)
    }
  }

  const handleToggleProviderStatus = async (provId: string, currentStatus: boolean) => {
    try {
      setProviders(prev => prev.map(prov => 
        prov.id === provId ? { ...prov, is_active: !currentStatus } : prov
      ))
    } catch (error) {
      console.error('Error toggling provider status:', error)
    }
  }

  const handleAddCredits = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!creditForm.organization_id || creditForm.amount <= 0) {
      alert('Selecione uma organização e informe um valor maior que zero.')
      return
    }

    setIsAddingCredits(true)
    try {
      const response = await fetch('/api/admin/ai-credits', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          organization_id: creditForm.organization_id,
          amount: creditForm.amount,
          credit_type: 'purchase',
          description: creditForm.description?.trim() || undefined
        })
      })

      const result = await response.json().catch(() => ({}))

      if (!response.ok || !result?.success) {
        const errorMessage = result?.error || 'Erro ao registrar créditos.'
        throw new Error(errorMessage)
      }

      setCreditForm({ organization_id: '', amount: 0, description: '' })
      setIsCreditModalOpen(false)
      await loadCredits()
    } catch (error) {
      console.error('Error adding credits:', error)
      alert(error instanceof Error ? error.message : 'Erro ao adicionar créditos.')
    } finally {
      setIsAddingCredits(false)
    }
  }

  const openEditModal = (provider: LLMProvider) => {
    setSelectedProvider(provider)
    setFormData({
      name: provider.name,
      api_key: provider.api_key,
      base_url: provider.base_url,
      models: provider.models.join(', '),
      cost_per_token: provider.cost_per_token,
      max_tokens: provider.max_tokens
    })
    setIsEditModalOpen(true)
  }

  const filteredProviders = providers.filter(prov =>
    prov.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    prov.base_url.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const getStatusIcon = (isActive: boolean) => {
    return isActive ? (
      <CheckCircle className="h-4 w-4 text-green-600" />
    ) : (
      <XCircle className="h-4 w-4 text-red-600" />
    )
  }

  const formatCost = (cost: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'USD'
    }).format(cost)
  }

  const formatDate = (dateString: string) => {
    if (!dateString) return 'Nunca usado'
    return new Date(dateString).toLocaleDateString('pt-BR')
  }

  const formatDateTime = (dateString?: string | null) => {
    if (!dateString) return 'Sem registros'
    const date = new Date(dateString)
    return `${date.toLocaleDateString('pt-BR')} ${date.toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit'
    })}`
  }

  const totalUsage = providers.reduce((acc, prov) => acc + prov.usage_count, 0)
  const totalCost = providers.reduce((acc, prov) => acc + prov.total_cost, 0)
  const activeProviders = providers.filter(prov => prov.is_active).length

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Configuração LLM</h1>
          <p className="text-gray-600">Controle centralizado de provedores de IA e créditos para todas as organizações</p>
        </div>
        <div className="flex space-x-2">
          <Button variant="outline" onClick={() => setIsCreditModalOpen(true)}>
            <Zap className="h-4 w-4 mr-2" />
            Adicionar Créditos
          </Button>
          <Button onClick={() => setIsCreateModalOpen(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Novo Provedor
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Provedores Ativos</CardTitle>
            <Cpu className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeProviders}</div>
            <p className="text-xs text-muted-foreground">
              de {providers.length} total
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total de Uso</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalUsage.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              tokens processados
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Custo Total</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCost(totalCost)}</div>
            <p className="text-xs text-muted-foreground">
              este mês
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Saldo de Créditos</CardTitle>
            <Zap className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCost(creditSummary.totalRemaining)}
            </div>
            <p className="text-xs text-muted-foreground">
              saldo disponível (USD)
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Providers Table */}
      <Card>
        <CardHeader>
          <CardTitle>Provedores de IA</CardTitle>
          <CardDescription>
            Configure e monitore provedores de linguagem natural para todas as organizações
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center space-x-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                placeholder="Buscar provedores..."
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
                  <TableHead>Provedor</TableHead>
                  <TableHead>Modelos</TableHead>
                  <TableHead>Custo/Token</TableHead>
                  <TableHead>Uso</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8">
                      Carregando provedores...
                    </TableCell>
                  </TableRow>
                ) : filteredProviders.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8">
                      Nenhum provedor encontrado
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredProviders.map((provider) => (
                    <TableRow key={provider.id}>
                      <TableCell>
                        <div className="space-y-1">
                          <div className="font-medium">{provider.name}</div>
                          <div className="text-sm text-gray-500">{provider.base_url}</div>
                          <div className="text-xs text-gray-400">API: {provider.api_key}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {provider.models.slice(0, 2).map((model, index) => (
                            <Badge key={index} variant="outline" className="text-xs">
                              {model}
                            </Badge>
                          ))}
                          {provider.models.length > 2 && (
                            <Badge variant="outline" className="text-xs">
                              +{provider.models.length - 2}
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <div className="font-medium">
                            {formatCost(provider.cost_per_token)}
                          </div>
                          <div className="text-sm text-gray-500">
                            Max: {provider.max_tokens.toLocaleString()} tokens
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <div className="font-medium">
                            {provider.usage_count.toLocaleString()}
                          </div>
                          <div className="text-sm text-gray-500">
                            Custo: {formatCost(provider.total_cost)}
                          </div>
                          <div className="text-xs text-gray-400">
                            Último uso: {formatDate(provider.last_used)}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center">
                          {getStatusIcon(provider.is_active)}
                          <span className="ml-2 text-sm">
                            {provider.is_active ? 'Ativo' : 'Inativo'}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end space-x-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => openEditModal(provider)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleToggleProviderStatus(provider.id, provider.is_active)}
                          >
                            {provider.is_active ? (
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

      {/* Credits Table */}
      <Card>
        <CardHeader>
          <CardTitle>Controle de Créditos</CardTitle>
          <CardDescription>
            Controle centralizado de créditos para todas as organizações - apenas administradores podem gerenciar
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Organização</TableHead>
                  <TableHead>Créditos Comprados</TableHead>
                  <TableHead>Créditos Utilizados</TableHead>
                  <TableHead>Saldo Atual</TableHead>
                  <TableHead>Última Movimentação</TableHead>
                  <TableHead>Transações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {credits.map((credit) => (
                  <TableRow key={credit.organization_id}>
                    <TableCell>
                      <div className="font-medium">{credit.organization_name}</div>
                      <div className="text-xs text-gray-500">{credit.organization_id}</div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center">
                        <Zap className="h-4 w-4 mr-1 text-yellow-500" />
                        <span className="font-medium">{formatCost(credit.credits_purchased)}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-gray-600">{formatCost(credit.credits_used)}</div>
                    </TableCell>
                    <TableCell>
                      <div className="text-gray-600">{formatCost(credit.credits_remaining)}</div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm text-gray-500">
                        {formatDateTime(credit.last_transaction_at)}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm text-gray-600">{credit.total_transactions}</div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Create Provider Modal */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-lg mx-4 max-h-[90vh] overflow-y-auto">
            <div className="mb-4">
              <h3 className="text-lg font-semibold">Adicionar Provedor LLM</h3>
              <p className="text-sm text-gray-600">
                Configure um novo provedor de linguagem natural.
              </p>
            </div>
            <form onSubmit={handleCreateProvider} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Nome do Provedor</Label>
                <Input
                  id="name"
                  value={newProvider.name}
                  onChange={(e) => setNewProvider({...newProvider, name: e.target.value})}
                  placeholder="Ex: OpenAI GPT-4"
                  required
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="api_key">API Key</Label>
                <Input
                  id="api_key"
                  type="password"
                  value={newProvider.api_key}
                  onChange={(e) => setNewProvider({...newProvider, api_key: e.target.value})}
                  placeholder="sk-..."
                  required
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="base_url">URL Base</Label>
                <Input
                  id="base_url"
                  value={newProvider.base_url}
                  onChange={(e) => setNewProvider({...newProvider, base_url: e.target.value})}
                  placeholder="https://api.openai.com/v1"
                  required
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="models">Modelos (separados por vírgula)</Label>
                <Input
                  id="models"
                  value={newProvider.models}
                  onChange={(e) => setNewProvider({...newProvider, models: e.target.value})}
                  placeholder="gpt-4, gpt-3.5-turbo"
                  required
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="cost_per_token">Custo por Token</Label>
                  <Input
                    id="cost_per_token"
                    type="number"
                    step="0.000001"
                    value={newProvider.cost_per_token || ''}
                    onChange={(e) => setNewProvider({...newProvider, cost_per_token: parseFloat(e.target.value) || 0})}
                    placeholder="0.01"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="max_tokens">Max Tokens</Label>
                  <Input
                    id="max_tokens"
                    type="number"
                    value={newProvider.max_tokens || ''}
                    onChange={(e) => setNewProvider({...newProvider, max_tokens: parseInt(e.target.value) || 0})}
                    placeholder="4000"
                    required
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-2 pt-4">
                <Button type="button" variant="outline" onClick={() => setIsCreateModalOpen(false)}>
                  Cancelar
                </Button>
                <Button type="submit" disabled={isCreating}>
                  {isCreating ? 'Criando...' : 'Criar Provedor'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Provider Modal */}
      {isEditModalOpen && selectedProvider && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-lg mx-4 max-h-[90vh] overflow-y-auto">
            <div className="mb-4">
              <h3 className="text-lg font-semibold">Editar Provedor</h3>
              <p className="text-sm text-gray-600">
                Edite as configurações do provedor.
              </p>
            </div>
            <form onSubmit={handleEditProvider} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="edit_name">Nome do Provedor</Label>
                <Input
                  id="edit_name"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  placeholder="Ex: OpenAI GPT-4"
                  required
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="edit_api_key">API Key</Label>
                <Input
                  id="edit_api_key"
                  type="password"
                  value={formData.api_key}
                  onChange={(e) => setFormData({...formData, api_key: e.target.value})}
                  placeholder="sk-..."
                  required
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="edit_base_url">URL Base</Label>
                <Input
                  id="edit_base_url"
                  value={formData.base_url}
                  onChange={(e) => setFormData({...formData, base_url: e.target.value})}
                  placeholder="https://api.openai.com/v1"
                  required
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="edit_models">Modelos (separados por vírgula)</Label>
                <Input
                  id="edit_models"
                  value={formData.models}
                  onChange={(e) => setFormData({...formData, models: e.target.value})}
                  placeholder="gpt-4, gpt-3.5-turbo"
                  required
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit_cost_per_token">Custo por Token</Label>
                  <Input
                    id="edit_cost_per_token"
                    type="number"
                    step="0.000001"
                    value={formData.cost_per_token || ''}
                    onChange={(e) => setFormData({...formData, cost_per_token: parseFloat(e.target.value) || 0})}
                    placeholder="0.01"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit_max_tokens">Max Tokens</Label>
                  <Input
                    id="edit_max_tokens"
                    type="number"
                    value={formData.max_tokens || ''}
                    onChange={(e) => setFormData({...formData, max_tokens: parseInt(e.target.value) || 0})}
                    placeholder="4000"
                    required
                  />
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

      {/* Add Credits Modal */}
      {isCreditModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
            <div className="mb-4">
              <h3 className="text-lg font-semibold">Adicionar Créditos</h3>
              <p className="text-sm text-gray-600">
                Adicione créditos para uma organização específica. Apenas administradores podem gerenciar créditos.
              </p>
            </div>
            <form onSubmit={handleAddCredits} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="user_id">Organização</Label>
                <Select
                  value={creditForm.organization_id}
                  onValueChange={(value) => setCreditForm({ ...creditForm, organization_id: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione uma organização" />
                  </SelectTrigger>
                  <SelectContent>
                    {credits.map((credit) => (
                      <SelectItem key={credit.organization_id} value={credit.organization_id}>
                        {credit.organization_name} ({formatCost(credit.credits_remaining)} disponíveis)
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="credits">Valor (USD)</Label>
                <Input
                  id="credits"
                  type="number"
                  step="0.01"
                  value={creditForm.amount || ''}
                  onChange={(e) => setCreditForm({
                    ...creditForm,
                    amount: parseFloat(e.target.value) || 0
                  })}
                  placeholder="100.00"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="credit_description">Descrição (opcional)</Label>
                <Input
                  id="credit_description"
                  value={creditForm.description}
                  onChange={(e) => setCreditForm({ ...creditForm, description: e.target.value })}
                  placeholder="Ex: Crédito adicional para campanha"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-4">
                <Button type="button" variant="outline" onClick={() => setIsCreditModalOpen(false)}>
                  Cancelar
                </Button>
                <Button type="submit" disabled={isAddingCredits}>
                  {isAddingCredits ? 'Adicionando...' : 'Adicionar Créditos'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}