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
  CreditCard, 
  Search, 
  Plus, 
  Edit, 
  Trash2, 
  Users,
  DollarSign,
  Calendar,
  CheckCircle,
  XCircle,
  AlertCircle
} from 'lucide-react'

interface Subscription {
  id: string
  name: string
  description: string
  price: number
  currency: string
  billing_cycle: string
  is_active: boolean
  features: string[]
  limits: {
    users: number
    properties: number
    leads: number
  }
  created_at: string
  stripe_price_id?: string
}

export default function AdminSubscriptionsPage() {
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [selectedSubscription, setSelectedSubscription] = useState<Subscription | null>(null)
  const [isCreating, setIsCreating] = useState(false)
  const [isUpdating, setIsUpdating] = useState(false)
  
  const [newSubscription, setNewSubscription] = useState({
    name: '',
    description: '',
    price: 0,
    currency: 'BRL',
    billing_cycle: 'monthly',
    features: '',
    user_limit: 1,
    property_limit: 10,
    lead_limit: 100
  })
  
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: 0,
    currency: 'BRL',
    billing_cycle: 'monthly',
    features: '',
    user_limit: 1,
    property_limit: 10,
    lead_limit: 100
  })

  const supabase = createClient()

  useEffect(() => {
    loadSubscriptions()
  }, [])

  const loadSubscriptions = async () => {
    try {
      setLoading(true)
      // Mock data for demonstration
      const mockSubscriptions: Subscription[] = [
        {
          id: '1',
          name: 'Starter',
          description: 'Plano básico para corretores individuais',
          price: 29.90,
          currency: 'BRL',
          billing_cycle: 'monthly',
          is_active: true,
          features: ['CRM Básico', 'Até 10 propriedades', 'Suporte por email'],
          limits: { users: 1, properties: 10, leads: 100 },
          created_at: new Date().toISOString(),
          stripe_price_id: 'price_starter'
        },
        {
          id: '2',
          name: 'Professional',
          description: 'Plano completo para imobiliárias',
          price: 99.90,
          currency: 'BRL',
          billing_cycle: 'monthly',
          is_active: true,
          features: ['CRM Completo', 'Propriedades ilimitadas', 'IA Coach', 'Suporte prioritário'],
          limits: { users: 5, properties: -1, leads: 1000 },
          created_at: new Date().toISOString(),
          stripe_price_id: 'price_professional'
        },
        {
          id: '3',
          name: 'Enterprise',
          description: 'Plano empresarial com recursos avançados',
          price: 299.90,
          currency: 'BRL',
          billing_cycle: 'monthly',
          is_active: true,
          features: ['Todos os recursos', 'Usuários ilimitados', 'API personalizada', 'Suporte 24/7'],
          limits: { users: -1, properties: -1, leads: -1 },
          created_at: new Date().toISOString(),
          stripe_price_id: 'price_enterprise'
        }
      ]
      
      setSubscriptions(mockSubscriptions)
    } catch (error) {
      console.error('Error loading subscriptions:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCreateSubscription = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsCreating(true)

    try {
      const features = newSubscription.features.split(',').map(f => f.trim()).filter(f => f)
      
      const newSub: Subscription = {
        id: Date.now().toString(),
        name: newSubscription.name,
        description: newSubscription.description,
        price: newSubscription.price,
        currency: newSubscription.currency,
        billing_cycle: newSubscription.billing_cycle,
        is_active: true,
        features,
        limits: {
          users: newSubscription.user_limit,
          properties: newSubscription.property_limit,
          leads: newSubscription.lead_limit
        },
        created_at: new Date().toISOString()
      }

      setSubscriptions(prev => [newSub, ...prev])
      setNewSubscription({
        name: '',
        description: '',
        price: 0,
        currency: 'BRL',
        billing_cycle: 'monthly',
        features: '',
        user_limit: 1,
        property_limit: 10,
        lead_limit: 100
      })
      setIsCreateModalOpen(false)
    } catch (error) {
      console.error('Error creating subscription:', error)
    } finally {
      setIsCreating(false)
    }
  }

  const handleEditSubscription = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedSubscription) return

    setIsUpdating(true)
    try {
      const features = formData.features.split(',').map(f => f.trim()).filter(f => f)
      
      const updatedSub: Subscription = {
        ...selectedSubscription,
        name: formData.name,
        description: formData.description,
        price: formData.price,
        currency: formData.currency,
        billing_cycle: formData.billing_cycle,
        features,
        limits: {
          users: formData.user_limit,
          properties: formData.property_limit,
          leads: formData.lead_limit
        }
      }

      setSubscriptions(prev => prev.map(sub => sub.id === selectedSubscription.id ? updatedSub : sub))
      setIsEditModalOpen(false)
      setSelectedSubscription(null)
    } catch (error) {
      console.error('Error updating subscription:', error)
    } finally {
      setIsUpdating(false)
    }
  }

  const handleToggleSubscriptionStatus = async (subId: string, currentStatus: boolean) => {
    try {
      setSubscriptions(prev => prev.map(sub => 
        sub.id === subId ? { ...sub, is_active: !currentStatus } : sub
      ))
    } catch (error) {
      console.error('Error toggling subscription status:', error)
    }
  }

  const openEditModal = (subscription: Subscription) => {
    setSelectedSubscription(subscription)
    setFormData({
      name: subscription.name,
      description: subscription.description,
      price: subscription.price,
      currency: subscription.currency,
      billing_cycle: subscription.billing_cycle,
      features: subscription.features.join(', '),
      user_limit: subscription.limits.users,
      property_limit: subscription.limits.properties,
      lead_limit: subscription.limits.leads
    })
    setIsEditModalOpen(true)
  }

  const filteredSubscriptions = subscriptions.filter(sub =>
    sub.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    sub.description.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const getStatusIcon = (isActive: boolean) => {
    return isActive ? (
      <CheckCircle className="h-4 w-4 text-green-600" />
    ) : (
      <XCircle className="h-4 w-4 text-red-600" />
    )
  }

  const formatPrice = (price: number, currency: string) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: currency
    }).format(price)
  }

  const formatLimit = (limit: number) => {
    return limit === -1 ? 'Ilimitado' : limit.toString()
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Gerenciar Planos</h1>
          <p className="text-gray-600">Gerencie planos de assinatura e preços</p>
        </div>
        <Button onClick={() => setIsCreateModalOpen(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Novo Plano
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total de Planos</CardTitle>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{subscriptions.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Planos Ativos</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {subscriptions.filter(s => s.is_active).length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Preço Médio</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatPrice(
                subscriptions.reduce((acc, sub) => acc + sub.price, 0) / subscriptions.length || 0,
                'BRL'
              )}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Receita Mensal</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatPrice(
                subscriptions.reduce((acc, sub) => acc + sub.price, 0),
                'BRL'
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Lista de Planos</CardTitle>
          <CardDescription>
            Visualize e gerencie todos os planos de assinatura
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center space-x-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                placeholder="Buscar planos..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          {/* Subscriptions Table */}
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Plano</TableHead>
                  <TableHead>Preço</TableHead>
                  <TableHead>Limites</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Data de Criação</TableHead>
                  <TableHead className="text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8">
                      Carregando planos...
                    </TableCell>
                  </TableRow>
                ) : filteredSubscriptions.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8">
                      Nenhum plano encontrado
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredSubscriptions.map((sub) => (
                    <TableRow key={sub.id}>
                      <TableCell>
                        <div className="space-y-1">
                          <div className="font-medium">{sub.name}</div>
                          <div className="text-sm text-gray-500">{sub.description}</div>
                          <div className="flex flex-wrap gap-1">
                            {sub.features.slice(0, 3).map((feature, index) => (
                              <Badge key={index} variant="outline" className="text-xs">
                                {feature}
                              </Badge>
                            ))}
                            {sub.features.length > 3 && (
                              <Badge variant="outline" className="text-xs">
                                +{sub.features.length - 3} mais
                              </Badge>
                            )}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <div className="font-medium">
                            {formatPrice(sub.price, sub.currency)}
                          </div>
                          <div className="text-sm text-gray-500 capitalize">
                            {sub.billing_cycle === 'monthly' ? 'Mensal' : 'Anual'}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1 text-sm">
                          <div className="flex items-center">
                            <Users className="h-3 w-3 mr-1" />
                            {formatLimit(sub.limits.users)} usuários
                          </div>
                          <div className="flex items-center">
                            <CreditCard className="h-3 w-3 mr-1" />
                            {formatLimit(sub.limits.properties)} propriedades
                          </div>
                          <div className="flex items-center">
                            <AlertCircle className="h-3 w-3 mr-1" />
                            {formatLimit(sub.limits.leads)} leads
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center">
                          {getStatusIcon(sub.is_active)}
                          <span className="ml-2 text-sm">
                            {sub.is_active ? 'Ativo' : 'Inativo'}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center text-sm text-gray-500">
                          <Calendar className="h-3 w-3 mr-1" />
                          {new Date(sub.created_at).toLocaleDateString('pt-BR')}
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end space-x-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => openEditModal(sub)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleToggleSubscriptionStatus(sub.id, sub.is_active)}
                          >
                            {sub.is_active ? (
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

      {/* Create Subscription Modal */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-lg mx-4 max-h-[90vh] overflow-y-auto">
            <div className="mb-4">
              <h3 className="text-lg font-semibold">Criar Novo Plano</h3>
              <p className="text-sm text-gray-600">
                Adicione um novo plano de assinatura ao sistema.
              </p>
            </div>
            <form onSubmit={handleCreateSubscription} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Nome do Plano</Label>
                  <Input
                    id="name"
                    value={newSubscription.name}
                    onChange={(e) => setNewSubscription({...newSubscription, name: e.target.value})}
                    placeholder="Ex: Professional"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="price">Preço</Label>
                  <Input
                    id="price"
                    type="number"
                    step="0.01"
                    value={newSubscription.price}
                    onChange={(e) => setNewSubscription({...newSubscription, price: parseFloat(e.target.value)})}
                    placeholder="99.90"
                    required
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="description">Descrição</Label>
                <Input
                  id="description"
                  value={newSubscription.description}
                  onChange={(e) => setNewSubscription({...newSubscription, description: e.target.value})}
                  placeholder="Descrição do plano"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="currency">Moeda</Label>
                  <Select value={newSubscription.currency} onValueChange={(value) => setNewSubscription({...newSubscription, currency: value})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="BRL">BRL (Real)</SelectItem>
                      <SelectItem value="USD">USD (Dólar)</SelectItem>
                      <SelectItem value="EUR">EUR (Euro)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="billing_cycle">Ciclo de Cobrança</Label>
                  <Select value={newSubscription.billing_cycle} onValueChange={(value) => setNewSubscription({...newSubscription, billing_cycle: value})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="monthly">Mensal</SelectItem>
                      <SelectItem value="yearly">Anual</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="features">Recursos (separados por vírgula)</Label>
                <Input
                  id="features"
                  value={newSubscription.features}
                  onChange={(e) => setNewSubscription({...newSubscription, features: e.target.value})}
                  placeholder="CRM, IA Coach, Suporte prioritário"
                />
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="user_limit">Limite de Usuários</Label>
                  <Input
                    id="user_limit"
                    type="number"
                    value={newSubscription.user_limit}
                    onChange={(e) => setNewSubscription({...newSubscription, user_limit: parseInt(e.target.value)})}
                    placeholder="5"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="property_limit">Limite de Propriedades</Label>
                  <Input
                    id="property_limit"
                    type="number"
                    value={newSubscription.property_limit}
                    onChange={(e) => setNewSubscription({...newSubscription, property_limit: parseInt(e.target.value)})}
                    placeholder="100"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lead_limit">Limite de Leads</Label>
                  <Input
                    id="lead_limit"
                    type="number"
                    value={newSubscription.lead_limit}
                    onChange={(e) => setNewSubscription({...newSubscription, lead_limit: parseInt(e.target.value)})}
                    placeholder="1000"
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-2 pt-4">
                <Button type="button" variant="outline" onClick={() => setIsCreateModalOpen(false)}>
                  Cancelar
                </Button>
                <Button type="submit" disabled={isCreating}>
                  {isCreating ? 'Criando...' : 'Criar Plano'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Subscription Modal */}
      {isEditModalOpen && selectedSubscription && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-lg mx-4 max-h-[90vh] overflow-y-auto">
            <div className="mb-4">
              <h3 className="text-lg font-semibold">Editar Plano</h3>
              <p className="text-sm text-gray-600">
                Edite as informações do plano de assinatura.
              </p>
            </div>
            <form onSubmit={handleEditSubscription} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="editName">Nome do Plano</Label>
                  <Input
                    id="editName"
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    placeholder="Ex: Professional"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="editPrice">Preço</Label>
                  <Input
                    id="editPrice"
                    type="number"
                    step="0.01"
                    value={formData.price}
                    onChange={(e) => setFormData({...formData, price: parseFloat(e.target.value)})}
                    placeholder="99.90"
                    required
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="editDescription">Descrição</Label>
                <Input
                  id="editDescription"
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  placeholder="Descrição do plano"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="editCurrency">Moeda</Label>
                  <Select value={formData.currency} onValueChange={(value) => setFormData({...formData, currency: value})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="BRL">BRL (Real)</SelectItem>
                      <SelectItem value="USD">USD (Dólar)</SelectItem>
                      <SelectItem value="EUR">EUR (Euro)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="editBillingCycle">Ciclo de Cobrança</Label>
                  <Select value={formData.billing_cycle} onValueChange={(value) => setFormData({...formData, billing_cycle: value})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="monthly">Mensal</SelectItem>
                      <SelectItem value="yearly">Anual</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="editFeatures">Recursos (separados por vírgula)</Label>
                <Input
                  id="editFeatures"
                  value={formData.features}
                  onChange={(e) => setFormData({...formData, features: e.target.value})}
                  placeholder="CRM, IA Coach, Suporte prioritário"
                />
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="editUserLimit">Limite de Usuários</Label>
                  <Input
                    id="editUserLimit"
                    type="number"
                    value={formData.user_limit}
                    onChange={(e) => setFormData({...formData, user_limit: parseInt(e.target.value)})}
                    placeholder="5"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="editPropertyLimit">Limite de Propriedades</Label>
                  <Input
                    id="editPropertyLimit"
                    type="number"
                    value={formData.property_limit}
                    onChange={(e) => setFormData({...formData, property_limit: parseInt(e.target.value)})}
                    placeholder="100"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="editLeadLimit">Limite de Leads</Label>
                  <Input
                    id="editLeadLimit"
                    type="number"
                    value={formData.lead_limit}
                    onChange={(e) => setFormData({...formData, lead_limit: parseInt(e.target.value)})}
                    placeholder="1000"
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
    </div>
  )
}