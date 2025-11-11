'use client'

import { useState } from 'react'
import { useSubscription } from '@/hooks/use-subscription'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { 
  Shield, 
  Save, 
  X, 
  User, 
  Building2, 
  Users,
  BarChart3,
  Settings,
  CreditCard,
  FileText,
  MessageSquare,
  Zap
} from 'lucide-react'
import { PERMISSIONS } from '@/lib/permissions'

interface PermissionsManagerProps {
  user: {
    id: string
    name: string
    role: string
    currentPermissions: string[]
  }
  onSave: (permissions: string[]) => void
  onCancel: () => void
}

export function PermissionsManager({ user, onSave, onCancel }: PermissionsManagerProps) {
  const { getSubscriptionType } = useSubscription()
  const [permissions, setPermissions] = useState<string[]>(user.currentPermissions || [])
  const [customPermissions, setCustomPermissions] = useState<string[]>([])

  const subscriptionType = getSubscriptionType()

  const getPermissionCategories = () => {
    const categories = [
      {
        name: 'Gestão de Usuários',
        icon: Users,
        permissions: [
          PERMISSIONS.USER_CREATE,
          PERMISSIONS.USER_READ,
          PERMISSIONS.USER_UPDATE,
          PERMISSIONS.USER_DELETE,
          PERMISSIONS.USER_MANAGE
        ]
      },
      {
        name: 'Gestão de Organizações',
        icon: Building2,
        permissions: [
          PERMISSIONS.ORG_CREATE,
          PERMISSIONS.ORG_READ,
          PERMISSIONS.ORG_UPDATE,
          PERMISSIONS.ORG_DELETE,
          PERMISSIONS.ORG_MANAGE
        ]
      },
      {
        name: 'Gestão de Grupos',
        icon: Users,
        permissions: [
          PERMISSIONS.GROUP_CREATE,
          PERMISSIONS.GROUP_READ,
          PERMISSIONS.GROUP_UPDATE,
          PERMISSIONS.GROUP_DELETE,
          PERMISSIONS.GROUP_MANAGE
        ]
      },
      {
        name: 'Gestão de Leads',
        icon: User,
        permissions: [
          PERMISSIONS.LEAD_CREATE,
          PERMISSIONS.LEAD_READ,
          PERMISSIONS.LEAD_UPDATE,
          PERMISSIONS.LEAD_DELETE,
          PERMISSIONS.LEAD_MANAGE
        ]
      },
      {
        name: 'Gestão de Propriedades',
        icon: Building2,
        permissions: [
          PERMISSIONS.PROPERTY_CREATE,
          PERMISSIONS.PROPERTY_READ,
          PERMISSIONS.PROPERTY_UPDATE,
          PERMISSIONS.PROPERTY_DELETE,
          PERMISSIONS.PROPERTY_MANAGE
        ]
      },
      {
        name: 'Analytics e Relatórios',
        icon: BarChart3,
        permissions: [
          PERMISSIONS.ANALYTICS_VIEW,
          PERMISSIONS.REPORTS_VIEW,
          PERMISSIONS.REPORTS_CREATE,
          PERMISSIONS.REPORTS_EXPORT
        ]
      },
      {
        name: 'Cobrança e Assinaturas',
        icon: CreditCard,
        permissions: [
          PERMISSIONS.BILLING_VIEW,
          PERMISSIONS.BILLING_MANAGE,
          PERMISSIONS.SUBSCRIPTION_MANAGE
        ]
      },
      {
        name: 'Configurações',
        icon: Settings,
        permissions: [
          PERMISSIONS.SETTINGS_VIEW,
          PERMISSIONS.SETTINGS_UPDATE,
          PERMISSIONS.SETTINGS_MANAGE
        ]
      },
      {
        name: 'Recursos de IA',
        icon: Zap,
        permissions: [
          PERMISSIONS.AI_USE,
          PERMISSIONS.AI_MANAGE
        ]
      },
      {
        name: 'Comunicação',
        icon: MessageSquare,
        permissions: [
          PERMISSIONS.MESSAGES_SEND,
          PERMISSIONS.MESSAGES_READ,
          PERMISSIONS.MESSAGES_MANAGE
        ]
      }
    ]

    // Filter categories based on subscription type
    if (subscriptionType === 'CORRETOR') {
      return categories.filter(cat => 
        ['Gestão de Leads', 'Gestão de Propriedades', 'Analytics e Relatórios', 'Configurações', 'Recursos de IA', 'Comunicação'].includes(cat.name)
      )
    }

    if (subscriptionType === 'IMOBILIARIA') {
      return categories.filter(cat => 
        !['Gestão de Organizações'].includes(cat.name)
      )
    }

    return categories
  }

  const getPermissionLabel = (permission: string) => {
    const labels: Record<string, string> = {
      [PERMISSIONS.USER_CREATE]: 'Criar Usuários',
      [PERMISSIONS.USER_READ]: 'Visualizar Usuários',
      [PERMISSIONS.USER_UPDATE]: 'Editar Usuários',
      [PERMISSIONS.USER_DELETE]: 'Excluir Usuários',
      [PERMISSIONS.USER_MANAGE]: 'Gerenciar Usuários',
      [PERMISSIONS.ORG_CREATE]: 'Criar Organizações',
      [PERMISSIONS.ORG_READ]: 'Visualizar Organizações',
      [PERMISSIONS.ORG_UPDATE]: 'Editar Organizações',
      [PERMISSIONS.ORG_DELETE]: 'Excluir Organizações',
      [PERMISSIONS.ORG_MANAGE]: 'Gerenciar Organizações',
      [PERMISSIONS.GROUP_CREATE]: 'Criar Grupos',
      [PERMISSIONS.GROUP_READ]: 'Visualizar Grupos',
      [PERMISSIONS.GROUP_UPDATE]: 'Editar Grupos',
      [PERMISSIONS.GROUP_DELETE]: 'Excluir Grupos',
      [PERMISSIONS.GROUP_MANAGE]: 'Gerenciar Grupos',
      [PERMISSIONS.LEAD_CREATE]: 'Criar Leads',
      [PERMISSIONS.LEAD_READ]: 'Visualizar Leads',
      [PERMISSIONS.LEAD_UPDATE]: 'Editar Leads',
      [PERMISSIONS.LEAD_DELETE]: 'Excluir Leads',
      [PERMISSIONS.LEAD_MANAGE]: 'Gerenciar Leads',
      [PERMISSIONS.PROPERTY_CREATE]: 'Criar Propriedades',
      [PERMISSIONS.PROPERTY_READ]: 'Visualizar Propriedades',
      [PERMISSIONS.PROPERTY_UPDATE]: 'Editar Propriedades',
      [PERMISSIONS.PROPERTY_DELETE]: 'Excluir Propriedades',
      [PERMISSIONS.PROPERTY_MANAGE]: 'Gerenciar Propriedades',
      [PERMISSIONS.ANALYTICS_VIEW]: 'Visualizar Analytics',
      [PERMISSIONS.REPORTS_VIEW]: 'Visualizar Relatórios',
      [PERMISSIONS.REPORTS_CREATE]: 'Criar Relatórios',
      [PERMISSIONS.REPORTS_EXPORT]: 'Exportar Relatórios',
      [PERMISSIONS.BILLING_VIEW]: 'Visualizar Cobrança',
      [PERMISSIONS.BILLING_MANAGE]: 'Gerenciar Cobrança',
      [PERMISSIONS.SUBSCRIPTION_MANAGE]: 'Gerenciar Assinaturas',
      [PERMISSIONS.SETTINGS_VIEW]: 'Visualizar Configurações',
      [PERMISSIONS.SETTINGS_UPDATE]: 'Editar Configurações',
      [PERMISSIONS.SETTINGS_MANAGE]: 'Gerenciar Configurações',
      [PERMISSIONS.AI_USE]: 'Usar IA',
      [PERMISSIONS.AI_MANAGE]: 'Gerenciar IA',
      [PERMISSIONS.MESSAGES_SEND]: 'Enviar Mensagens',
      [PERMISSIONS.MESSAGES_READ]: 'Ler Mensagens',
      [PERMISSIONS.MESSAGES_MANAGE]: 'Gerenciar Mensagens'
    }
    return labels[permission] || permission
  }

  const togglePermission = (permission: string) => {
    setPermissions(prev => 
      prev.includes(permission) 
        ? prev.filter(p => p !== permission)
        : [...prev, permission]
    )
  }

  const toggleCategory = (categoryPermissions: string[], enabled: boolean) => {
    if (enabled) {
      setPermissions(prev => [...new Set([...prev, ...categoryPermissions])])
    } else {
      setPermissions(prev => prev.filter(p => !categoryPermissions.includes(p)))
    }
  }

  const handleSave = () => {
    onSave(permissions)
  }

  const categories = getPermissionCategories()

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <Card className="w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Shield className="h-5 w-5" />
            <span>Gerenciar Permissões</span>
          </CardTitle>
          <CardDescription>
            Configure as permissões para {user.name} ({user.role})
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* User Info */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <div className="flex items-center space-x-3">
              <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                <User className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="font-medium">{user.name}</p>
                <p className="text-sm text-gray-500">{user.email}</p>
                <Badge variant="secondary" className="mt-1">
                  {user.role}
                </Badge>
              </div>
            </div>
          </div>

          {/* Permission Categories */}
          <div className="space-y-6">
            {categories.map((category) => {
              const categoryPermissions = category.permissions
              const enabledCount = categoryPermissions.filter(p => permissions.includes(p)).length
              const allEnabled = enabledCount === categoryPermissions.length
              const someEnabled = enabledCount > 0 && enabledCount < categoryPermissions.length

              return (
                <div key={category.name} className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <category.icon className="h-5 w-5 text-gray-600" />
                      <h3 className="text-lg font-medium">{category.name}</h3>
                      <Badge variant="outline">
                        {enabledCount}/{categoryPermissions.length}
                      </Badge>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Switch
                        checked={allEnabled}
                        onCheckedChange={(checked) => toggleCategory(categoryPermissions, checked)}
                      />
                      <span className="text-sm text-gray-600">
                        {allEnabled ? 'Todas' : someEnabled ? 'Algumas' : 'Nenhuma'}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 ml-7">
                    {categoryPermissions.map((permission) => (
                      <div key={permission} className="flex items-center space-x-2">
                        <Switch
                          checked={permissions.includes(permission)}
                          onCheckedChange={() => togglePermission(permission)}
                        />
                        <label className="text-sm text-gray-700">
                          {getPermissionLabel(permission)}
                        </label>
                      </div>
                    ))}
                  </div>
                </div>
              )
            })}
          </div>

          {/* Summary */}
          <div className="bg-blue-50 p-4 rounded-lg">
            <h3 className="text-sm font-medium text-blue-900 mb-2">Resumo das Permissões</h3>
            <div className="text-sm text-blue-800">
              <p><strong>Total de permissões:</strong> {permissions.length}</p>
              <p><strong>Categorias ativas:</strong> {categories.filter(cat => 
                cat.permissions.some(p => permissions.includes(p))
              ).length}/{categories.length}</p>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end space-x-3 pt-4 border-t">
            <Button variant="outline" onClick={onCancel}>
              <X className="h-4 w-4 mr-2" />
              Cancelar
            </Button>
            <Button onClick={handleSave}>
              <Save className="h-4 w-4 mr-2" />
              Salvar Permissões
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
