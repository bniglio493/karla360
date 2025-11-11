'use client'

import { useState, useEffect, useMemo } from 'react'
import { createClient } from '@/lib/supabase/client'
import { User } from '@supabase/supabase-js'

export function useAuth() {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  
  // Use useMemo to ensure we only create one instance
  const supabase = useMemo(() => createClient(), [])

  useEffect(() => {
    // Get initial session
    const getInitialSession = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      setUser(session?.user ?? null)
      setLoading(false)
    }

    getInitialSession()

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        console.log('🔄 useAuth: Auth state changed', { event, user: !!session?.user })
        
        // IMPORTANTE: Só atualizar o estado se realmente houver mudança de sessão
        // Ignorar eventos de 'SIGNED_OUT' se não for intencional
        if (event === 'SIGNED_OUT' && session === null) {
          // Verificar novamente se realmente não há sessão (pode ser erro temporário)
          const { data: { session: doubleCheck } } = await supabase.auth.getSession()
          if (doubleCheck) {
            console.warn('⚠️ useAuth: Evento SIGNED_OUT recebido mas sessão ainda existe. Ignorando...')
            return // Não atualizar estado - pode ser erro temporário
          }
        }
        
        setUser(session?.user ?? null)
        setLoading(false)
      }
    )

    return () => subscription.unsubscribe()
  }, [supabase.auth])

  const signIn = async (email: string, password: string) => {
    console.log('🔐 useAuth: Iniciando login...')
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })
    
    console.log('🔐 useAuth: Resposta do Supabase:', { data: !!data, error: !!error })
    
    if (data.user) {
      console.log('✅ useAuth: Usuário logado:', data.user.email)
      setUser(data.user)
    } else {
      console.log('❌ useAuth: Nenhum usuário retornado')
    }
    
    if (error) {
      console.error('❌ useAuth: Erro:', error.message)
    }
    
    return { data, error }
  }

  const signUp = async (email: string, password: string, fullName: string) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
        },
      },
    })
    return { data, error }
  }

  const signOut = async () => {
    const { error } = await supabase.auth.signOut()
    return { error }
  }

  const resetPassword = async (email: string) => {
    const { data, error } = await supabase.auth.resetPasswordForEmail(email)
    return { data, error }
  }

  return {
    user,
    loading,
    signIn,
    signUp,
    signOut,
    resetPassword,
  }
}

