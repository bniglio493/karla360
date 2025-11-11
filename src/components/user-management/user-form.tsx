'use client'

import { useState } from 'react'
import { useSubscription } from '@/hooks/use-subscription'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { 
  User, 
  Mail, 
  Phone, 
  Building2, 
  Users, 
  Crown,
  UserCheck,
  Save,
  X
} from 'lucide-react'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

interface UserFormProps {
  user?: {
    id?: string
    name: string
    email: string
    phone: string
    role: string
    organization?: string
    group?: string
  }
  onSave: (userData: any) => void
  onCancel: () => void
  mode: 'create' | 'edit'
}

export function UserForm({ user, onSave, onCancel, mode }: UserFormProps) {
  const { getSubscriptionType, getOrganizationId, getLeadershipGroupId } = useSubscription()
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    role: user?.role || '',
    organization: user?.organization || '',
    group: user?.group || '',
    password: '',
    confirmPassword: ''
  })

  const subscriptionType = getSubscriptionType()
  const organizationId = getOrganizationId()
  const leadershipGroupId = getLeadershipGroupId()

  const getAvailableRoles = () => {
    switch (subscriptionType) {
      case 'BROKER':
        return [
          { value: 'IMOBILIARIA_OWNER', label: 'Proprietário de Imobiliária', icon: Building2 },
          { value: 'LEADERSHIP_GROUP', label: 'Líder de Grupo', icon: UserCheck },
          { value: 'CORRETOR', label: 'Corretor', icon: User }
        ]
      case 'IMOBILIARIA':
        return [
          { value: 'LEADERSHIP_GROUP', label: 'Líder de Grupo', icon: UserCheck },
          { value: 'CORRETOR', label: 'Corretor', icon: User }
        ]
      case 'CORRETOR':
        return [
          { value: 'CORRETOR', label: 'Corretor', icon: User }
        ]
      default:
        return []
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    if (mode === 'create' && formData.password !== formData.confirmPassword) {
      alert('As senhas não coincidem')
      return
    }

    onSave({
      ...formData,
      subscriptionType,
      organizationId,
      leadershipGroupId
    })
  }

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const availableRoles = getAvailableRoles()

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <User className="h-5 w-5" />
          <span>{mode === 'create' ? 'Adicionar' : 'Editar'} Usuário</span>
        </CardTitle>
        <CardDescription>
          {mode === 'create' 
            ? 'Preencha os dados para criar um novo usuário' 
            : 'Atualize as informações do usuário'
          }
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium">Informações Básicas</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Nome Completo *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  placeholder="Digite o nome completo"
                  required
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="email">Email *</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleInputChange('email', e.target.value)}
                  placeholder="usuario@exemplo.com"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="phone">Telefone</Label>
                <Input
                  id="phone"
                  value={formData.phone}
                  onChange={(e) => handleInputChange('phone', e.target.value)}
                  placeholder="(11) 99999-9999"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="role">Função *</Label>
                <Select value={formData.role} onValueChange={(value) => handleInputChange('role', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione a função" />
                  </SelectTrigger>
                  <SelectContent>
                    {availableRoles.map((role) => (
                      <SelectItem key={role.value} value={role.value}>
                        <div className="flex items-center space-x-2">
                          <role.icon className="h-4 w-4" />
                          <span>{role.label}</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* Password Section (only for create mode) */}
          {mode === 'create' && (
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Senha de Acesso</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="password">Senha *</Label>
                  <Input
                    id="password"
                    type="password"
                    value={formData.password}
                    onChange={(e) => handleInputChange('password', e.target.value)}
                    placeholder="Mínimo 8 caracteres"
                    required
                    minLength={8}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="confirmPassword">Confirmar Senha *</Label>
                  <Input
                    id="confirmPassword"
                    type="password"
                    value={formData.confirmPassword}
                    onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
                    placeholder="Digite a senha novamente"
                    required
                    minLength={8}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Organization Assignment (only for broker) */}
          {subscriptionType === 'BROKER' && (
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Atribuição de Imobiliária</h3>
              
              <div className="space-y-2">
                <Label htmlFor="organization">Imobiliária</Label>
                <Select value={formData.organization} onValueChange={(value) => handleInputChange('organization', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione a imobiliária" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="imobiliaria-central">Imobiliária Central</SelectItem>
                    <SelectItem value="casa-vida">Casa & Vida</SelectItem>
                    <SelectItem value="prime-realty">Prime Realty</SelectItem>
                    <SelectItem value="dream-homes">Dream Homes</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}

          {/* Group Assignment (for imobiliaria and leadership) */}
          {(subscriptionType === 'IMOBILIARIA' || subscriptionType === 'LEADERSHIP') && (
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Atribuição de Grupo</h3>
              
              <div className="space-y-2">
                <Label htmlFor="group">Grupo de Liderança</Label>
                <Select value={formData.group} onValueChange={(value) => handleInputChange('group', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione o grupo" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="grupo-alpha">Grupo Alpha</SelectItem>
                    <SelectItem value="grupo-beta">Grupo Beta</SelectItem>
                    <SelectItem value="grupo-gamma">Grupo Gamma</SelectItem>
                    <SelectItem value="grupo-delta">Grupo Delta</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}

          {/* Current User Info */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <h4 className="text-sm font-medium text-gray-700 mb-2">Informações do Usuário Atual</h4>
            <div className="flex items-center space-x-4 text-sm text-gray-600">
              <div className="flex items-center space-x-1">
                <Crown className="h-4 w-4" />
                <span>Tipo: {subscriptionType}</span>
              </div>
              {organizationId && (
                <div className="flex items-center space-x-1">
                  <Building2 className="h-4 w-4" />
                  <span>Org: {organizationId}</span>
                </div>
              )}
              {leadershipGroupId && (
                <div className="flex items-center space-x-1">
                  <Users className="h-4 w-4" />
                  <span>Grupo: {leadershipGroupId}</span>
                </div>
              )}
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end space-x-3 pt-4 border-t">
            <Button type="button" variant="outline" onClick={onCancel}>
              <X className="h-4 w-4 mr-2" />
              Cancelar
            </Button>
            <Button type="submit">
              <Save className="h-4 w-4 mr-2" />
              {mode === 'create' ? 'Criar Usuário' : 'Salvar Alterações'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
