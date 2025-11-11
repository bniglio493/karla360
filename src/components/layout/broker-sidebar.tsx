'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useSubscription } from '@/hooks/use-subscription'
import { cn } from '@/lib/utils'
import { 
  Home, 
  Building2, 
  Users, 
  BarChart3, 
  FileText, 
  Settings, 
  CreditCard,
  Crown,
  ChevronDown,
  Plus
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible'

const brokerNavigation = [
  {
    name: 'Dashboard',
    href: '/dashboard/broker',
    icon: Home,
  },
  {
    name: 'Imobiliárias',
    href: '/dashboard/broker/organizations',
    icon: Building2,
    children: [
      { name: 'Todas as Imobiliárias', href: '/dashboard/broker/organizations' },
      { name: 'Adicionar Imobiliária', href: '/dashboard/broker/organizations/new' },
      { name: 'Relatórios por Imobiliária', href: '/dashboard/broker/organizations/reports' },
    ]
  },
  {
    name: 'Usuários',
    href: '/dashboard/broker/users',
    icon: Users,
    children: [
      { name: 'Todos os Usuários', href: '/dashboard/broker/users' },
      { name: 'Líderes de Grupos', href: '/dashboard/broker/users/leaders' },
      { name: 'Corretores', href: '/dashboard/broker/users/agents' },
    ]
  },
  {
    name: 'Analytics',
    href: '/dashboard/broker/analytics',
    icon: BarChart3,
    children: [
      { name: 'Visão Geral', href: '/dashboard/broker/analytics' },
      { name: 'Por Imobiliária', href: '/dashboard/broker/analytics/organizations' },
      { name: 'Performance', href: '/dashboard/broker/analytics/performance' },
      { name: 'Receita', href: '/dashboard/broker/analytics/revenue' },
    ]
  },
  {
    name: 'Relatórios',
    href: '/dashboard/broker/reports',
    icon: FileText,
    children: [
      { name: 'Consolidados', href: '/dashboard/broker/reports/consolidated' },
      { name: 'Por Imobiliária', href: '/dashboard/broker/reports/organizations' },
      { name: 'Financeiros', href: '/dashboard/broker/reports/financial' },
      { name: 'Exportar', href: '/dashboard/broker/reports/export' },
    ]
  },
  {
    name: 'Cobrança',
    href: '/dashboard/broker/billing',
    icon: CreditCard,
  },
  {
    name: 'Configurações',
    href: '/dashboard/broker/settings',
    icon: Settings,
  },
]

export function BrokerSidebar() {
  const pathname = usePathname()
  const { isBroker, canManageOrganizations, canViewConsolidatedReports } = useSubscription()
  const [openItems, setOpenItems] = useState<string[]>([])

  const toggleItem = (itemName: string) => {
    setOpenItems(prev => 
      prev.includes(itemName) 
        ? prev.filter(item => item !== itemName)
        : [...prev, itemName]
    )
  }

  return (
    <div className="w-64 bg-white border-r border-gray-200 h-full">
      <div className="p-6">
        <div className="flex items-center space-x-2 mb-6">
          <Crown className="h-8 w-8 text-blue-600" />
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Broker Console</h2>
            <p className="text-sm text-gray-500">Gestão Premium</p>
          </div>
        </div>

        <nav className="space-y-2">
          {brokerNavigation.map((item) => {
            const isActive = pathname === item.href
            const hasChildren = item.children && item.children.length > 0
            const isOpen = openItems.includes(item.name)

            return (
              <div key={item.name}>
                {hasChildren ? (
                  <Collapsible open={isOpen} onOpenChange={() => toggleItem(item.name)}>
                    <CollapsibleTrigger asChild>
                      <Button
                        variant={isActive ? "default" : "ghost"}
                        className={cn(
                          "w-full justify-start text-left",
                          isActive && "bg-blue-100 text-blue-700"
                        )}
                      >
                        <item.icon className="h-4 w-4 mr-3" />
                        {item.name}
                        <ChevronDown className={cn(
                          "h-4 w-4 ml-auto transition-transform",
                          isOpen && "rotate-180"
                        )} />
                      </Button>
                    </CollapsibleTrigger>
                    <CollapsibleContent className="space-y-1 ml-4 mt-1">
                      {item.children.map((child) => (
                        <Link
                          key={child.name}
                          href={child.href}
                          className={cn(
                            "flex items-center px-3 py-2 text-sm rounded-md transition-colors",
                            pathname === child.href
                              ? "bg-blue-50 text-blue-700 font-medium"
                              : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                          )}
                        >
                          {child.name}
                        </Link>
                      ))}
                    </CollapsibleContent>
                  </Collapsible>
                ) : (
                  <Link
                    href={item.href}
                    className={cn(
                      "flex items-center px-3 py-2 text-sm rounded-md transition-colors",
                      isActive
                        ? "bg-blue-100 text-blue-700 font-medium"
                        : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                    )}
                  >
                    <item.icon className="h-4 w-4 mr-3" />
                    {item.name}
                  </Link>
                )}
              </div>
            )
          })}
        </nav>

        {/* Quick Actions */}
        <div className="mt-8 pt-6 border-t border-gray-200">
          <h3 className="text-sm font-medium text-gray-900 mb-3">Ações Rápidas</h3>
          <div className="space-y-2">
            <Button size="sm" className="w-full justify-start" variant="outline">
              <Plus className="h-4 w-4 mr-2" />
              Nova Imobiliária
            </Button>
            <Button size="sm" className="w-full justify-start" variant="outline">
              <Plus className="h-4 w-4 mr-2" />
              Adicionar Usuário
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
