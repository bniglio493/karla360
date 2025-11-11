'use client'

import { useEffect, useState } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Loader2, Shield, Users, Building2, CreditCard, Settings, BarChart3, Bot, FileText, Database, LogOut, MessageSquare, HelpCircle, BookOpen } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'

interface AdminLayoutProps {
  children: React.ReactNode
}

const adminMenuItems = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    icon: BarChart3,
    href: '/admin',
    description: 'Visão geral do sistema'
  },
  {
    id: 'users',
    label: 'Usuários',
    icon: Users,
    href: '/admin/users',
    description: 'Gestão de usuários e permissões'
  },
  {
    id: 'organizations',
    label: 'Organizações',
    icon: Building2,
    href: '/admin/organizations',
    description: 'Brokers, imobiliárias e corretores'
  },
  {
    id: 'subscriptions',
    label: 'Planos & Assinaturas',
    icon: CreditCard,
    href: '/admin/subscriptions',
    description: 'Gestão de planos e cobrança'
  },
  {
    id: 'billing',
    label: 'Faturação',
    icon: FileText,
    href: '/admin/billing',
    description: 'Faturas e integração Portugal'
  },
  {
    id: 'llm-config',
    label: 'Configuração IA',
    icon: Bot,
    href: '/admin/llm-config',
    description: 'LLMs e controle de créditos'
  },
  {
    id: 'ai-agents',
    label: 'Agentes IA',
    icon: Bot,
    href: '/admin/ai-agents',
    description: 'Gestão de agentes IA'
  },
  {
    id: 'crm',
    label: 'CRM Operacional',
    icon: MessageSquare,
    href: '/admin/crm',
    description: 'Kanban e atendimento de leads'
  },
  {
    id: 'crm-overview',
    label: 'CRM Overview',
    icon: Database,
    href: '/admin/crm-overview',
    description: 'Visão geral do CRM'
  },
  {
    id: 'analytics',
    label: 'Analytics',
    icon: BarChart3,
    href: '/admin/analytics',
    description: 'Relatórios e métricas'
  },
  {
    id: 'support',
    label: 'Central de Suporte',
    icon: HelpCircle,
    href: '/admin/support',
    description: 'Tickets, chatbot e base de conhecimento'
  },
  {
    id: 'knowledge-base',
    label: 'Base de Conhecimento',
    icon: BookOpen,
    href: '/admin/support/knowledge-base',
    description: 'Gestão da base de conhecimento'
  },
  {
    id: 'settings',
    label: 'Configurações',
    icon: Settings,
    href: '/admin/settings',
    description: 'Configurações do sistema'
  }
]

export default function AdminLayout({ children }: AdminLayoutProps) {
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [isAdmin, setIsAdmin] = useState(false)
  const router = useRouter()
  const pathname = usePathname()
  const supabase = createClient()

  const handleLogout = async () => {
    try {
      // Limpar sessão de admin do localStorage
      localStorage.removeItem('admin_session')
      
      if (supabase) {
        await supabase.auth.signOut()
      }
      router.push('/admin-login')
    } catch (error) {
      console.error('Error logging out:', error)
    }
  }

  useEffect(() => {
    const checkAdminAccess = async () => {
      try {
        // Se estiver na página de login, não verificar autenticação
        if (pathname === '/admin/login') {
          setLoading(false)
          return
        }

        // Verificar se há sessão de admin no localStorage primeiro
        const adminSession = localStorage.getItem('admin_session')
        if (adminSession) {
          try {
            const sessionData = JSON.parse(adminSession)
            if (sessionData.isAdmin && sessionData.email) {
              // Simular um usuário admin para o layout
              setUser({ email: sessionData.email })
              setIsAdmin(true)
              setLoading(false)
              return
            }
          } catch (e) {
            console.error('Error parsing admin session:', e)
          }
        }

        // Se não há sessão de admin, verificar Supabase
        if (!supabase) return
        const { data: { session } } = await supabase.auth.getSession()
        
        if (!session?.user) {
          router.push('/admin-login')
          return
        }

        setUser(session.user)

        // Check if user is admin - ONLY specific admin emails
        const adminEmails = [
          'admin@fokus360.com', 
          'bruno@fokus360.com', 
          'dev@fokus360.com',
          'bruno.niglio@gmail.com',
          'admin@fokus360.pt'
        ]
        
        // Check if user is admin - ONLY specific admin emails
        const isAdminUser = adminEmails.includes(session.user.email?.toLowerCase() || '')

        if (!isAdminUser) {
          router.push('/admin/access-denied')
          return
        }

        setIsAdmin(true)
      } catch (error) {
        console.error('Error checking admin access:', error)
        router.push('/admin-login')
      } finally {
        setLoading(false)
      }
    }

    checkAdminAccess()
  }, [router, supabase, pathname])

  // Se estiver na página de login, renderizar apenas o conteúdo
  // Usar pathname em vez de window.location para evitar erro de hidratação
  if (pathname === '/admin/login') {
    return <>{children}</>
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Verificando acesso administrativo...</p>
        </div>
      </div>
    )
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="w-96">
          <CardHeader className="text-center">
            <Shield className="h-12 w-12 mx-auto mb-4 text-destructive" />
            <CardTitle>Acesso Negado</CardTitle>
            <CardDescription>
              Você não tem permissão para acessar o painel administrativo.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={() => router.push('/dashboard')} className="w-full">
              Voltar ao Dashboard
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Shield className="h-8 w-8 text-blue-600" />
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Painel Administrativo</h1>
              <p className="text-sm text-gray-500">Karla360 - Gestão do Sistema</p>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <Badge variant="outline" className="text-green-600 border-green-600">
              Admin
            </Badge>
            <div className="text-right">
              <p className="text-sm font-medium">{user?.email}</p>
              <p className="text-xs text-gray-500">Administrador</p>
            </div>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={handleLogout}
              className="flex items-center space-x-2"
            >
              <LogOut className="h-4 w-4" />
              <span>Sair</span>
            </Button>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar */}
        <aside className="w-64 bg-white border-r border-gray-200 min-h-screen">
          <nav className="p-4 space-y-2">
            {adminMenuItems.map((item) => {
              const Icon = item.icon
              return (
                <Button
                  key={item.id}
                  variant="ghost"
                  className="w-full justify-start h-auto p-3 text-left"
                  onClick={() => router.push(item.href)}
                >
                  <Icon className="h-5 w-5 mr-3" />
                  <div>
                    <div className="font-medium">{item.label}</div>
                    <div className="text-xs text-gray-500">{item.description}</div>
                  </div>
                </Button>
              )
            })}
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-6">
          {children}
        </main>
      </div>
    </div>
  )
}
