'use client'

import { useEffect, useState } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { UserCheck, LogOut, MessageSquare, Users, BarChart3, Building, Calendar, Target, Trophy, CreditCard, Settings, Brain, UserPlus, Globe, Zap } from 'lucide-react'
import { toast } from 'react-hot-toast'
// import { ChatbotWidget } from '@/components/support/chatbot-widget'

export default function CorretorLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()
  const pathname = usePathname()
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

        // Buscar dados completos do usuário da tabela users
        const { data: userData, error: userError } = await supabase
          .from('users')
          .select('email, full_name, phone, primary_organization_id')
          .eq('id', session.user.id)
          .maybeSingle()

        if (userError) {
          console.error('Error fetching user data:', userError)
          // Se não encontrar na tabela users, usar apenas os dados da sessão
          setUser(session.user)
        } else if (userData) {
          // Mesclar dados da sessão com dados da tabela users
          setUser({
            ...session.user,
            email: userData.email || session.user.email,
            full_name: userData.full_name,
            phone: userData.phone
          })
          
          // ✅ CRÍTICO: Verificar se usuário tem organização
          // Primeiro verificar primary_organization_id, depois verificar membership
          if (!userData.primary_organization_id) {
            console.warn('⚠️ [Layout] Usuário não tem primary_organization_id, verificando membership...')
            
            // Verificar se há membership ativo antes de criar nova organização
            const { data: membership, error: membershipError } = await supabase
              .from('memberships')
              .select('organization_id')
              .eq('user_id', session.user.id)
              .eq('is_active', true)
              .maybeSingle()
            
            if (membership?.organization_id) {
              // Atualizar primary_organization_id com a organização do membership
              console.log('✅ [Layout] Membership encontrado, atualizando primary_organization_id...')
              const { error: updateError } = await supabase
                .from('users')
                .update({ primary_organization_id: membership.organization_id })
                .eq('id', session.user.id)
              
              if (updateError) {
                console.warn('⚠️ [Layout] Erro ao atualizar primary_organization_id:', updateError)
              } else {
                console.log('✅ [Layout] primary_organization_id atualizado:', membership.organization_id)
              }
            } else {
              // Não há membership, criar/vincular organização
              console.warn('⚠️ [Layout] Usuário não tem membership, criando/vinculando organização...')
              
              try {
                const response = await fetch('/api/admin/setup-user-organization', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ 
                    userId: session.user.id,
                    email: session.user.email
                  })
                })
                
                if (response.ok) {
                  const data = await response.json()
                  if (data.success) {
                    console.log('✅ [Layout] Organização criada/vinculada automaticamente:', data.organizationId)
                  }
                }
              } catch (orgError) {
                console.error('❌ [Layout] Erro ao criar organização:', orgError)
              }
            }
          } else {
            console.log('✅ [Layout] Usuário já tem primary_organization_id:', userData.primary_organization_id)
          }
        } else {
          // userData é null - usar apenas dados da sessão
          console.warn('⚠️ [Layout] Usuário não encontrado na tabela users, usando apenas dados da sessão')
          setUser(session.user)
          
          // ✅ Tentar criar usuário na tabela users e organização
          try {
            const response = await fetch('/api/admin/setup-user-organization', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ 
                userId: session.user.id,
                email: session.user.email
              })
            })
            
            if (response.ok) {
              const data = await response.json()
              if (data.success) {
                console.log('✅ [Layout] Usuário e organização criados automaticamente')
              }
            }
          } catch (orgError) {
            console.error('❌ [Layout] Erro ao criar usuário/organização:', orgError)
          }
        }
      } catch (error: any) {
        console.error('Error getting user:', error)
        // ✅ Não redirecionar imediatamente - pode ser erro temporário
        // Verificar se há sessão antes de deslogar
        try {
          const { data: { session: checkSession } } = await supabase.auth.getSession()
          if (checkSession?.user) {
            // Há sessão válida - usar dados da sessão mesmo com erro
            console.warn('⚠️ [Layout] Erro ao buscar dados do usuário, mas há sessão válida. Usando dados da sessão.')
            setUser(checkSession.user)
          } else {
            // Realmente não há sessão - redirecionar
            console.log('🔐 [Layout] Sem sessão válida, redirecionando para login')
            router.push('/auth/signin')
          }
        } catch (sessionError) {
          // Se até verificar sessão falhar, redirecionar
          console.error('❌ [Layout] Erro ao verificar sessão:', sessionError)
          router.push('/auth/signin')
        }
      } finally {
        setLoading(false)
      }
    }

    getUser()
  }, [router, supabase, pathname])

  const handleSignOut = async () => {
    console.log('🚪 [Logout] Iniciando processo de logout...');
    
    try {
      if (!supabase) {
        console.error('❌ [Logout] Supabase não disponível');
        toast.error('Erro: Supabase não disponível');
        return;
      }
      
      // ✅ CRÍTICO: Limpar messageStore global ANTES de fazer logout
      try {
        const { clearMessageStore } = await import('@/lib/messageStore');
        clearMessageStore();
        console.log('🧹 [Logout] MessageStore limpo');
      } catch (e) {
        console.warn('⚠️ [Logout] Erro ao limpar messageStore:', e);
        // Não bloquear logout por erro no messageStore
      }
      
      // ✅ CRÍTICO: Limpar localStorage e sessionStorage antes de fazer logout
      try {
        // Limpar chaves antigas (sem prefixo)
        localStorage.removeItem('contact_names');
        localStorage.removeItem('contact_avatars');
        
        // ✅ CRÍTICO: Limpar sessionStorage também
        try {
          const sessionKeysToRemove: string[] = [];
          for (let i = 0; i < sessionStorage.length; i++) {
            const key = sessionStorage.key(i);
            if (key && (key.startsWith('inbox_loaded_') || key.startsWith('inbox_messages_'))) {
              sessionKeysToRemove.push(key);
            }
          }
          sessionKeysToRemove.forEach(key => sessionStorage.removeItem(key));
          console.log('🧹 [Logout] SessionStorage limpo:', sessionKeysToRemove.length, 'chaves');
        } catch (e) {
          console.warn('⚠️ [Logout] Erro ao limpar sessionStorage:', e);
        }
        
        // Limpar todas as chaves que começam com 'inbox_' (fallback)
        Object.keys(localStorage).forEach(key => {
          if (key.startsWith('inbox_')) {
            localStorage.removeItem(key);
          }
        });
        
        console.log('✅ [Logout] localStorage e sessionStorage limpos');
      } catch (e) {
        console.warn('⚠️ [Logout] Erro ao limpar storage:', e);
        // Não bloquear logout por erro no storage
      }
      
      // ✅ Fazer logout do Supabase
      console.log('🔐 [Logout] Fazendo signOut do Supabase...');
      const { error } = await supabase.auth.signOut();
      
      if (error) {
        console.error('❌ [Logout] Erro no signOut:', error);
        throw error;
      }
      
      console.log('✅ [Logout] SignOut realizado com sucesso');
      toast.success('Logout realizado com sucesso!');
      
      // ✅ Redirecionar IMEDIATAMENTE (sem delay desnecessário)
      // Usar window.location.href para forçar reload completo
      console.log('🔄 [Logout] Redirecionando para /auth/signin...');
      window.location.href = '/auth/signin';
      
    } catch (error: any) {
      console.error('❌ [Logout] Erro completo:', error);
      toast.error(`Erro ao fazer logout: ${error?.message || 'Erro desconhecido'}`);
      
      // ✅ Mesmo com erro, tentar redirecionar para login
      // (pode ser que o logout tenha funcionado parcialmente)
      try {
        console.log('🔄 [Logout] Tentando redirecionar mesmo com erro...');
        window.location.href = '/auth/signin';
      } catch (redirectError) {
        console.error('❌ [Logout] Erro ao redirecionar:', redirectError);
      }
    }
  }

  // Função para determinar se um link está ativo
  const isActive = (href: string) => {
    if (href === '/dashboard/corretor') {
      return pathname === href
    }
    return pathname.startsWith(href)
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-emerald-100 dark:from-green-900/20 dark:to-emerald-900/20">
        <div className="flex items-center space-x-2">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-green-600"></div>
          <span>Carregando dashboard Corretor...</span>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 dark:from-green-900/20 dark:to-emerald-900/20 flex flex-col">
      {/* Header Fixo */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-green-200 dark:bg-gray-900/80 dark:border-green-700 h-16 flex-shrink-0">
        <div className="h-full px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-full">
            <div className="flex items-center space-x-3">
              <div className="h-8 w-8 rounded-lg bg-green-600 flex items-center justify-center">
                <UserCheck className="h-5 w-5 text-white" />
              </div>
              <div>
                <span className="text-xl font-bold text-gray-900 dark:text-white">Karla360</span>
                <Badge variant="secondary" className="ml-2 bg-green-100 text-green-800">
                  CORRETOR
                </Badge>
              </div>
            </div>
            
            <nav className="hidden md:flex items-center space-x-6">
              <Link 
                className={`transition-colors ${
                  isActive('/dashboard/corretor') 
                    ? 'text-green-600 font-medium' 
                    : 'text-gray-600 hover:text-green-600'
                }`} 
                href="/dashboard/corretor"
              >
                Dashboard
              </Link>
              <Link 
                className={`transition-colors ${
                  isActive('/dashboard/corretor/inbox') 
                    ? 'text-green-600 font-medium' 
                    : 'text-gray-600 hover:text-green-600'
                }`} 
                href="/dashboard/corretor/inbox"
              >
                Inbox
              </Link>
              <Link 
                className={`transition-colors ${
                  isActive('/dashboard/corretor/crm') 
                    ? 'text-green-600 font-medium' 
                    : 'text-gray-600 hover:text-green-600'
                }`} 
                href="/dashboard/corretor/crm"
              >
                CRM
              </Link>
              <Link 
                className={`transition-colors ${
                  isActive('/dashboard/corretor/contatos') 
                    ? 'text-green-600 font-medium' 
                    : 'text-gray-600 hover:text-green-600'
                }`} 
                href="/dashboard/corretor/contatos"
              >
                Contatos
              </Link>
              <Link 
                className={`transition-colors ${
                  isActive('/dashboard/corretor/analytics') 
                    ? 'text-green-600 font-medium' 
                    : 'text-gray-600 hover:text-green-600'
                }`} 
                href="/dashboard/corretor/analytics"
              >
                Analytics
              </Link>
              <Link 
                className={`transition-colors ${
                  isActive('/dashboard/corretor/settings') 
                    ? 'text-green-600 font-medium' 
                    : 'text-gray-600 hover:text-green-600'
                }`} 
                href="/dashboard/corretor/settings"
              >
                Configurações
              </Link>
            </nav>
            
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <p className="text-sm font-medium text-gray-900 dark:text-white">
                  {user?.full_name || user?.email}
                </p>
                <p className="text-xs text-green-600 dark:text-green-400">
                  {user?.email && user?.full_name ? user.email : 'Corretor Premium'}
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  console.log('🔘 [Logout] Botão clicado');
                  handleSignOut();
                }}
                className="flex items-center space-x-2"
                type="button"
              >
                <LogOut className="h-4 w-4" />
                <span>Sair</span>
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Content Area - Sidebar + Main + Footer */}
      <div className="flex flex-1 h-[calc(100vh-4rem)]">
        {/* Sidebar Fixa */}
        <aside className="bg-white/80 backdrop-blur-sm border-r border-green-200 dark:bg-gray-900/80 dark:border-green-700 w-64 flex-shrink-0 h-[calc(100vh-4rem)] flex flex-col">
          <div className="flex flex-col h-full">
            
            <nav className="flex-1 p-4 space-y-1">
              {/* Principal */}
              <div className="space-y-1">
                <Link 
                  className={`flex items-center space-x-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive('/dashboard/corretor') 
                      ? 'bg-green-100 text-green-800' 
                      : 'text-gray-700 dark:text-gray-300 hover:bg-green-50 dark:hover:bg-green-900/20'
                  }`} 
                  href="/dashboard/corretor"
                >
                  <UserCheck className="h-5 w-5 flex-shrink-0" />
                  <span>Dashboard</span>
                </Link>
                <Link 
                  className={`flex items-center space-x-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive('/dashboard/corretor/inbox') 
                      ? 'bg-green-100 text-green-800' 
                      : 'text-gray-700 dark:text-gray-300 hover:bg-green-50 dark:hover:bg-green-900/20'
                  }`} 
                  href="/dashboard/corretor/inbox"
                >
                  <MessageSquare className="h-5 w-5 flex-shrink-0" />
                  <span>Inbox</span>
                </Link>
                <Link 
                  className={`flex items-center space-x-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive('/dashboard/corretor/crm') 
                      ? 'bg-green-100 text-green-800' 
                      : 'text-gray-700 dark:text-gray-300 hover:bg-green-50 dark:hover:bg-green-900/20'
                  }`} 
                  href="/dashboard/corretor/crm"
                >
                  <Users className="h-5 w-5 flex-shrink-0" />
                  <span>CRM</span>
                </Link>
                <Link 
                  className={`flex items-center space-x-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive('/dashboard/corretor/contatos') 
                      ? 'bg-green-100 text-green-800' 
                      : 'text-gray-700 dark:text-gray-300 hover:bg-green-50 dark:hover:bg-green-900/20'
                  }`} 
                  href="/dashboard/corretor/contatos"
                >
                  <UserPlus className="h-5 w-5 flex-shrink-0" />
                  <span>Contatos</span>
                </Link>
              </div>

              {/* Gestão */}
              <div className="space-y-1 pt-1">
                <div className="px-3 py-1">
                  <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Gestão</p>
                </div>
                <Link 
                  className={`flex items-center space-x-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive('/dashboard/corretor/properties') 
                      ? 'bg-green-100 text-green-800' 
                      : 'text-gray-700 dark:text-gray-300 hover:bg-green-50 dark:hover:bg-green-900/20'
                  }`} 
                  href="/dashboard/corretor/properties"
                >
                  <Building className="h-5 w-5 flex-shrink-0" />
                  <span>Propriedades</span>
                </Link>
                <Link 
                  className={`flex items-center space-x-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive('/dashboard/corretor/documents') 
                      ? 'bg-green-100 text-green-800' 
                      : 'text-gray-700 dark:text-gray-300 hover:bg-green-50 dark:hover:bg-green-900/20'
                  }`} 
                  href="/dashboard/corretor/documents"
                >
                  <MessageSquare className="h-5 w-5 flex-shrink-0" />
                  <span>Documentos</span>
                </Link>
                <Link 
                  className={`flex items-center space-x-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive('/dashboard/corretor/calendar') 
                      ? 'bg-green-100 text-green-800' 
                      : 'text-gray-700 dark:text-gray-300 hover:bg-green-50 dark:hover:bg-green-900/20'
                  }`} 
                  href="/dashboard/corretor/calendar"
                >
                  <Calendar className="h-5 w-5 flex-shrink-0" />
                  <span>Agenda</span>
                </Link>
                <Link 
                  className={`flex items-center space-x-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive('/dashboard/corretor/planning') 
                      ? 'bg-green-100 text-green-800' 
                      : 'text-gray-700 dark:text-gray-300 hover:bg-green-50 dark:hover:bg-green-900/20'
                  }`} 
                  href="/dashboard/corretor/planning"
                >
                  <Target className="h-5 w-5 flex-shrink-0" />
                  <span>Planejamento</span>
                </Link>
              </div>

              {/* IA & Analytics */}
              <div className="space-y-1 pt-1">
                <div className="px-3 py-1">
                  <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">IA & Analytics</p>
                </div>
                <Link 
                  className={`flex items-center space-x-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive('/dashboard/corretor/agentes-ia') 
                      ? 'bg-green-100 text-green-800' 
                      : 'text-gray-700 dark:text-gray-300 hover:bg-green-50 dark:hover:bg-green-900/20'
                  }`} 
                  href="/dashboard/corretor/agentes-ia"
                >
                  <Brain className="h-5 w-5 flex-shrink-0" />
                  <span>Agentes IA</span>
                </Link>
                <Link 
                  className={`flex items-center space-x-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive('/dashboard/corretor/analytics') 
                      ? 'bg-green-100 text-green-800' 
                      : 'text-gray-700 dark:text-gray-300 hover:bg-green-50 dark:hover:bg-green-900/20'
                  }`} 
                  href="/dashboard/corretor/analytics"
                >
                  <BarChart3 className="h-5 w-5 flex-shrink-0" />
                  <span>Analytics</span>
                </Link>
                <Link 
                  className={`flex items-center space-x-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive('/dashboard/corretor/showcase') 
                      ? 'bg-green-100 text-green-800' 
                      : 'text-gray-700 dark:text-gray-300 hover:bg-green-50 dark:hover:bg-green-900/20'
                  }`} 
                  href="/dashboard/corretor/showcase"
                >
                  <Globe className="h-5 w-5 flex-shrink-0" />
                  <span>Páginas Imersivas</span>
                </Link>
                <Link 
                  className={`flex items-center space-x-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive('/dashboard/corretor/ads') 
                      ? 'bg-green-100 text-green-800' 
                      : 'text-gray-700 dark:text-gray-300 hover:bg-green-50 dark:hover:bg-green-900/20'
                  }`} 
                  href="/dashboard/corretor/ads"
                >
                  <Zap className="h-5 w-5 flex-shrink-0" />
                  <span>Anúncios Inteligentes</span>
                </Link>
                <Link 
                  className={`flex items-center space-x-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive('/dashboard/corretor/gamification') 
                      ? 'bg-green-100 text-green-800' 
                      : 'text-gray-700 dark:text-gray-300 hover:bg-green-50 dark:hover:bg-green-900/20'
                  }`} 
                  href="/dashboard/corretor/gamification"
                >
                  <Trophy className="h-5 w-5 flex-shrink-0" />
                  <span>Gamificação</span>
                </Link>
              </div>

              {/* Sistema */}
              <div className="space-y-1 pt-1">
                <div className="px-3 py-1">
                  <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Sistema</p>
                </div>
                <Link 
                  className={`flex items-center space-x-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive('/dashboard/corretor/billing') 
                      ? 'bg-green-100 text-green-800' 
                      : 'text-gray-700 dark:text-gray-300 hover:bg-green-50 dark:hover:bg-green-900/20'
                  }`} 
                  href="/dashboard/corretor/billing"
                >
                  <CreditCard className="h-5 w-5 flex-shrink-0" />
                  <span>Billing</span>
                </Link>
                <Link 
                  className={`flex items-center space-x-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive('/dashboard/corretor/settings') 
                      ? 'bg-green-100 text-green-800' 
                      : 'text-gray-700 dark:text-gray-300 hover:bg-green-50 dark:hover:bg-green-900/20'
                  }`} 
                  href="/dashboard/corretor/settings"
                >
                  <Settings className="h-5 w-5 flex-shrink-0" />
                  <span>Configurações</span>
                </Link>
              </div>
            </nav>
            
            
            <div className="p-4 border-t border-green-200 dark:border-green-700">
              <div className="flex items-center space-x-3">
                <div className="h-8 w-8 rounded-full bg-green-600 flex items-center justify-center">
                  <span className="text-green-100 text-sm font-medium">
                    {user?.email?.charAt(0).toUpperCase()}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                    {user?.email}
                  </p>
                  <p className="text-sm text-green-600 dark:text-green-400 truncate">
                    Corretor Premium
                  </p>
                </div>
              </div>
            </div>
          </div>
        </aside>

        {/* Main Content + Footer */}
        <div className="flex-1 flex flex-col h-[calc(100vh-4rem)] relative">
          {/* Main Content - Rolável */}
          <main className="flex-1 overflow-y-auto">
            {children}
          </main>

          {/* Footer Fixo - Apenas na área de conteúdo */}
          <footer className="bg-white/80 backdrop-blur-sm border-t border-green-200 dark:bg-gray-900/80 dark:border-green-700 h-12 flex-shrink-0">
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
                  {/* Chatbot Widget de Suporte - Temporariamente desabilitado */}
                  {/* <ChatbotWidget 
                    version="corretor" 
                    userId={user?.id || 'user_123'}
                  /> */}
                  
                  <div className="flex items-center space-x-2 text-xs text-gray-500 dark:text-gray-400">
                    <div className="h-2 w-2 bg-green-500 rounded-full animate-pulse"></div>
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
      </div>
    </div>
  )
}