/**
 * Componente: Customer Info
 * Exibir e gerenciar informações do customer do Stripe
 */

'use client'

import { useState } from 'react'
import { useStripeCustomer } from '@/hooks/use-stripe-customer'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Loader2, User, Mail, Phone, Calendar } from 'lucide-react'

export function CustomerInfo() {
  const { customer, loading, error, hasCustomer, createCustomer, updateCustomer } =
    useStripeCustomer()

  const [isEditing, setIsEditing] = useState(false)
  const [formData, setFormData] = useState({
    name: customer?.name || '',
    email: customer?.email || '',
    phone: customer?.phone || '',
  })

  const handleCreate = async () => {
    try {
      await createCustomer(formData)
      setIsEditing(false)
    } catch (err) {
      console.error('Erro ao criar customer:', err)
    }
  }

  const handleUpdate = async () => {
    try {
      await updateCustomer(formData)
      setIsEditing(false)
    } catch (err) {
      console.error('Erro ao atualizar customer:', err)
    }
  }

  if (loading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-8">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </CardContent>
      </Card>
    )
  }

  if (error) {
    return (
      <Card>
        <CardContent className="py-4">
          <div className="text-sm text-red-600">Erro: {error}</div>
        </CardContent>
      </Card>
    )
  }

  if (!hasCustomer) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Configurar Billing</CardTitle>
          <CardDescription>
            Crie seu perfil de cobrança para gerenciar assinaturas
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Nome</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="Seu nome"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              placeholder="seu@email.com"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="phone">Telefone (opcional)</Label>
            <Input
              id="phone"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              placeholder="+351 123 456 789"
            />
          </div>

          <Button onClick={handleCreate} className="w-full">
            Criar Perfil de Cobrança
          </Button>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Perfil de Cobrança</CardTitle>
            <CardDescription>Informações do Stripe Customer</CardDescription>
          </div>
          <Badge variant="outline" className="text-green-600">
            Ativo
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {!isEditing ? (
          <>
            {customer?.name && (
              <div className="flex items-center gap-3">
                <User className="h-4 w-4 text-muted-foreground" />
                <div>
                  <div className="text-sm font-medium">Nome</div>
                  <div className="text-sm text-muted-foreground">{customer.name}</div>
                </div>
              </div>
            )}

            {customer?.email && (
              <div className="flex items-center gap-3">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <div>
                  <div className="text-sm font-medium">Email</div>
                  <div className="text-sm text-muted-foreground">{customer.email}</div>
                </div>
              </div>
            )}

            {customer?.phone && (
              <div className="flex items-center gap-3">
                <Phone className="h-4 w-4 text-muted-foreground" />
                <div>
                  <div className="text-sm font-medium">Telefone</div>
                  <div className="text-sm text-muted-foreground">{customer.phone}</div>
                </div>
              </div>
            )}

            <div className="flex items-center gap-3">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <div>
                <div className="text-sm font-medium">Customer ID</div>
                <div className="text-sm text-muted-foreground font-mono">{customer?.id}</div>
              </div>
            </div>

            <Button
              variant="outline"
              onClick={() => {
                setFormData({
                  name: customer?.name || '',
                  email: customer?.email || '',
                  phone: customer?.phone || '',
                })
                setIsEditing(true)
              }}
              className="w-full"
            >
              Editar Informações
            </Button>
          </>
        ) : (
          <>
            <div className="space-y-2">
              <Label htmlFor="edit-name">Nome</Label>
              <Input
                id="edit-name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-email">Email</Label>
              <Input
                id="edit-email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-phone">Telefone</Label>
              <Input
                id="edit-phone"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              />
            </div>

            <div className="flex gap-2">
              <Button onClick={handleUpdate} className="flex-1">
                Salvar
              </Button>
              <Button
                variant="outline"
                onClick={() => setIsEditing(false)}
                className="flex-1"
              >
                Cancelar
              </Button>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  )
}

