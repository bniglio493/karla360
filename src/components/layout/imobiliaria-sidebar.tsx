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
  Building,
  ChevronDown,
  Plus,
  UserPlus
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible'

const imobiliariaNavigation = [
  {
    name: 'Dashboard',
    href: '/dashboard/imobiliaria',
    icon: Home,
  },
  {
    name: 'Grupos de Liderança',
    href: '/dashboard/imobiliaria/groups',
    icon: Users,
    children: [
      { name: 'Todos os Grupos', href: '/dashboard/imobiliaria/groups' },
      { name: 'Criar Grupo', href: '/dashboard/imobiliaria/groups/new' },
      { name: 'Líderes', href: '/dashboard/imobiliaria/groups/leaders' },
    ]
  },
  {
    name: 'Corretores',
    href: '/dashboard/imobiliaria/agents',
    icon: UserPlus,
    children: [
      { name: 'Todos os Corretores', href: '/dashboard/imobiliaria/agents' },
      { name: 'Adicionar Corretor', href: '/dashboard/imobiliaria/agents/new' },
      { name: 'Por Grupo', href: '/dashboard/imobiliaria/agents/by-group' },
    ]
  },
  {
    name: 'Leads',
    href: '/dashboard/imobiliaria/leads',
    icon: Building,
  },
  {
    name: 'Propriedades',
    href: '/dashboard/imobiliaria/properties',
    icon: Building,
  },
  {
    name: 'Analytics',
    href: '/dashboard/imobiliaria/analytics',
    icon: BarChart3,
    children: [
      { name: 'Visão Geral', href: '/dashboard/imobiliaria/analytics' },
      { name: 'Por Grupo', href: '/dashboard/imobiliaria/analytics/groups' },
      { name: 'Performance', href: '/dashboard/imobiliaria/analytics/performance' },
    ]
  },
  {
    name: 'Relatórios',
    href: '/dashboard/imobiliaria/reports',
    icon: FileText,
    children: [
      { name: 'Consolidados', href: '/dashboard/imobiliaria/reports/consolidated' },
      { name: 'Por Grupo', href: '/dashboard/imobiliaria/reports/groups' },
      { name: 'Por Corretor', href: '/dashboard/imobiliaria/reports/agents' },
    ]
  },
  {
    name: 'Configurações',
    href: '/dashboard/imobiliaria/settings',
    icon: Settings,
  },
]

export function ImobiliariaSidebar() {
  const pathname = usePathname()
  const { isImobiliaria, canManageLeadershipGroups, canManageUsers } = useSubscription()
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
          <Building className="h-8 w-8 text-green-600" />
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Imobiliária</h2>
            <p className="text-sm text-gray-500">Gestão de Grupos</p>
          </div>
        </div>

        <nav className="space-y-2">
          {imobiliariaNavigation.map((item) => {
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
                          isActive && "bg-green-100 text-green-700"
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
                              ? "bg-green-50 text-green-700 font-medium"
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
                        ? "bg-green-100 text-green-700 font-medium"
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
              Novo Grupo
            </Button>
            <Button size="sm" className="w-full justify-start" variant="outline">
              <UserPlus className="h-4 w-4 mr-2" />
              Adicionar Corretor
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
