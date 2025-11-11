'use client'

import { useState } from 'react'
import { useImobiliariaRedirect } from '@/hooks/use-subscription-redirect'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { UserForm } from '@/components/user-management/user-form'
import { TransferUserModal } from '@/components/user-management/transfer-user-modal'
import { PermissionsManager } from '@/components/user-management/permissions-manager'
import { 
  Users, 
  Plus, 
  Search, 
  Filter,
  MoreHorizontal,
  Edit,
  Trash2,
  Eye,
  UserCheck,
  Building2,
  Mail,
  Phone,
  Calendar,
  Crown,
  Shield,
  ArrowRightLeft,
  Settings,
  UserPlus
} from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

export default function ImobiliariaUserManagementPage() {
  const { loading } = useImobiliariaRedirect()
  const [searchTerm, setSearchTerm] = useState('')
  const [filterRole, setFilterRole] = useState('all')
  const [filterGroup, setFilterGroup] = useState('all')
  const [showUserForm, setShowUserForm] = useState(false)
  const [showTransferModal, setShowTransferModal] = useState(false)
  const [showPermissionsManager, setShowPermissionsManager] = useState(false)
  const [selectedUser, setSelectedUser] = useState<any>(null)
  const [formMode, setFormMode] = useState<'create' | 'edit'>('create')

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
      </div>
    )
  }

  // Mock data - in production this would come from the database
  const users = [
    {
      id: 1,
      name: 'Carlos Lima',
      email: 'carlos@imobiliaria.com',
      phone: '(11) 99999-9999',
      role: 'LEADERSHIP_GROUP',
      group: 'Grupo Alpha',
      status: 'active',
      lastLogin: '2024-01-21',
      createdAt: '2024-01-15',
      performance: 87,
      permissions: ['USER_MANAGE', 'GROUP_MANAGE', 'LEAD_MANAGE']
    },
    {
      id: 2,
      name: 'Fernanda Rocha',
      email: 'fernanda@imobiliaria.com',
      phone: '(11) 88888-8888',
      role: 'LEADERSHIP_GROUP',
      group: 'Grupo Beta',
      status: 'active',
      lastLogin: '2024-01-20',
      createdAt: '2024-01-10',
      performance: 91,
      permissions: ['USER_MANAGE', 'GROUP_MANAGE', 'LEAD_MANAGE']
    },
    {
      id: 3,
      name: 'Maria Silva',
      email: 'maria@imobiliaria.com',
      phone: '(11) 77777-7777',
      role: 'CORRETOR',
      group: 'Grupo Alpha',
      status: 'active',
      lastLogin: '2024-01-21',
      createdAt: '2024-01-08',
      performance: 95,
      permissions: ['LEAD_MANAGE', 'PROPERTY_MANAGE']
    },
    {
      id: 4,
      name: 'João Santos',
      email: 'joao@imobiliaria.com',
      phone: '(11) 66666-6666',
      role: 'CORRETOR',
      group: 'Grupo Alpha',
      status: 'active',
      lastLogin: '2024-01-20',
      createdAt: '2024-01-12',
      performance: 88,
      permissions: ['LEAD_MANAGE', 'PROPERTY_MANAGE']
    },
    {
      id: 5,
      name: 'Ana Costa',
      email: 'ana@imobiliaria.com',
      phone: '(11) 55555-5555',
      role: 'CORRETOR',
      group: 'Grupo Beta',
      status: 'active',
      lastLogin: '2024-01-19',
      createdAt: '2024-01-05',
      performance: 82,
      permissions: ['LEAD_MANAGE', 'PROPERTY_MANAGE']
    },
    {
      id: 6,
      name: 'Pedro Oliveira',
      email: 'pedro@imobiliaria.com',
      phone: '(11) 44444-4444',
      role: 'CORRETOR',
      group: 'Grupo Beta',
      status: 'trial',
      lastLogin: '2024-01-18',
      createdAt: '2024-01-18',
      performance: 75,
      permissions: ['LEAD_READ', 'PROPERTY_READ']
    }
  ]

  const filteredUsers = users.filter(user => {
    const matchesSearch = user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         user.group.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesRole = filterRole === 'all' || user.role === filterRole
    const matchesGroup = filterGroup === 'all' || user.group === filterGroup
    return matchesSearch && matchesRole && matchesGroup
  })

  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'LEADERSHIP_GROUP':
        return <Badge className="bg-purple-100 text-purple-800"><UserCheck className="h-3 w-3 mr-1" />Líder</Badge>
      case 'CORRETOR':
        return <Badge variant="secondary">Corretor</Badge>
      default:
        return <Badge variant="outline">{role}</Badge>
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <Badge className="bg-green-100 text-green-800">Ativo</Badge>
      case 'trial':
        return <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">Trial</Badge>
      case 'suspended':
        return <Badge variant="destructive">Suspenso</Badge>
      default:
        return <Badge variant="outline">{status}</Badge>
    }
  }

  const getPerformanceColor = (performance: number) => {
    if (performance >= 90) return 'text-green-600'
    if (performance >= 80) return 'text-yellow-600'
    return 'text-red-600'
  }

  const groups = Array.from(new Set(users.map(user => user.group)))

  const handleCreateUser = () => {
    setSelectedUser(null)
    setFormMode('create')
    setShowUserForm(true)
  }

  const handleEditUser = (user: any) => {
    setSelectedUser(user)
    setFormMode('edit')
    setShowUserForm(true)
  }

  const handleTransferUser = (user: any) => {
    setSelectedUser(user)
    setShowTransferModal(true)
  }

  const handleManagePermissions = (user: any) => {
    setSelectedUser(user)
    setShowPermissionsManager(true)
  }

  const handleSaveUser = (userData: any) => {
    console.log('Saving user:', userData)
    setShowUserForm(false)
    // Here you would call your API to save the user
  }

  const handleTransferUserConfirm = (transferData: any) => {
    console.log('Transferring user:', transferData)
    setShowTransferModal(false)
    // Here you would call your API to transfer the user
  }

  const handleSavePermissions = (permissions: string[]) => {
    console.log('Saving permissions:', permissions)
    setShowPermissionsManager(false)
    // Here you would call your API to save the permissions
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Gestão de Usuários</h1>
          <p className="text-gray-600">Gerencie os usuários dos seus grupos de liderança</p>
        </div>
        <div className="flex items-center space-x-3">
          <Button variant="outline">
            <UserPlus className="h-4 w-4 mr-2" />
            Adicionar Líder
          </Button>
          <Button onClick={handleCreateUser}>
            <Plus className="h-4 w-4 mr-2" />
            Adicionar Corretor
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{users.length}</div>
            <p className="text-xs text-muted-foreground">
              {users.filter(user => user.status === 'active').length} ativos
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Líderes</CardTitle>
            <Crown className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {users.filter(user => user.role === 'LEADERSHIP_GROUP').length}
            </div>
            <p className="text-xs text-muted-foreground">
              Líderes de grupos
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Corretores</CardTitle>
            <UserCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {users.filter(user => user.role === 'CORRETOR').length}
            </div>
            <p className="text-xs text-muted-foreground">
              Corretores ativos
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Performance Média</CardTitle>
            <Shield className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {Math.round(users.reduce((sum, user) => sum + user.performance, 0) / users.length)}%
            </div>
            <p className="text-xs text-muted-foreground">
              +5% vs mês anterior
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Filtros</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  placeholder="Buscar usuários..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <select
                value={filterRole}
                onChange={(e) => setFilterRole(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-md text-sm"
              >
                <option value="all">Todos os Roles</option>
                <option value="LEADERSHIP_GROUP">Líderes</option>
                <option value="CORRETOR">Corretores</option>
              </select>
              <select
                value={filterGroup}
                onChange={(e) => setFilterGroup(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-md text-sm"
              >
                <option value="all">Todos os Grupos</option>
                {groups.map(group => (
                  <option key={group} value={group}>{group}</option>
                ))}
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Users Table */}
      <Card>
        <CardHeader>
          <CardTitle>Lista de Usuários</CardTitle>
          <CardDescription>
            {filteredUsers.length} usuários encontrados
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Usuário</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Grupo</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Performance</TableHead>
                <TableHead>Último Login</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredUsers.map((user) => (
                <TableRow key={user.id}>
                  <TableCell>
                    <div className="flex items-center space-x-3">
                      <div className="h-10 w-10 rounded-full bg-green-100 flex items-center justify-center">
                        <span className="text-sm font-medium text-green-600">
                          {user.name.charAt(0)}
                        </span>
                      </div>
                      <div>
                        <p className="font-medium">{user.name}</p>
                        <div className="flex items-center space-x-2 text-sm text-gray-500">
                          <Mail className="h-3 w-3" />
                          <span>{user.email}</span>
                        </div>
                        <div className="flex items-center space-x-2 text-sm text-gray-500">
                          <Phone className="h-3 w-3" />
                          <span>{user.phone}</span>
                        </div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    {getRoleBadge(user.role)}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center space-x-1">
                      <Users className="h-4 w-4 text-gray-400" />
                      <span className="text-sm">{user.group}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    {getStatusBadge(user.status)}
                  </TableCell>
                  <TableCell>
                    <span className={`font-medium ${getPerformanceColor(user.performance)}`}>
                      {user.performance}%
                    </span>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center space-x-1">
                      <Calendar className="h-4 w-4 text-gray-400" />
                      <span className="text-sm">{user.lastLogin}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Ações</DropdownMenuLabel>
                        <DropdownMenuItem onClick={() => handleEditUser(user)}>
                          <Edit className="h-4 w-4 mr-2" />
                          Editar
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleTransferUser(user)}>
                          <ArrowRightLeft className="h-4 w-4 mr-2" />
                          Transferir
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleManagePermissions(user)}>
                          <Shield className="h-4 w-4 mr-2" />
                          Permissões
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <Eye className="h-4 w-4 mr-2" />
                          Ver Perfil
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem className="text-red-600">
                          <Trash2 className="h-4 w-4 mr-2" />
                          Suspender
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Modals */}
      {showUserForm && (
        <UserForm
          user={selectedUser}
          onSave={handleSaveUser}
          onCancel={() => setShowUserForm(false)}
          mode={formMode}
        />
      )}

      {showTransferModal && selectedUser && (
        <TransferUserModal
          user={selectedUser}
          onTransfer={handleTransferUserConfirm}
          onCancel={() => setShowTransferModal(false)}
        />
      )}

      {showPermissionsManager && selectedUser && (
        <PermissionsManager
          user={selectedUser}
          onSave={handleSavePermissions}
          onCancel={() => setShowPermissionsManager(false)}
        />
      )}
    </div>
  )
}
