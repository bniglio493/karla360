'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

export default function LogoutPage() {
  const router = useRouter()

  useEffect(() => {
    async function logout() {
      const supabase = createClient()
      
      console.log('🚪 [Logout] Fazendo logout...')
      
      // Fazer logout
      const { error } = await supabase.auth.signOut()
      
      if (error) {
        console.error('❌ [Logout] Erro:', error)
      } else {
        console.log('✅ [Logout] Sucesso!')
      }
      
      // Limpar todos os cookies do Supabase manualmente
      document.cookie.split(";").forEach((c) => {
        if (c.trim().startsWith('sb-')) {
          const cookieName = c.split("=")[0].trim()
          document.cookie = cookieName + '=;expires=Thu, 01 Jan 1970 00:00:01 GMT;path=/;'
          console.log('🗑️ [Logout] Cookie removido:', cookieName)
        }
      })
      
      // Aguardar um pouco e redirecionar
      setTimeout(() => {
        window.location.href = '/auth/signin'
      }, 1000)
    }
    
    logout()
  }, [router])

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      <div className="text-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-indigo-600 mx-auto mb-4"></div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
          Fazendo logout...
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Limpando sessão e cookies
        </p>
      </div>
    </div>
  )
}

