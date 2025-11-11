'use client'

import { useState, useEffect } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { X, Plus, Users, Building, Home, Star, TrendingUp } from 'lucide-react'
import { LeadershipGroup } from '@/lib/supabase/groups'
import { toast } from 'react-hot-toast'

interface GroupModalProps {
  isOpen: boolean
  onClose: () => void
  onSave: (groupData: Omit<LeadershipGroup, 'id' | 'created_at' | 'updated_at'>) => Promise<void>
  group?: LeadershipGroup | null
  availableUsers?: any[]
}

const ICON_OPTIONS = [
  { value: 'users', label: 'Usuários', icon: Users },
  { value: 'building', label: 'Prédio', icon: Building },
  { value: 'home', label: 'Casa', icon: Home },
  { value: 'star', label: 'Estrela', icon: Star },
  { value: 'trending-up', label: 'Crescimento', icon: TrendingUp }
]

const COLOR_OPTIONS = [
  { value: '#3B82F6', label: 'Azul', color: '#3B82F6' },
  { value: '#10B981', label: 'Verde', color: '#10B981' },
  { value: '#8B5CF6', label: 'Roxo', color: '#8B5CF6' },
  { value: '#F59E0B', label: 'Amarelo', color: '#F59E0B' },
  { value: '#EF4444', label: 'Vermelho', color: '#EF4444' },
  { value: '#06B6D4', label: 'Ciano', color: '#06B6D4' }
]

export function GroupModal({ isOpen, onClose, onSave, group, availableUsers = [] }: GroupModalProps) {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    leader_id: '',
    leader_name: '',
    leader_email: '',
    max_agents: 10,
    color: '#3B82F6',
    icon: 'users',
    status: 'active' as 'active' | 'inactive' | 'trial'
  })
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (group) {
      setFormData({
        name: group.name,
        description: group.description,
        leader_id: group.leader_id,
        leader_name: group.leader_name,
        leader_email: group.leader_email,
        max_agents: group.max_agents,
        color: group.color,
        icon: group.icon,
        status: group.status
      })
    } else {
      setFormData({
        name: '',
        description: '',
        leader_id: '',
        leader_name: '',
        leader_email: '',
        max_agents: 10,
        color: '#3B82F6',
        icon: 'users',
        status: 'active'
      })
    }
  }, [group])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!formData.name.trim()) {
      toast.error('Nome do grupo é obrigatório')
      return
    }

    if (!formData.leader_id) {
      toast.error('Líder do grupo é obrigatório')
      return
    }

    try {
      setLoading(true)
      await onSave(formData)
      onClose()
    } catch (error) {
      console.error('Erro ao salvar grupo:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleLeaderChange = (userId: string) => {
    const selectedUser = availableUsers.find(user => user.id === userId)
    if (selectedUser) {
      setFormData(prev => ({
        ...prev,
        leader_id: userId,
        leader_name: selectedUser.name,
        leader_email: selectedUser.email
      }))
    }
  }

  const selectedIcon = ICON_OPTIONS.find(option => option.value === formData.icon)
  const selectedColor = COLOR_OPTIONS.find(option => option.value === formData.color)

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            {selectedIcon && <selectedIcon.icon className="h-5 w-5" style={{ color: formData.color }} />}
            <span>{group ? 'Editar Grupo' : 'Novo Grupo de Liderança'}</span>
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">Nome do Grupo *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                placeholder="Ex: Grupo Alpha"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="leader">Líder do Grupo *</Label>
              <Select value={formData.leader_id} onValueChange={handleLeaderChange}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione um líder" />
                </SelectTrigger>
                <SelectContent>
                  {availableUsers.map(user => (
                    <SelectItem key={user.id} value={user.id}>
                      <div className="flex items-center space-x-2">
                        <span>{user.name}</span>
                        <span className="text-sm text-gray-500">({user.email})</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Descrição</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              placeholder="Descreva o foco e objetivos do grupo..."
              rows={3}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="max_agents">Máximo de Agentes</Label>
              <Input
                id="max_agents"
                type="number"
                min="1"
                max="50"
                value={formData.max_agents}
                onChange={(e) => setFormData(prev => ({ ...prev, max_agents: parseInt(e.target.value) || 10 }))}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="icon">Ícone</Label>
              <Select value={formData.icon} onValueChange={(value) => setFormData(prev => ({ ...prev, icon: value }))}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ICON_OPTIONS.map(option => (
                    <SelectItem key={option.value} value={option.value}>
                      <div className="flex items-center space-x-2">
                        <option.icon className="h-4 w-4" />
                        <span>{option.label}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <Select value={formData.status} onValueChange={(value) => setFormData(prev => ({ ...prev, status: value as any }))}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Ativo</SelectItem>
                  <SelectItem value="inactive">Inativo</SelectItem>
                  <SelectItem value="trial">Trial</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Cor do Grupo</Label>
            <div className="flex flex-wrap gap-2">
              {COLOR_OPTIONS.map(option => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setFormData(prev => ({ ...prev, color: option.value }))}
                  className={`w-8 h-8 rounded-full border-2 ${
                    formData.color === option.value ? 'border-gray-900' : 'border-gray-300'
                  }`}
                  style={{ backgroundColor: option.color }}
                  title={option.label}
                />
              ))}
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Salvando...' : group ? 'Atualizar' : 'Criar Grupo'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
