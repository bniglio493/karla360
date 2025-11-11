'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { 
  Check, 
  X, 
  Crown, 
  Building2, 
  Users, 
  User,
  DollarSign,
  Calendar,
  Zap,
  Shield,
  BarChart3,
  Settings,
  ArrowRight,
  Star
} from 'lucide-react'

interface SubscriptionCardProps {
  subscription: {
    id: string
    name: string
    description: string
    price: number
    billingCycle: 'monthly' | 'yearly'
    features: string[]
    limits: {
      organizations?: number
      users?: number
      groups?: number
      leads?: number
      properties?: number
      reports?: number
    }
    isPopular?: boolean
    isCurrent?: boolean
    icon: 'broker' | 'imobiliaria' | 'corretor'
  }
  onSelect: (subscriptionId: string) => void
  onUpgrade?: (subscriptionId: string) => void
}

export function SubscriptionCard({ subscription, onSelect, onUpgrade }: SubscriptionCardProps) {
  const [isHovered, setIsHovered] = useState(false)

  const getIcon = () => {
    switch (subscription.icon) {
      case 'broker':
        return <Crown className="h-8 w-8 text-yellow-600" />
      case 'imobiliaria':
        return <Building2 className="h-8 w-8 text-green-600" />
      case 'corretor':
        return <User className="h-8 w-8 text-blue-600" />
      default:
        return <Star className="h-8 w-8 text-gray-600" />
    }
  }

  const getIconColor = () => {
    switch (subscription.icon) {
      case 'broker':
        return 'bg-yellow-100'
      case 'imobiliaria':
        return 'bg-green-100'
      case 'corretor':
        return 'bg-blue-100'
      default:
        return 'bg-gray-100'
    }
  }

  const getPriceDisplay = () => {
    const monthlyPrice = subscription.billingCycle === 'yearly' 
      ? subscription.price / 12 
      : subscription.price
    
    return {
      monthly: monthlyPrice,
      yearly: subscription.price,
      display: subscription.billingCycle === 'yearly' 
        ? `R$ ${(subscription.price / 12).toFixed(0)}/mês`
        : `R$ ${subscription.price}/mês`
    }
  }

  const getFeatureIcon = (feature: string) => {
    if (feature.includes('Organizações') || feature.includes('Imobiliárias')) return <Building2 className="h-4 w-4" />
    if (feature.includes('Usuários') || feature.includes('Corretores')) return <Users className="h-4 w-4" />
    if (feature.includes('Leads')) return <Zap className="h-4 w-4" />
    if (feature.includes('Relatórios') || feature.includes('Analytics')) return <BarChart3 className="h-4 w-4" />
    if (feature.includes('Permissões') || feature.includes('Segurança')) return <Shield className="h-4 w-4" />
    if (feature.includes('Configurações')) return <Settings className="h-4 w-4" />
    return <Check className="h-4 w-4" />
  }

  const priceInfo = getPriceDisplay()

  return (
    <Card 
      className={`relative transition-all duration-200 ${
        subscription.isCurrent 
          ? 'ring-2 ring-blue-500 bg-blue-50' 
          : subscription.isPopular 
            ? 'ring-2 ring-yellow-500 bg-yellow-50' 
            : 'hover:shadow-lg'
      } ${isHovered ? 'scale-105' : ''}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {subscription.isPopular && (
        <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
          <Badge className="bg-yellow-500 text-white px-4 py-1">
            <Star className="h-3 w-3 mr-1" />
            Mais Popular
          </Badge>
        </div>
      )}

      {subscription.isCurrent && (
        <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
          <Badge className="bg-blue-500 text-white px-4 py-1">
            <Check className="h-3 w-3 mr-1" />
            Plano Atual
          </Badge>
        </div>
      )}

      <CardHeader className="text-center pb-4">
        <div className={`mx-auto w-16 h-16 rounded-full ${getIconColor()} flex items-center justify-center mb-4`}>
          {getIcon()}
        </div>
        <CardTitle className="text-2xl font-bold">{subscription.name}</CardTitle>
        <CardDescription className="text-gray-600">
          {subscription.description}
        </CardDescription>
        <div className="mt-4">
          <div className="text-4xl font-bold text-gray-900">
            {priceInfo.display}
          </div>
          {subscription.billingCycle === 'yearly' && (
            <div className="text-sm text-gray-500 mt-1">
              R$ {subscription.price.toLocaleString()}/ano
            </div>
          )}
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Features */}
        <div className="space-y-3">
          <h4 className="font-medium text-gray-900">Recursos Incluídos</h4>
          <div className="space-y-2">
            {subscription.features.map((feature, index) => (
              <div key={index} className="flex items-center space-x-3">
                <div className="text-green-600">
                  {getFeatureIcon(feature)}
                </div>
                <span className="text-sm text-gray-700">{feature}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Limits */}
        <div className="space-y-3">
          <h4 className="font-medium text-gray-900">Limites</h4>
          <div className="grid grid-cols-2 gap-2 text-sm">
            {subscription.limits.organizations && (
              <div className="flex items-center space-x-2">
                <Building2 className="h-4 w-4 text-gray-400" />
                <span>{subscription.limits.organizations} Imobiliárias</span>
              </div>
            )}
            {subscription.limits.users && (
              <div className="flex items-center space-x-2">
                <Users className="h-4 w-4 text-gray-400" />
                <span>{subscription.limits.users} Usuários</span>
              </div>
            )}
            {subscription.limits.groups && (
              <div className="flex items-center space-x-2">
                <Users className="h-4 w-4 text-gray-400" />
                <span>{subscription.limits.groups} Grupos</span>
              </div>
            )}
            {subscription.limits.leads && (
              <div className="flex items-center space-x-2">
                <Zap className="h-4 w-4 text-gray-400" />
                <span>{subscription.limits.leads} Leads/mês</span>
              </div>
            )}
            {subscription.limits.properties && (
              <div className="flex items-center space-x-2">
                <Building2 className="h-4 w-4 text-gray-400" />
                <span>{subscription.limits.properties} Propriedades</span>
              </div>
            )}
            {subscription.limits.reports && (
              <div className="flex items-center space-x-2">
                <BarChart3 className="h-4 w-4 text-gray-400" />
                <span>{subscription.limits.reports} Relatórios</span>
              </div>
            )}
          </div>
        </div>

        {/* Action Button */}
        <div className="pt-4">
          {subscription.isCurrent ? (
            <Button 
              variant="outline" 
              className="w-full"
              disabled
            >
              <Check className="h-4 w-4 mr-2" />
              Plano Atual
            </Button>
          ) : subscription.isPopular ? (
            <Button 
              className="w-full bg-yellow-500 hover:bg-yellow-600"
              onClick={() => onSelect(subscription.id)}
            >
              <ArrowRight className="h-4 w-4 mr-2" />
              Escolher Plano
            </Button>
          ) : (
            <Button 
              variant="outline" 
              className="w-full"
              onClick={() => onSelect(subscription.id)}
            >
              <ArrowRight className="h-4 w-4 mr-2" />
              Escolher Plano
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
