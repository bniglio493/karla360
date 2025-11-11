/**
 * Componente: Subscription Manager
 * Gerenciar subscription do Stripe
 */

'use client'

import { useState } from 'react'
import { useSubscription } from '@/hooks/use-subscription'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Loader2,
  CreditCard,
  Calendar,
  AlertCircle,
  CheckCircle2,
  XCircle,
} from 'lucide-react'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'

export function SubscriptionManager() {
  const {
    subscription,
    loading,
    error,
    hasActiveSubscription,
    cancelSubscription,
    reactivateSubscription,
  } = useSubscription()

  const [isProcessing, setIsProcessing] = useState(false)

  const handleCancel = async () => {
    if (!subscription) return

    if (
      !window.confirm(
        'Tem certeza que deseja cancelar sua assinatura? Você terá acesso até o fim do período atual.'
      )
    ) {
      return
    }

    try {
      setIsProcessing(true)
      await cancelSubscription(subscription.stripe_subscription_id)
    } catch (err) {
      console.error('Erro ao cancelar:', err)
    } finally {
      setIsProcessing(false)
    }
  }

  const handleReactivate = async () => {
    if (!subscription) return

    try {
      setIsProcessing(true)
      await reactivateSubscription(subscription.stripe_subscription_id)
    } catch (err) {
      console.error('Erro ao reativar:', err)
    } finally {
      setIsProcessing(false)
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
          <div className="flex items-center gap-2 text-sm text-red-600">
            <AlertCircle className="h-4 w-4" />
            Erro: {error}
          </div>
        </CardContent>
      </Card>
    )
  }

  if (!hasActiveSubscription || !subscription) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Assinatura</CardTitle>
          <CardDescription>Você não possui uma assinatura ativa</CardDescription>
        </CardHeader>
        <CardContent>
          <Button className="w-full">Escolher Plano</Button>
        </CardContent>
      </Card>
    )
  }

  const getStatusBadge = () => {
    switch (subscription.status) {
      case 'active':
        return (
          <Badge variant="outline" className="text-green-600">
            <CheckCircle2 className="h-3 w-3 mr-1" />
            Ativa
          </Badge>
        )
      case 'trialing':
        return (
          <Badge variant="outline" className="text-blue-600">
            <Calendar className="h-3 w-3 mr-1" />
            Período de Teste
          </Badge>
        )
      case 'past_due':
        return (
          <Badge variant="outline" className="text-orange-600">
            <AlertCircle className="h-3 w-3 mr-1" />
            Pagamento Pendente
          </Badge>
        )
      case 'canceled':
        return (
          <Badge variant="outline" className="text-red-600">
            <XCircle className="h-3 w-3 mr-1" />
            Cancelada
          </Badge>
        )
      default:
        return <Badge variant="outline">{subscription.status}</Badge>
    }
  }

  const getPlanName = () => {
    const type = subscription.plan_type
    if (type.includes('CORRETOR_BASIC')) return 'Corretor Básico'
    if (type.includes('CORRETOR_PRO')) return 'Corretor Pro'
    if (type.includes('CORRETOR_PREMIUM')) return 'Corretor Premium'
    if (type.includes('IMOBILIARIA_STARTER')) return 'Imobiliária Starter'
    if (type.includes('IMOBILIARIA_GROWTH')) return 'Imobiliária Growth'
    if (type.includes('IMOBILIARIA_ENTERPRISE')) return 'Imobiliária Enterprise'
    if (type.includes('BROKER_STANDARD')) return 'Broker Standard'
    if (type.includes('BROKER_PROFESSIONAL')) return 'Broker Professional'
    if (type.includes('BROKER_ENTERPRISE')) return 'Broker Enterprise'
    return type
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Sua Assinatura</CardTitle>
            <CardDescription>{getPlanName()}</CardDescription>
          </div>
          {getStatusBadge()}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center gap-3">
          <CreditCard className="h-4 w-4 text-muted-foreground" />
          <div className="flex-1">
            <div className="text-sm font-medium">Tipo de Plano</div>
            <div className="text-sm text-muted-foreground">{getPlanName()}</div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Calendar className="h-4 w-4 text-muted-foreground" />
          <div className="flex-1">
            <div className="text-sm font-medium">Período Atual</div>
            <div className="text-sm text-muted-foreground">
              {format(new Date(subscription.current_period_start), 'dd MMM yyyy', {
                locale: ptBR,
              })}{' '}
              até{' '}
              {format(new Date(subscription.current_period_end), 'dd MMM yyyy', {
                locale: ptBR,
              })}
            </div>
          </div>
        </div>

        {subscription.cancel_at_period_end && (
          <div className="rounded-lg bg-orange-50 p-3 border border-orange-200">
            <div className="flex items-start gap-2">
              <AlertCircle className="h-4 w-4 text-orange-600 mt-0.5" />
              <div className="text-sm text-orange-900">
                <div className="font-medium mb-1">Assinatura será cancelada</div>
                <div>
                  Você terá acesso até{' '}
                  {format(new Date(subscription.current_period_end), 'dd MMM yyyy', {
                    locale: ptBR,
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="pt-2 space-y-2">
          {subscription.cancel_at_period_end ? (
            <Button
              variant="default"
              onClick={handleReactivate}
              disabled={isProcessing}
              className="w-full"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Processando...
                </>
              ) : (
                'Reativar Assinatura'
              )}
            </Button>
          ) : (
            <>
              <Button variant="outline" className="w-full">
                Alterar Plano
              </Button>
              <Button
                variant="outline"
                onClick={handleCancel}
                disabled={isProcessing}
                className="w-full text-red-600 hover:text-red-700"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Processando...
                  </>
                ) : (
                  'Cancelar Assinatura'
                )}
              </Button>
            </>
          )}
        </div>

        <div className="pt-2 border-t">
          <div className="text-xs text-muted-foreground">
            Subscription ID: <span className="font-mono">{subscription.stripe_subscription_id}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

