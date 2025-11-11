'use client'

import { useState } from 'react'
import { useImobiliariaRedirect } from '@/hooks/use-subscription-redirect'
import { useLeadershipGroups, useGroupStats, useAvailableUsers } from '@/hooks/use-leadership-groups'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { GroupModal } from '@/components/groups/GroupModal'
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
  Crown,
  Calendar,
  BarChart3,
  UserPlus,
  Loader2,
  Building,
  Home,
  Star,
  TrendingUp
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
import { toast } from 'react-hot-toast'

const ICON_MAP = {
  users: Users,
  building: Building,
  home: Home,
  star: Star,
  'trending-up': TrendingUp
}

export default function ImobiliariaGroupsPage() {
  const { loading: redirectLoading } = useImobiliariaRedirect()
  const { groups, loading: groupsLoading, createGroup, updateGroup, deleteGroup } = useLeadershipGroups()
  const { stats, loading: statsLoading } = useGroupStats()
  const { users: availableUsers, loading: usersLoading } = useAvailableUsers()
  
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedGroup, setSelectedGroup] = useState<any>(null)

  if (redirectLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
      </div>
    )
  }

  const filteredGroups = groups.filter(group => {
    const matchesSearch = group.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         group.leader_name.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = filterStatus === 'all' || group.status === filterStatus
    return matchesSearch && matchesStatus
  })

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <Badge className="bg-green-100 text-green-800">Ativo</Badge>
      case 'inactive':
        return <Badge variant="secondary">Inativo</Badge>
      case 'trial':
        return <Badge className="bg-yellow-100 text-yellow-800">Trial</Badge>
      default:
        return <Badge variant="outline">{status}</Badge>
    }
  }

  const getCapacityColor = (agents: number, maxAgents: number) => {
    const percentage = (agents / maxAgents) * 100
    if (percentage >= 90) return 'text-red-600'
    if (percentage >= 70) return 'text-yellow-600'
    return 'text-green-600'
  }

  const handleCreateGroup = async (groupData: any) => {
    try {
      const newGroup = await createGroup(groupData)
      if (newGroup) {
        toast.success('Grupo criado com sucesso!')
      } else {
        toast.error('Erro ao criar grupo')
      }
    } catch (error) {
      toast.error('Erro ao criar grupo')
    }
  }

  const handleUpdateGroup = async (groupData: any) => {
    if (!selectedGroup) return
    
    try {
      const updatedGroup = await updateGroup(selectedGroup.id, groupData)
      if (updatedGroup) {
        toast.success('Grupo atualizado com sucesso!')
      } else {
        toast.error('Erro ao atualizar grupo')
      }
    } catch (error) {
      toast.error('Erro ao atualizar grupo')
    }
  }

  const handleDeleteGroup = async (groupId: string) => {
    if (!confirm('Tem certeza que deseja deletar este grupo?')) return
    
    try {
      const success = await deleteGroup(groupId)
      if (success) {
        toast.success('Grupo deletado com sucesso!')
      } else {
        toast.error('Erro ao deletar grupo')
      }
    } catch (error) {
      toast.error('Erro ao deletar grupo')
    }
  }

  const openModal = (group?: any) => {
    setSelectedGroup(group)
    setIsModalOpen(true)
  }

  const closeModal = () => {
    setIsModalOpen(false)
    setSelectedGroup(null)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Grupos de Liderança</h1>
          <p className="text-gray-600">Gerencie os grupos de liderança da sua imobiliária</p>
        </div>
        <Button onClick={() => openModal()}>
          <Plus className="h-4 w-4 mr-2" />
          Novo Grupo
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total de Grupos</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {statsLoading ? <Loader2 className="h-6 w-6 animate-spin" /> : stats.total_groups}
            </div>
            <p className="text-xs text-muted-foreground">
              {stats.active_groups} ativos
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total de Corretores</CardTitle>
            <UserCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {statsLoading ? <Loader2 className="h-6 w-6 animate-spin" /> : stats.total_agents}
            </div>
            <p className="text-xs text-muted-foreground">
              Distribuídos nos grupos
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Performance Média</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {statsLoading ? <Loader2 className="h-6 w-6 animate-spin" /> : `${stats.average_performance}%`}
            </div>
            <p className="text-xs text-muted-foreground">
              Performance geral
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Grupos Ativos</CardTitle>
            <Crown className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {statsLoading ? <Loader2 className="h-6 w-6 animate-spin" /> : stats.active_groups}
            </div>
            <p className="text-xs text-muted-foreground">
              Em funcionamento
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex items-center space-x-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          <Input
            placeholder="Buscar grupos..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="flex items-center space-x-2">
          <Filter className="h-4 w-4 text-gray-400" />
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md text-sm"
          >
            <option value="all">Todos os status</option>
            <option value="active">Ativo</option>
            <option value="inactive">Inativo</option>
            <option value="trial">Trial</option>
          </select>
        </div>
      </div>

      {/* Groups Table */}
      <Card>
        <CardHeader>
          <CardTitle>Grupos de Liderança</CardTitle>
          <CardDescription>
            {filteredGroups.length} grupo(s) encontrado(s)
          </CardDescription>
        </CardHeader>
        <CardContent>
          {groupsLoading ? (
            <div className="flex items-center justify-center h-32">
              <Loader2 className="h-8 w-8 animate-spin" />
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Grupo</TableHead>
                  <TableHead>Líder</TableHead>
                  <TableHead>Agentes</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Criado em</TableHead>
                  <TableHead className="text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredGroups.map((group) => {
                  const IconComponent = ICON_MAP[group.icon as keyof typeof ICON_MAP] || Users
                  return (
                    <TableRow key={group.id}>
                      <TableCell>
                        <div className="flex items-center space-x-3">
                          <div 
                            className="w-10 h-10 rounded-lg flex items-center justify-center"
                            style={{ backgroundColor: `${group.color}20` }}
                          >
                            <IconComponent 
                              className="h-5 w-5" 
                              style={{ color: group.color }}
                            />
                          </div>
                          <div>
                            <div className="font-medium">{group.name}</div>
                            <div className="text-sm text-gray-500">{group.description}</div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <div className="font-medium">{group.leader_name}</div>
                          <div className="text-sm text-gray-500">{group.leader_email}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          <span className="font-medium">0</span>
                          <span className="text-gray-400">/</span>
                          <span className="text-gray-500">{group.max_agents}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        {getStatusBadge(group.status)}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-1 text-sm text-gray-500">
                          <Calendar className="h-4 w-4" />
                          <span>{new Date(group.created_at).toLocaleDateString('pt-BR')}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuLabel>Ações</DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onClick={() => openModal(group)}>
                              <Edit className="h-4 w-4 mr-2" />
                              Editar
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <Eye className="h-4 w-4 mr-2" />
                              Ver Detalhes
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <UserPlus className="h-4 w-4 mr-2" />
                              Gerenciar Agentes
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem 
                              onClick={() => handleDeleteGroup(group.id)}
                              className="text-red-600"
                            >
                              <Trash2 className="h-4 w-4 mr-2" />
                              Deletar
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Group Modal */}
      <GroupModal
        isOpen={isModalOpen}
        onClose={closeModal}
        onSave={selectedGroup ? handleUpdateGroup : handleCreateGroup}
        group={selectedGroup}
        availableUsers={availableUsers}
      />
    </div>
  )
}