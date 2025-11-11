'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useSubscription } from '@/hooks/use-subscription'
import { cn } from '@/lib/utils'
import { 
  Home, 
  Users, 
  BarChart3, 
  FileText, 
  Settings, 
  UserPlus,
  ChevronDown,
  Plus,
  Trophy
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible'

const leadershipNavigation = [
  {
    name: 'Dashboard',
    href: '/dashboard/leadership',
    icon: Home,
  },
  {
    name: 'Meus Corretores',
    href: '/dashboard/leadership/agents',
    icon: Users,
    children: [
      { name: 'Todos os Corretores', href: '/dashboard/leadership/agents' },
      { name: 'Adicionar Corretor', href: '/dashboard/leadership/agents/new' },
      { name: 'Ranking', href: '/dashboard/leadership/agents/ranking' },
    ]
  },
  {
    name: 'Leads do Grupo',
    href: '/dashboard/leadership/leads',
    icon: UserPlus,
  },
  {
    name: 'Propriedades',
    href: '/dashboard/leadership/properties',
    icon: UserPlus,
  },
  {
    name: 'Performance',
    href: '/dashboard/leadership/performance',
    icon: BarChart3,
    children: [
      { name: 'Visão Geral', href: '/dashboard/leadership/performance' },
      { name: 'Por Corretor', href: '/dashboard/leadership/performance/agents' },
      { name: 'Métricas', href: '/dashboard/leadership/performance/metrics' },
    ]
  },
  {
    name: 'Relatórios',
    href: '/dashboard/leadership/reports',
    icon: FileText,
    children: [
      { name: 'Do Grupo', href: '/dashboard/leadership/reports/group' },
      { name: 'Por Corretor', href: '/dashboard/leadership/reports/agents' },
      { name: 'Exportar', href: '/dashboard/leadership/reports/export' },
    ]
  },
  {
    name: 'Configurações',
    href: '/dashboard/leadership/settings',
    icon: Settings,
  },
]

export function LeadershipSidebar() {
  const pathname = usePathname()
  const { isLeadership, canManageUsers } = useSubscription()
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
          <Users className="h-8 w-8 text-purple-600" />
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Grupo Alpha</h2>
            <p className="text-sm text-gray-500">Liderança</p>
          </div>
        </div>

        <nav className="space-y-2">
          {leadershipNavigation.map((item) => {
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
                          isActive && "bg-purple-100 text-purple-700"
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
                              ? "bg-purple-50 text-purple-700 font-medium"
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
                        ? "bg-purple-100 text-purple-700 font-medium"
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
              Adicionar Corretor
            </Button>
            <Button size="sm" className="w-full justify-start" variant="outline">
              <Trophy className="h-4 w-4 mr-2" />
              Ver Ranking
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
