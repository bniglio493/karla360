'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { User } from '@supabase/supabase-js'
import { useRouter } from 'next/navigation'

export function useAuthSimple() {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [subscriptionInfo, setSubscriptionInfo] = useState<any>(null)
  const router = useRouter()

  const supabase = createClient()

  useEffect(() => {
    const getInitialSession = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession()
        setUser(session?.user ?? null)
        
        if (session?.user) {
          // Fetch user's subscription type
          const { data: userData, error: userError } = await supabase
            .from('users')
            .select('subscription_type_id, subscription_status')
            .eq('id', session.user.id)
            .maybeSingle()

          if (userData?.subscription_type_id) {
            const { data: subTypeData, error: subTypeError } = await supabase
              .from('subscription_types')
              .select('type')
              .eq('id', userData.subscription_type_id)
              .maybeSingle()

            if (subTypeData?.type) {
              setSubscriptionInfo({
                subscription_type: subTypeData.type,
                role: 'CORRETOR' // Default role
              })
            }
          }
        }
        
        setLoading(false)
      } catch (error) {
        console.error('Error getting session:', error)
        setLoading(false)
      }
    }

    getInitialSession()

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        console.log('Auth state changed:', event, session?.user?.email)
        setUser(session?.user ?? null)
        
        if (session?.user) {
          // Fetch user's subscription type
          const { data: userData, error: userError } = await supabase
            .from('users')
            .select('subscription_type_id, subscription_status')
            .eq('id', session.user.id)
            .maybeSingle()

          if (userData?.subscription_type_id) {
            const { data: subTypeData, error: subTypeError } = await supabase
              .from('subscription_types')
              .select('type')
              .eq('id', userData.subscription_type_id)
              .maybeSingle()

            if (subTypeData?.type) {
              setSubscriptionInfo({
                subscription_type: subTypeData.type,
                role: 'CORRETOR' // Default role
              })
            }
          }
        } else {
          setSubscriptionInfo(null)
        }
        
        setLoading(false)
      }
    )

    return () => subscription.unsubscribe()
  }, [router])

  const signIn = async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (data.user) {
      setUser(data.user)
    }

    return { data, error }
  }

  const signOut = async () => {
    const { error } = await supabase.auth.signOut()

    if (!error) {
      setUser(null)
      setSubscriptionInfo(null)
    }

    window.location.href = '/auth/signin'

    return { error }
  }

  const getDashboardPath = () => {
    if (!subscriptionInfo) return '/dashboard'
    
    switch (subscriptionInfo.subscription_type) {
      case 'BROKER':
        return '/dashboard/broker'
      case 'IMOBILIARIA':
        return '/dashboard/imobiliaria'
      case 'CORRETOR':
        return '/dashboard/corretor'
      default:
        return '/dashboard'
    }
  }

  const getSubscriptionType = () => {
    if (!subscriptionInfo) return null
    return subscriptionInfo.subscription_type
  }

  const getRole = () => {
    if (!subscriptionInfo) return null
    return subscriptionInfo.role
  }

  return {
    user,
    loading,
    subscriptionInfo,
    signIn,
    signOut,
    getDashboardPath,
    getSubscriptionType,
    getRole,
  }
}