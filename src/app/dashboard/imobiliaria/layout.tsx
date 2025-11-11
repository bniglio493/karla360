'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Building2, LogOut, Users, BarChart3, Settings, HelpCircle, UserPlus } from 'lucide-react'
import { toast } from 'react-hot-toast'

export default function ImobiliariaLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    const getUser = async () => {
      try {
        if (!supabase) return
        const { data: { session } } = await supabase.auth.getSession()
        
        if (!session?.user) {
          router.push('/auth/signin')
          return
        }

        setUser(session.user)
      } catch (error) {
        console.error('Error getting user:', error)
        router.push('/auth/signin')
      } finally {
        setLoading(false)
      }
    }

    getUser()
  }, [router, supabase])

  const handleSignOut = async () => {
    try {
      if (!supabase) return
      await supabase.auth.signOut()
      toast.success('Logout realizado com sucesso!')
      router.push('/auth/signin')
    } catch (error) {
      toast.error('Erro ao fazer logout')
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-blue-900/20 dark:to-indigo-900/20">
        <div className="flex items-center space-x-2">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
          <span>Carregando dashboard Imobiliária...</span>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-blue-900/20 dark:to-indigo-900/20">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-blue-200 dark:bg-gray-900/80 dark:border-blue-700 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <div className="h-8 w-8 rounded-lg bg-blue-600 flex items-center justify-center">
                <Building2 className="h-5 w-5 text-white" />
              </div>
              <div>
                <span className="text-xl font-bold text-gray-900 dark:text-white">Karla360</span>
                <Badge variant="secondary" className="ml-2 bg-blue-100 text-blue-800">
                  IMOBILIÁRIA
                </Badge>
              </div>
            </div>
            
            <nav className="hidden md:flex items-center space-x-6">
              <a className="text-gray-600 hover:text-blue-600 transition-colors" href="/dashboard/imobiliaria">
                Dashboard
              </a>
              <a className="text-gray-600 hover:text-blue-600 transition-colors" href="/dashboard/imobiliaria/groups">
                Grupos
              </a>
              <a className="text-gray-600 hover:text-blue-600 transition-colors" href="/dashboard/imobiliaria/users">
                Usuários
              </a>
              <a className="text-gray-600 hover:text-blue-600 transition-colors" href="/dashboard/imobiliaria/analytics">
                Analytics
              </a>
              <a className="text-gray-600 hover:text-blue-600 transition-colors" href="/dashboard/imobiliaria/settings">
                Configurações
              </a>
            </nav>
            
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <p className="text-sm font-medium text-gray-900 dark:text-white">
                  {user?.email}
                </p>
                <p className="text-xs text-blue-600 dark:text-blue-400">
                  Imobiliária Premium
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={handleSignOut}
                className="flex items-center space-x-2"
              >
                <LogOut className="h-4 w-4" />
                <span>Sair</span>
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar */}
        <aside className="bg-white/80 backdrop-blur-sm border-r border-blue-200 dark:bg-gray-900/80 dark:border-blue-700 transition-all duration-300 w-64">
          <div className="flex flex-col h-full">
            <div className="flex items-center justify-between p-4 border-b border-blue-200 dark:border-blue-700">
              <div className="flex items-center space-x-2">
                <div className="h-8 w-8 rounded-lg bg-blue-600 flex items-center justify-center">
                  <Building2 className="h-5 w-5 text-white" />
                </div>
                <span className="text-xl font-bold text-gray-900 dark:text-white">Karla360</span>
              </div>
            </div>
            
            <nav className="flex-1 p-4 space-y-2">
              <a className="flex items-center space-x-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors bg-blue-100 text-blue-800" href="/dashboard/imobiliaria">
                <Building2 className="h-5 w-5 flex-shrink-0" />
                <span>Dashboard</span>
              </a>
              <a className="flex items-center space-x-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors text-gray-700 dark:text-gray-300 hover:bg-blue-50 dark:hover:bg-blue-900/20" href="/dashboard/imobiliaria/groups">
                <Users className="h-5 w-5 flex-shrink-0" />
                <span>Grupos de Liderança</span>
              </a>
              <a className="flex items-center space-x-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors text-gray-700 dark:text-gray-300 hover:bg-blue-50 dark:hover:bg-blue-900/20" href="/dashboard/imobiliaria/users">
                <UserPlus className="h-5 w-5 flex-shrink-0" />
                <span>Corretores</span>
              </a>
              <a className="flex items-center space-x-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors text-gray-700 dark:text-gray-300 hover:bg-blue-50 dark:hover:bg-blue-900/20" href="/dashboard/imobiliaria/analytics">
                <BarChart3 className="h-5 w-5 flex-shrink-0" />
                <span>Analytics</span>
              </a>
              <a className="flex items-center space-x-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors text-gray-700 dark:text-gray-300 hover:bg-blue-50 dark:hover:bg-blue-900/20" href="/dashboard/imobiliaria/reports">
                <BarChart3 className="h-5 w-5 flex-shrink-0" />
                <span>Relatórios</span>
              </a>
              <a className="flex items-center space-x-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors text-gray-700 dark:text-gray-300 hover:bg-blue-50 dark:hover:bg-blue-900/20" href="/dashboard/imobiliaria/billing">
                <Settings className="h-5 w-5 flex-shrink-0" />
                <span>Billing</span>
              </a>
              <a className="flex items-center space-x-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors text-gray-700 dark:text-gray-300 hover:bg-blue-50 dark:hover:bg-blue-900/20" href="/dashboard/imobiliaria/settings">
                <Settings className="h-5 w-5 flex-shrink-0" />
                <span>Configurações</span>
              </a>
            </nav>
            
            <div className="p-4 border-t border-blue-200 dark:border-blue-700 space-y-2">
              <a className="flex items-center space-x-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors text-gray-700 dark:text-gray-300 hover:bg-blue-50 dark:hover:bg-blue-900/20" href="/help">
                <HelpCircle className="h-5 w-5 flex-shrink-0" />
                <span>Ajuda</span>
              </a>
            </div>
            
            <div className="p-4 border-t border-blue-200 dark:border-blue-700">
              <div className="flex items-center space-x-3">
                <div className="h-8 w-8 rounded-full bg-blue-600 flex items-center justify-center">
                  <span className="text-blue-100 text-sm font-medium">
                    {user?.email?.charAt(0).toUpperCase()}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                    {user?.email}
                  </p>
                  <p className="text-xs text-blue-600 dark:text-blue-400 truncate">
                    Imobiliária Premium
                  </p>
                </div>
              </div>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-6">
          {children}
        </main>
      </div>

      {/* Footer Fixo */}
      <footer className="dashboard-footer bg-white/80 backdrop-blur-sm border-t border-purple-200 dark:bg-gray-900/80 dark:border-purple-700">
        <div className="h-full px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-full">
            <div className="flex items-center space-x-4">
              <div className="text-sm text-gray-500 dark:text-gray-400">
                © 2024 Karla360. Todos os direitos reservados.
              </div>
              <div className="flex items-center space-x-4 text-xs text-gray-400 dark:text-gray-500">
                <span>Versão 1.0.0</span>
                <span>•</span>
                <span>Última atualização: {new Date().toLocaleDateString('pt-BR')}</span>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2 text-xs text-gray-500 dark:text-gray-400">
                <div className="h-2 w-2 bg-purple-500 rounded-full animate-pulse"></div>
                <span>Sistema Online</span>
              </div>
              <div className="text-xs text-gray-400 dark:text-gray-500">
                {user?.email}
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}