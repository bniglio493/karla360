'use client'

import { useState } from 'react'
import { useSubscription } from '@/hooks/use-subscription'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { 
  Users, 
  ArrowRight, 
  Building2, 
  UserCheck,
  AlertTriangle,
  CheckCircle
} from 'lucide-react'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

interface TransferUserModalProps {
  user: {
    id: string
    name: string
    email: string
    currentRole: string
    currentOrganization?: string
    currentGroup?: string
  }
  onTransfer: (transferData: any) => void
  onCancel: () => void
}

export function TransferUserModal({ user, onTransfer, onCancel }: TransferUserModalProps) {
  const { getSubscriptionType, getOrganizationId } = useSubscription()
  const [transferData, setTransferData] = useState({
    targetOrganization: '',
    targetGroup: '',
    newRole: user.currentRole,
    reason: ''
  })

  const subscriptionType = getSubscriptionType()
  const organizationId = getOrganizationId()

  const getAvailableOrganizations = () => {
    if (subscriptionType === 'BROKER') {
      return [
        { id: 'imobiliaria-central', name: 'Imobiliária Central' },
        { id: 'casa-vida', name: 'Casa & Vida' },
        { id: 'prime-realty', name: 'Prime Realty' },
        { id: 'dream-homes', name: 'Dream Homes' }
      ]
    }
    return []
  }

  const getAvailableGroups = (organizationId?: string) => {
    const groups = [
      { id: 'grupo-alpha', name: 'Grupo Alpha', organization: 'imobiliaria-central' },
      { id: 'grupo-beta', name: 'Grupo Beta', organization: 'imobiliaria-central' },
      { id: 'grupo-gamma', name: 'Grupo Gamma', organization: 'casa-vida' },
      { id: 'grupo-delta', name: 'Grupo Delta', organization: 'prime-realty' }
    ]

    if (organizationId) {
      return groups.filter(group => group.organization === organizationId)
    }
    return groups
  }

  const getAvailableRoles = () => {
    switch (subscriptionType) {
      case 'BROKER':
        return [
          { value: 'IMOBILIARIA_OWNER', label: 'Proprietário de Imobiliária' },
          { value: 'LEADERSHIP_GROUP', label: 'Líder de Grupo' },
          { value: 'CORRETOR', label: 'Corretor' }
        ]
      case 'IMOBILIARIA':
        return [
          { value: 'LEADERSHIP_GROUP', label: 'Líder de Grupo' },
          { value: 'CORRETOR', label: 'Corretor' }
        ]
      default:
        return []
    }
  }

  const handleTransfer = () => {
    onTransfer({
      userId: user.id,
      ...transferData
    })
  }

  const availableOrganizations = getAvailableOrganizations()
  const availableGroups = getAvailableGroups(transferData.targetOrganization)
  const availableRoles = getAvailableRoles()

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <Card className="w-full max-w-2xl">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Users className="h-5 w-5" />
            <span>Transferir Usuário</span>
          </CardTitle>
          <CardDescription>
            Mova o usuário para uma nova organização ou grupo
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Current User Info */}
          <div className="bg-blue-50 p-4 rounded-lg">
            <h3 className="text-sm font-medium text-blue-900 mb-2">Usuário Atual</h3>
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-blue-900">{user.name}</p>
                <p className="text-sm text-blue-700">{user.email}</p>
              </div>
              <div className="text-right">
                <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                  {user.currentRole}
                </Badge>
                {user.currentOrganization && (
                  <p className="text-xs text-blue-600 mt-1">{user.currentOrganization}</p>
                )}
                {user.currentGroup && (
                  <p className="text-xs text-blue-600">{user.currentGroup}</p>
                )}
              </div>
            </div>
          </div>

          {/* Transfer Options */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium">Destino da Transferência</h3>
            
            {/* Organization Selection (only for broker) */}
            {subscriptionType === 'BROKER' && (
              <div className="space-y-2">
                <label className="text-sm font-medium">Nova Imobiliária</label>
                <Select 
                  value={transferData.targetOrganization} 
                  onValueChange={(value) => setTransferData(prev => ({ ...prev, targetOrganization: value, targetGroup: '' }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione a imobiliária de destino" />
                  </SelectTrigger>
                  <SelectContent>
                    {availableOrganizations.map((org) => (
                      <SelectItem key={org.id} value={org.id}>
                        <div className="flex items-center space-x-2">
                          <Building2 className="h-4 w-4" />
                          <span>{org.name}</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {/* Group Selection */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Novo Grupo</label>
              <Select 
                value={transferData.targetGroup} 
                onValueChange={(value) => setTransferData(prev => ({ ...prev, targetGroup: value }))}
                disabled={!transferData.targetOrganization && subscriptionType === 'BROKER'}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione o grupo de destino" />
                </SelectTrigger>
                <SelectContent>
                  {availableGroups.map((group) => (
                    <SelectItem key={group.id} value={group.id}>
                      <div className="flex items-center space-x-2">
                        <UserCheck className="h-4 w-4" />
                        <span>{group.name}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Role Selection */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Nova Função</label>
              <Select 
                value={transferData.newRole} 
                onValueChange={(value) => setTransferData(prev => ({ ...prev, newRole: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione a nova função" />
                </SelectTrigger>
                <SelectContent>
                  {availableRoles.map((role) => (
                    <SelectItem key={role.value} value={role.value}>
                      {role.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Reason */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Motivo da Transferência</label>
              <textarea
                value={transferData.reason}
                onChange={(e) => setTransferData(prev => ({ ...prev, reason: e.target.value }))}
                placeholder="Descreva o motivo da transferência..."
                className="w-full p-3 border border-gray-300 rounded-md resize-none"
                rows={3}
              />
            </div>
          </div>

          {/* Transfer Preview */}
          <div className="bg-green-50 p-4 rounded-lg">
            <h3 className="text-sm font-medium text-green-900 mb-2">Resumo da Transferência</h3>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <div className="text-sm text-green-700">
                  <p><strong>De:</strong> {user.currentOrganization || 'N/A'} - {user.currentGroup || 'N/A'}</p>
                  <p><strong>Para:</strong> {transferData.targetOrganization || 'N/A'} - {transferData.targetGroup || 'N/A'}</p>
                </div>
              </div>
              <ArrowRight className="h-5 w-5 text-green-600" />
            </div>
          </div>

          {/* Warning */}
          <div className="bg-yellow-50 p-4 rounded-lg">
            <div className="flex items-start space-x-2">
              <AlertTriangle className="h-5 w-5 text-yellow-600 mt-0.5" />
              <div className="text-sm text-yellow-800">
                <p className="font-medium">Atenção:</p>
                <p>Esta ação irá transferir o usuário para a nova organização/grupo. O usuário perderá acesso aos dados da organização/grupo atual.</p>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end space-x-3 pt-4 border-t">
            <Button variant="outline" onClick={onCancel}>
              Cancelar
            </Button>
            <Button 
              onClick={handleTransfer}
              disabled={!transferData.targetGroup || (!transferData.targetOrganization && subscriptionType === 'BROKER')}
            >
              <CheckCircle className="h-4 w-4 mr-2" />
              Confirmar Transferência
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
