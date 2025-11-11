/**
 * Componente: Plan Card
 * Card de exibição de plano com features e preço
 */

'use client'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Check, Sparkles } from 'lucide-react'
import { cn } from '@/lib/utils'

export interface PlanFeature {
  name: string
  included: boolean
  description?: string
}

export interface PlanCardProps {
  name: string
  description: string
  price: number
  currency?: string
  interval?: 'month' | 'year'
  features: PlanFeature[]
  priceId: string
  planType: string
  isPopular?: boolean
  isCurrentPlan?: boolean
  onSelect?: (priceId: string, planType: string) => void
  loading?: boolean
  ctaText?: string
}

export function PlanCard({
  name,
  description,
  price,
  currency = 'EUR',
  interval = 'month',
  features,
  priceId,
  planType,
  isPopular = false,
  isCurrentPlan = false,
  onSelect,
  loading = false,
  ctaText,
}: PlanCardProps) {
  const handleSelect = () => {
    if (onSelect && !isCurrentPlan) {
      onSelect(priceId, planType)
    }
  }

  const getButtonText = () => {
    if (ctaText) return ctaText
    if (isCurrentPlan) return 'Plano Atual'
    if (loading) return 'Carregando...'
    return 'Escolher Plano'
  }

  return (
    <Card
      className={cn(
        'relative flex flex-col',
        isPopular && 'border-primary shadow-lg scale-105',
        isCurrentPlan && 'border-green-500'
      )}
    >
      {isPopular && (
        <div className="absolute -top-4 left-0 right-0 flex justify-center">
          <Badge className="bg-primary text-primary-foreground px-4 py-1">
            <Sparkles className="h-3 w-3 mr-1" />
            Mais Popular
          </Badge>
        </div>
      )}

      {isCurrentPlan && (
        <div className="absolute -top-4 left-0 right-0 flex justify-center">
          <Badge className="bg-green-500 text-white px-4 py-1">
            <Check className="h-3 w-3 mr-1" />
            Plano Atual
          </Badge>
        </div>
      )}

      <CardHeader className="pb-4">
        <CardTitle className="text-2xl">{name}</CardTitle>
        <CardDescription className="mt-2">{description}</CardDescription>
      </CardHeader>

      <CardContent className="flex-1 space-y-6">
        {/* Preço */}
        <div className="space-y-1">
          <div className="flex items-baseline gap-1">
            <span className="text-4xl font-bold">
              {currency === 'EUR' ? '€' : currency === 'BRL' ? 'R$' : '$'}
              {price.toLocaleString('pt-BR')}
            </span>
            <span className="text-muted-foreground">/{interval === 'month' ? 'mês' : 'ano'}</span>
          </div>
          <p className="text-sm text-muted-foreground">
            Cancelamento a qualquer momento
          </p>
        </div>

        {/* Features */}
        <div className="space-y-3">
          {features.map((feature, index) => (
            <div key={index} className="flex items-start gap-2">
              <Check
                className={cn(
                  'h-5 w-5 shrink-0 mt-0.5',
                  feature.included ? 'text-green-500' : 'text-muted-foreground opacity-50'
                )}
              />
              <div className="flex-1">
                <p
                  className={cn(
                    'text-sm',
                    !feature.included && 'text-muted-foreground line-through'
                  )}
                >
                  {feature.name}
                </p>
                {feature.description && (
                  <p className="text-xs text-muted-foreground mt-0.5">{feature.description}</p>
                )}
              </div>
            </div>
          ))}
        </div>
      </CardContent>

      <CardFooter>
        <Button
          className="w-full"
          onClick={handleSelect}
          disabled={loading || isCurrentPlan}
          variant={isPopular ? 'default' : 'outline'}
          size="lg"
        >
          {getButtonText()}
        </Button>
      </CardFooter>
    </Card>
  )
}

