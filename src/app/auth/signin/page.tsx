'use client'

import { useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'react-hot-toast'
import { Eye, EyeOff, Loader2 } from 'lucide-react'
import SocialLogin from '@/components/auth/SocialLogin'

export default function SignInPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()
  const searchParams = useSearchParams()
  const supabase = createClient()

  const getDashboardPath = (subscriptionType: string) => {
    switch (subscriptionType) {
      case 'BROKER':
        return '/dashboard/broker'
      case 'IMOBILIARIA':
        return '/dashboard/imobiliaria'
      case 'CORRETOR':
        return '/dashboard/corretor'
      default:
        return '/dashboard/corretor'
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      if (!supabase) {
        toast.error('Erro de conexão')
        return
      }
      
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      if (error) {
        toast.error(error.message)
      } else if (data.session) {
        // ✅ CRÍTICO: Aguardar que a sessão seja salva antes de redirecionar
        console.log('✅ [SignIn] Login bem-sucedido, aguardando sessão ser salva...')
        
        // Verificar se a sessão foi realmente salva
        let sessionSaved = false
        for (let i = 0; i < 10; i++) {
          const { data: { session: checkSession } } = await supabase.auth.getSession()
          if (checkSession && checkSession.user) {
            sessionSaved = true
            console.log('✅ [SignIn] Sessão confirmada e salva!')
            break
          }
          // Aguardar 100ms antes de tentar novamente
          await new Promise(resolve => setTimeout(resolve, 100))
        }

        if (!sessionSaved) {
          console.warn('⚠️ [SignIn] Sessão não foi salva imediatamente, mas continuando...')
        }

        toast.success('Login realizado com sucesso!')
        
        // Verificar se há redirecionamento para admin
        const redirectTo = searchParams.get('redirect')
        if (redirectTo === '/admin') {
          // Verificar se o usuário é admin
          const adminEmails = [
            'admin@fokus360.com', 
            'bruno@fokus360.com', 
            'dev@fokus360.com',
            'bruno.niglio@gmail.com',
            'admin@fokus360.pt'
          ]
          
          if (adminEmails.includes(data.user?.email?.toLowerCase() || '')) {
            // Usar router.push em vez de window.location para manter o estado
            router.push('/admin')
            return
          } else {
            toast.error('Acesso negado. Apenas administradores podem acessar o painel admin.')
            router.push('/dashboard/corretor')
            return
          }
        } else {
          // Redirecionar baseado no tipo de usuário do banco de dados
          try {
            console.log('🔍 [SignIn] Buscando tipo de usuário para:', data.user.email)
            
            const { data: userData, error: userError } = await supabase
              .from('users')
              .select('subscription_type_id')
              .eq('id', data.user.id)
              .maybeSingle()

            console.log('🔍 [SignIn] Dados do usuário:', userData, 'Erro:', userError)

            if (userData?.subscription_type_id) {
              const { data: subTypeData, error: subTypeError } = await supabase
                .from('subscription_types')
                .select('type')
                .eq('id', userData.subscription_type_id)
                .maybeSingle()

              console.log('🔍 [SignIn] Tipo de subscription:', subTypeData, 'Erro:', subTypeError)

              if (subTypeData?.type) {
                const dashboardPath = getDashboardPath(subTypeData.type)
                console.log('🔍 [SignIn] Redirecionando para:', dashboardPath)
                // Usar router.push em vez de window.location para manter cookies
                router.push(dashboardPath)
                return
              } else {
                console.log('🔍 [SignIn] Tipo não encontrado, redirecionando para corretor')
                router.push('/dashboard/corretor')
                return
              }
            } else {
              console.log('🔍 [SignIn] Dados do usuário não encontrados, redirecionando para corretor')
              router.push('/dashboard/corretor')
              return
            }
          } catch (error) {
            console.error('🔍 [SignIn] Erro ao buscar tipo de usuário:', error)
            router.push('/dashboard/corretor')
            return
          }
        }
      } else {
        toast.error('Erro ao fazer login: Sessão não foi criada')
      }
    } catch (error) {
      toast.error('Erro ao fazer login')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        {/* Logo */}
        <div className="text-center">
          <Link href="/" className="flex items-center justify-center space-x-2 mb-6">
            <div className="h-12 w-12 rounded-lg bg-primary flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-2xl">F</span>
            </div>
            <span className="text-3xl font-bold gradient-text">Karla360</span>
          </Link>
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white">
            Bem-vindo de volta
          </h2>
          <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
            Entre na sua conta para continuar
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Entrar</CardTitle>
            <CardDescription>
              Digite suas credenciais para acessar sua conta
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="seu@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  disabled={isLoading}
                  autoComplete="email"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Senha</Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Sua senha"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    disabled={isLoading}
                    autoComplete="current-password"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                    onClick={() => setShowPassword(!showPassword)}
                    disabled={isLoading}
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <input
                    id="remember"
                    type="checkbox"
                    className="h-4 w-4 text-primary focus:ring-primary border-gray-300 rounded"
                  />
                  <Label htmlFor="remember" className="text-sm">
                    Lembrar de mim
                  </Label>
                </div>
                <Link
                  href="/auth/forgot-password"
                  className="text-sm text-primary hover:underline"
                >
                  Esqueceu a senha?
                </Link>
              </div>

              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Entrando...
                  </>
                ) : (
                  'Entrar'
                )}
              </Button>
            </form>

            <div className="mt-6">
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-300" />
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-2 bg-white dark:bg-gray-900 text-gray-500">
                    Ou continue com
                  </span>
                </div>
              </div>

              <SocialLogin 
                onSuccess={() => {
                  toast.success('Login social realizado com sucesso!')
                }}
                onError={(error) => {
                  toast.error(`Erro no login social: ${error}`)
                }}
              />
            </div>

            <p className="mt-6 text-center text-sm text-gray-600 dark:text-gray-400">
              Não tem uma conta?{' '}
              <Link href="/auth/signup" className="text-primary hover:underline">
                Cadastre-se grátis
              </Link>
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}