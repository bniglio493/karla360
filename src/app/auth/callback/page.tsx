/**
 * Página: OAuth Callback
 * Processa o retorno do OAuth (Google, Facebook)
 */

'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'react-hot-toast'
import { Loader2, CheckCircle, XCircle } from 'lucide-react'

export default function AuthCallbackPage() {
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading')
  const [message, setMessage] = useState('Processando login...')
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    handleAuthCallback()
  }, [])

  const handleAuthCallback = async () => {
    try {
      setStatus('loading')
      setMessage('Processando autenticação...')

      // Verificar se é um callback mock (desenvolvimento)
      const urlParams = new URLSearchParams(window.location.search)
      const provider = urlParams.get('provider')
      const userParam = urlParams.get('user')

      if (provider && userParam) {
        // Processar callback mock
        const mockUser = JSON.parse(decodeURIComponent(userParam))
        
        setStatus('success')
        setMessage('Login social realizado com sucesso!')
        
        // Simular criação de usuário na tabela users
        const { error: insertError } = await supabase
          .from('users')
          .insert({
            id: mockUser.id,
            email: mockUser.email,
            full_name: mockUser.user_metadata.full_name,
            avatar_url: mockUser.user_metadata.avatar_url,
            subscription_type_id: 1, // Corretor por padrão
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          })

        if (insertError) {
          console.error('Error creating mock user:', insertError)
        }

        // Redirecionar para dashboard
        setTimeout(() => {
          router.push('/dashboard/corretor')
        }, 1500)
        
        return
      }

      // Processar o callback do OAuth real
      const { data, error } = await supabase.auth.getSession()

      if (error) {
        throw error
      }

      if (!data.session) {
        throw new Error('Sessão não encontrada')
      }

      // Verificar se o usuário já existe na tabela users
      const { data: existingUser, error: userError } = await supabase
        .from('users')
        .select('*')
        .eq('id', data.session.user.id)
        .single()

      if (userError && userError.code !== 'PGRST116') {
        throw userError
      }

      // Se o usuário não existe, criar na tabela users
      if (!existingUser) {
        const { error: insertError } = await supabase
          .from('users')
          .insert({
            id: data.session.user.id,
            email: data.session.user.email,
            full_name: data.session.user.user_metadata?.full_name || data.session.user.user_metadata?.name || 'Usuário',
            avatar_url: data.session.user.user_metadata?.avatar_url || data.session.user.user_metadata?.picture,
            subscription_type_id: 1, // Corretor por padrão
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          })

        if (insertError) {
          console.error('Error creating user:', insertError)
          // Não falhar o login por causa disso
        }
      }

      setStatus('success')
      setMessage('Login realizado com sucesso!')

      // Redirecionar baseado no tipo de usuário
      setTimeout(async () => {
        try {
          const { data: userData } = await supabase
            .from('users')
            .select('subscription_type_id')
            .eq('id', data.session.user.id)
            .single()

          if (userData?.subscription_type_id) {
            const { data: subTypeData } = await supabase
              .from('subscription_types')
              .select('type')
              .eq('id', userData.subscription_type_id)
              .single()

            if (subTypeData?.type) {
              const dashboardPath = getDashboardPath(subTypeData.type)
              router.push(dashboardPath)
            } else {
              router.push('/dashboard/corretor')
            }
          } else {
            router.push('/dashboard/corretor')
          }
        } catch (error) {
          console.error('Error redirecting:', error)
          router.push('/dashboard/corretor')
        }
      }, 2000)

    } catch (error: any) {
      console.error('Auth callback error:', error)
      setStatus('error')
      setMessage(error.message || 'Erro ao processar login')
      
      setTimeout(() => {
        router.push('/auth/signin')
      }, 3000)
    }
  }

  const getDashboardPath = (userType: string) => {
    switch (userType) {
      case 'BROKER':
        return '/dashboard/broker'
      case 'IMOBILIARIA':
        return '/dashboard/imobiliaria'
      case 'CORRETOR':
      default:
        return '/dashboard/corretor'
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-8 text-center">
        {status === 'loading' && (
          <>
            <Loader2 className="w-12 h-12 animate-spin text-blue-600 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              Processando Login
            </h2>
            <p className="text-gray-600">{message}</p>
          </>
        )}

        {status === 'success' && (
          <>
            <CheckCircle className="w-12 h-12 text-green-600 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              Login Realizado!
            </h2>
            <p className="text-gray-600">{message}</p>
            <p className="text-sm text-gray-500 mt-2">
              Redirecionando para o dashboard...
            </p>
          </>
        )}

        {status === 'error' && (
          <>
            <XCircle className="w-12 h-12 text-red-600 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              Erro no Login
            </h2>
            <p className="text-gray-600">{message}</p>
            <p className="text-sm text-gray-500 mt-2">
              Redirecionando para a página de login...
            </p>
          </>
        )}
      </div>
    </div>
  )
}
