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
  Building2, 
  Search, 
  Plus, 
  Edit, 
  Trash2, 
  Users,
  Mail,
  Phone,
  MapPin,
  Calendar
} from 'lucide-react'

interface Organization {
  id: string
  name: string
  billing_email: string | null
  phone: string | null
  address: any | null
  organization_type: string | null
  is_active: boolean | null
  created_at: string | null
  subscription_types?: {
    name: string
  }
  _count?: {
    users: number
  }[]
}

export default function AdminOrganizationsPage() {
  const [organizations, setOrganizations] = useState<Organization[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [selectedOrganization, setSelectedOrganization] = useState<Organization | null>(null)
  const [isCreating, setIsCreating] = useState(false)
  const [isUpdating, setIsUpdating] = useState(false)
  
  const [newOrganization, setNewOrganization] = useState({
    name: '',
    billing_email: '',
    phone: '',
    address: '',
    organization_type: 'BROKER_ORG' as const
  })
  
  const [formData, setFormData] = useState({
    name: '',
    billing_email: '',
    phone: '',
    address: '',
    organization_type: 'BROKER_ORG' as const
  })

  const supabase = createClient()

  useEffect(() => {
    loadOrganizations()
  }, [])

  const loadOrganizations = async () => {
    if (!supabase) return
    
    try {
      setLoading(true)
      const { data, error } = await supabase
        .from('organizations')
        .select(`
          *,
          subscription_types (
            name
          ),
          _count:users(count)
        `)
        .order('created_at', { ascending: false })

      if (error) throw error
      setOrganizations((data as unknown as Organization[]) || [])
    } catch (error) {
      console.error('Error loading organizations:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCreateOrganization = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!supabase) return
    
    setIsCreating(true)

    try {
      const { data, error } = await supabase
        .from('organizations')
        .insert({
          name: newOrganization.name,
          slug: newOrganization.name.toLowerCase().replace(/\s+/g, '-'),
          billing_email: newOrganization.billing_email,
          phone: newOrganization.phone,
          address: newOrganization.address,
          organization_type: newOrganization.organization_type,
          is_active: true,
          created_by: 'admin',
          updated_by: 'admin'
        })
        .select()

      if (error) throw error

      setNewOrganization({
        name: '',
        billing_email: '',
        phone: '',
        address: '',
        organization_type: 'BROKER_ORG' as const
      })
      setIsCreateModalOpen(false)
      loadOrganizations()
    } catch (error) {
      console.error('Error creating organization:', error)
    } finally {
      setIsCreating(false)
    }
  }

  const handleEditOrganization = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedOrganization || !supabase) return

    setIsUpdating(true)
    try {
      const { error } = await supabase
        .from('organizations')
        .update({
          name: formData.name,
          billing_email: formData.billing_email,
          phone: formData.phone,
          address: formData.address,
          organization_type: formData.organization_type,
          updated_by: 'admin'
        })
        .eq('id', selectedOrganization.id)

      if (error) throw error

      setIsEditModalOpen(false)
      setSelectedOrganization(null)
      loadOrganizations()
    } catch (error) {
      console.error('Error updating organization:', error)
    } finally {
      setIsUpdating(false)
    }
  }

  const handleToggleOrganizationStatus = async (orgId: string, currentStatus: boolean) => {
    if (!supabase) return
    
    try {
      const { error } = await supabase
        .from('organizations')
        .update({ is_active: !currentStatus })
        .eq('id', orgId)

      if (error) throw error
      loadOrganizations()
    } catch (error) {
      console.error('Error toggling organization status:', error)
    }
  }

  const openEditModal = (organization: Organization) => {
    setSelectedOrganization(organization)
    setFormData({
      name: organization.name,
      billing_email: organization.billing_email || '',
      phone: organization.phone || '',
      address: organization.address || '',
      organization_type: (organization.organization_type as any) || 'BROKER_ORG' as const
    })
    setIsEditModalOpen(true)
  }

  const filteredOrganizations = organizations.filter(org =>
    org.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (org.billing_email && org.billing_email.toLowerCase().includes(searchTerm.toLowerCase()))
  )

  const getTypeBadgeColor = (type: string) => {
    switch (type) {
      case 'BROKER': return 'bg-blue-100 text-blue-800'
      case 'IMOBILIARIA': return 'bg-green-100 text-green-800'
      case 'CORRETOR': return 'bg-purple-100 text-purple-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Gerenciar Organizações</h1>
          <p className="text-gray-600">Gerencie empresas e organizações do sistema</p>
        </div>
        <Button onClick={() => setIsCreateModalOpen(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Nova Organização
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total de Organizações</CardTitle>
            <Building2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{organizations.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Organizações Ativas</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {organizations.filter(o => o.is_active).length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Corretores</CardTitle>
            <Building2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {organizations.filter(o => o.organization_type === 'CORRETOR').length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Imobiliárias</CardTitle>
            <Building2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {organizations.filter(o => o.organization_type === 'IMOBILIARIA').length}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Lista de Organizações</CardTitle>
          <CardDescription>
            Visualize e gerencie todas as organizações do sistema
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center space-x-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                placeholder="Buscar organizações..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          {/* Organizations Table */}
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Organização</TableHead>
                  <TableHead>Tipo</TableHead>
                  <TableHead>Usuários</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Data de Criação</TableHead>
                  <TableHead className="text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8">
                      Carregando organizações...
                    </TableCell>
                  </TableRow>
                ) : filteredOrganizations.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8">
                      Nenhuma organização encontrada
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredOrganizations.map((org) => (
                    <TableRow key={org.id}>
                      <TableCell>
                        <div className="space-y-1">
                          <div className="font-medium">{org.name}</div>
                          <div className="flex items-center text-sm text-gray-500">
                            <Mail className="h-3 w-3 mr-1" />
                            {org.billing_email || 'N/A'}
                          </div>
                          {org.phone && (
                            <div className="flex items-center text-sm text-gray-500">
                              <Phone className="h-3 w-3 mr-1" />
                              {org.phone}
                            </div>
                          )}
                          {org.address && (
                            <div className="flex items-center text-sm text-gray-500">
                              <MapPin className="h-3 w-3 mr-1" />
                              {org.address}
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className={getTypeBadgeColor(org.organization_type || 'BROKER_ORG')}>
                          {org.organization_type || 'BROKER_ORG'}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center">
                          <Users className="h-4 w-4 mr-1 text-gray-400" />
                          {org._count?.[0]?.users || 0}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={org.is_active ? "default" : "secondary"}>
                          {org.is_active ? "Ativa" : "Inativa"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center text-sm text-gray-500">
                          <Calendar className="h-3 w-3 mr-1" />
                          {org.created_at ? new Date(org.created_at).toLocaleDateString('pt-BR') : 'N/A'}
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end space-x-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => openEditModal(org)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleToggleOrganizationStatus(org.id, org.is_active || false)}
                          >
                            {org.is_active ? (
                              <Trash2 className="h-4 w-4" />
                            ) : (
                              <Users className="h-4 w-4" />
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

      {/* Create Organization Modal */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
            <div className="mb-4">
              <h3 className="text-lg font-semibold">Criar Nova Organização</h3>
              <p className="text-sm text-gray-600">
                Adicione uma nova organização ao sistema.
              </p>
            </div>
            <form onSubmit={handleCreateOrganization} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Nome da Organização</Label>
                <Input
                  id="name"
                  value={newOrganization.name}
                  onChange={(e) => setNewOrganization({...newOrganization, name: e.target.value})}
                  placeholder="Nome da empresa"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={newOrganization.billing_email}
                  onChange={(e) => setNewOrganization({...newOrganization, billing_email: e.target.value})}
                  placeholder="contato@empresa.com"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Telefone</Label>
                <Input
                  id="phone"
                  value={newOrganization.phone}
                  onChange={(e) => setNewOrganization({...newOrganization, phone: e.target.value})}
                  placeholder="(11) 99999-9999"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="address">Endereço</Label>
                <Input
                  id="address"
                  value={newOrganization.address}
                  onChange={(e) => setNewOrganization({...newOrganization, address: e.target.value})}
                  placeholder="Endereço completo"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="type">Tipo</Label>
                <Select value={newOrganization.organization_type} onValueChange={(value) => setNewOrganization({...newOrganization, organization_type: value as any})}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione o tipo" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="BROKER">Corretora</SelectItem>
                    <SelectItem value="IMOBILIARIA">Imobiliária</SelectItem>
                    <SelectItem value="CORRETOR">Corretor</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex justify-end space-x-2 pt-4">
                <Button type="button" variant="outline" onClick={() => setIsCreateModalOpen(false)}>
                  Cancelar
                </Button>
                <Button type="submit" disabled={isCreating}>
                  {isCreating ? 'Criando...' : 'Criar Organização'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Organization Modal */}
      {isEditModalOpen && selectedOrganization && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
            <div className="mb-4">
              <h3 className="text-lg font-semibold">Editar Organização</h3>
              <p className="text-sm text-gray-600">
                Edite as informações da organização.
              </p>
            </div>
            <form onSubmit={handleEditOrganization} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="editName">Nome da Organização</Label>
                <Input
                  id="editName"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  placeholder="Nome da empresa"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="editEmail">Email</Label>
                <Input
                  id="editEmail"
                  type="email"
                  value={formData.billing_email}
                  onChange={(e) => setFormData({...formData, billing_email: e.target.value})}
                  placeholder="contato@empresa.com"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="editPhone">Telefone</Label>
                <Input
                  id="editPhone"
                  value={formData.phone}
                  onChange={(e) => setFormData({...formData, phone: e.target.value})}
                  placeholder="(11) 99999-9999"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="editAddress">Endereço</Label>
                <Input
                  id="editAddress"
                  value={formData.address}
                  onChange={(e) => setFormData({...formData, address: e.target.value})}
                  placeholder="Endereço completo"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="editType">Tipo</Label>
                <Select value={formData.organization_type} onValueChange={(value) => setFormData({...formData, organization_type: value as any})}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione o tipo" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="BROKER">Corretora</SelectItem>
                    <SelectItem value="IMOBILIARIA">Imobiliária</SelectItem>
                    <SelectItem value="CORRETOR">Corretor</SelectItem>
                  </SelectContent>
                </Select>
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