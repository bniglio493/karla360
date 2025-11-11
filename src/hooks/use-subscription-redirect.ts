'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuthSimple } from './use-auth-simple'

interface UseSubscriptionRedirectProps {
  requiredSubscriptionType?: 'BROKER' | 'IMOBILIARIA' | 'CORRETOR' | 'LEADERSHIP'
  requiredRole?: string
  redirectTo?: string
  fallbackPath?: string
}

export function useSubscriptionRedirect({
  requiredSubscriptionType,
  requiredRole,
  redirectTo,
  fallbackPath = '/dashboard'
}: UseSubscriptionRedirectProps = {}) {
  const { 
    getSubscriptionType, 
    getRole, 
    getDashboardPath, 
    loading 
  } = useAuthSimple()
  const router = useRouter()

  useEffect(() => {
    if (loading) return

    const subscriptionType = getSubscriptionType()
    const role = getRole()

    // If no requirements specified, just redirect to user's dashboard
    if (!requiredSubscriptionType && !requiredRole) {
      const dashboardPath = getDashboardPath()
      if (dashboardPath !== fallbackPath) {
        router.replace(dashboardPath)
      }
      return
    }

    // Check subscription type requirement
    if (requiredSubscriptionType && subscriptionType !== requiredSubscriptionType) {
      const correctPath = redirectTo || getDashboardPath()
      router.replace(correctPath)
      return
    }

    // Check role requirement
    if (requiredRole && role !== requiredRole) {
      const correctPath = redirectTo || getDashboardPath()
      router.replace(correctPath)
      return
    }

  }, [loading, requiredSubscriptionType, requiredRole, redirectTo, fallbackPath, getSubscriptionType, getRole, getDashboardPath, router])

  return {
    loading,
    subscriptionType: getSubscriptionType(),
    role: getRole(),
    dashboardPath: getDashboardPath()
  }
}

// Convenience hooks for specific subscription types
export function useBrokerRedirect(redirectTo?: string) {
  return useSubscriptionRedirect({
    requiredSubscriptionType: 'BROKER',
    redirectTo
  })
}

export function useImobiliariaRedirect(redirectTo?: string) {
  return useSubscriptionRedirect({
    requiredSubscriptionType: 'IMOBILIARIA',
    redirectTo
  })
}

export function useCorretorRedirect(redirectTo?: string) {
  return useSubscriptionRedirect({
    requiredSubscriptionType: 'CORRETOR',
    redirectTo
  })
}

export function useLeadershipRedirect(redirectTo?: string) {
  return useSubscriptionRedirect({
    requiredSubscriptionType: 'LEADERSHIP',
    redirectTo
  })
}
