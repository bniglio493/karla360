'use client'

import { useSubscription } from '@/hooks/use-subscription'
import { BrokerSidebar } from './broker-sidebar'
import { ImobiliariaSidebar } from './imobiliaria-sidebar'
import { LeadershipSidebar } from './leadership-sidebar'
import { Sidebar } from './sidebar' // Original sidebar for corretor

export function DynamicSidebar() {
  const { getSubscriptionType, loading } = useSubscription()

  if (loading) {
    return (
      <div className="w-64 bg-white border-r border-gray-200 h-full">
        <div className="p-6">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded mb-4"></div>
            <div className="space-y-2">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="h-10 bg-gray-200 rounded"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    )
  }

  const subscriptionType = getSubscriptionType()

  switch (subscriptionType) {
    case 'BROKER':
      return <BrokerSidebar />
    case 'IMOBILIARIA':
      return <ImobiliariaSidebar />
    case 'CORRETOR':
      return <Sidebar />
    default:
      // Fallback to original sidebar for backward compatibility
      return <Sidebar />
  }
}
