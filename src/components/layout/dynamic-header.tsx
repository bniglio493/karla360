'use client'

import { useSubscription } from '@/hooks/use-subscription'
import { BrokerHeader } from './broker-header'
import { ImobiliariaHeader } from './imobiliaria-header'
import { LeadershipHeader } from './leadership-header'
import { Header } from './header' // Original header for corretor

export function DynamicHeader() {
  const { getSubscriptionType, loading } = useSubscription()

  if (loading) {
    return (
      <header className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="animate-pulse">
            <div className="h-8 w-48 bg-gray-200 rounded"></div>
          </div>
          <div className="animate-pulse">
            <div className="h-8 w-32 bg-gray-200 rounded"></div>
          </div>
        </div>
      </header>
    )
  }

  const subscriptionType = getSubscriptionType()

  switch (subscriptionType) {
    case 'BROKER':
      return <BrokerHeader />
    case 'IMOBILIARIA':
      return <ImobiliariaHeader />
    case 'CORRETOR':
      return <Header />
    default:
      // Fallback to original header for backward compatibility
      return <Header />
  }
}
