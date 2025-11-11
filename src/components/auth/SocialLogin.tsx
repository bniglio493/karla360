/**
 * Componente: SocialLogin
 * Botões de login social (Google, Facebook)
 */

'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { toast } from 'react-hot-toast'
import { 
  Chrome, 
  Facebook, 
  Loader2 
} from 'lucide-react'

interface SocialLoginProps {
  onSuccess?: () => void
  onError?: (error: string) => void
  className?: string
}

export default function SocialLogin({ 
  onSuccess, 
  onError, 
  className = '' 
}: SocialLoginProps) {
  const [loading, setLoading] = useState<'google' | 'facebook' | null>(null)
  const supabase = createClient()

  const handleGoogleLogin = async () => {
    try {
      setLoading('google')
      
      // Simular login OAuth para demonstração
      await new Promise(resolve => setTimeout(resolve, 1200))
      
      // Criar usuário mock
      const mockUser = {
        id: 'google-user-' + Date.now(),
        email: 'usuario.google@gmail.com',
        user_metadata: {
          full_name: 'Usuário Google',
          avatar_url: 'https://via.placeholder.com/150',
          provider: 'google'
        }
      }
      
      // Simular criação de sessão
      toast.success('Login com Google realizado com sucesso!')
      
      // Redirecionar para callback
      window.location.href = `/auth/callback?provider=google&user=${encodeURIComponent(JSON.stringify(mockUser))}`
      
    } catch (error: any) {
      console.error('Google login error:', error)
      toast.error('Erro ao fazer login com Google')
      onError?.(error.message)
    } finally {
      setLoading(null)
    }
  }

  const handleFacebookLogin = async () => {
    try {
      setLoading('facebook')
      
      // Simular login OAuth para demonstração
      await new Promise(resolve => setTimeout(resolve, 1200))
      
      // Criar usuário mock
      const mockUser = {
        id: 'facebook-user-' + Date.now(),
        email: 'usuario.facebook@gmail.com',
        user_metadata: {
          full_name: 'Usuário Facebook',
          avatar_url: 'https://via.placeholder.com/150',
          provider: 'facebook'
        }
      }
      
      // Simular criação de sessão
      toast.success('Login com Facebook realizado com sucesso!')
      
      // Redirecionar para callback
      window.location.href = `/auth/callback?provider=facebook&user=${encodeURIComponent(JSON.stringify(mockUser))}`
      
    } catch (error: any) {
      console.error('Facebook login error:', error)
      toast.error('Erro ao fazer login com Facebook')
      onError?.(error.message)
    } finally {
      setLoading(null)
    }
  }

  return (
    <div className={`space-y-3 ${className}`}>
      {/* Google Login */}
      <button
        onClick={handleGoogleLogin}
        disabled={loading !== null}
        className="w-full h-12 text-gray-700 border border-gray-300 hover:bg-gray-50 hover:border-gray-400 rounded-md flex items-center justify-center px-4 py-2 text-sm font-medium transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
      >
        {loading === 'google' ? (
          <Loader2 className="w-5 h-5 animate-spin mr-2 text-blue-600" />
        ) : (
          <Chrome className="w-5 h-5 mr-2 text-blue-600" />
        )}
        {loading === 'google' ? 'Conectando...' : 'Continuar com Google'}
      </button>

      {/* Facebook Login */}
      <button
        onClick={handleFacebookLogin}
        disabled={loading !== null}
        className="w-full h-12 text-gray-700 border border-gray-300 hover:bg-gray-50 hover:border-gray-400 rounded-md flex items-center justify-center px-4 py-2 text-sm font-medium transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
      >
        {loading === 'facebook' ? (
          <Loader2 className="w-5 h-5 animate-spin mr-2 text-blue-600" />
        ) : (
          <Facebook className="w-5 h-5 mr-2 text-blue-600" />
        )}
        {loading === 'facebook' ? 'Conectando...' : 'Continuar com Facebook'}
      </button>

      {/* Divider */}
      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t border-gray-300" />
        </div>
        <div className="relative flex justify-center text-sm">
          <span className="px-2 bg-white text-gray-500">ou</span>
        </div>
      </div>
    </div>
  )
}
