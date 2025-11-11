'use client'

import { ReactNode } from 'react'
import { useSubscription } from '@/hooks/use-subscription'
import { Permission, PERMISSIONS } from '@/lib/permissions'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { AlertTriangle, Lock, ArrowLeft } from 'lucide-react'
import { useRouter } from 'next/navigation'

interface PermissionGuardProps {
  children: ReactNode
  permission?: Permission
  permissions?: Permission[]
  requireAll?: boolean
  fallback?: ReactNode
  showFallback?: boolean
}

export function PermissionGuard({
  children,
  permission,
  permissions = [],
  requireAll = false,
  fallback,
  showFallback = true
}: PermissionGuardProps) {
  const { hasPermission, loading, getSubscriptionType, getRole } = useSubscription()
  const router = useRouter()

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  // Check permissions
  let hasAccess = false
  
  if (permission) {
    hasAccess = hasPermission(permission)
  } else if (permissions.length > 0) {
    if (requireAll) {
      hasAccess = permissions.every(p => hasPermission(p))
    } else {
      hasAccess = permissions.some(p => hasPermission(p))
    }
  } else {
    // No permissions specified, allow access
    hasAccess = true
  }

  if (hasAccess) {
    return <>{children}</>
  }

  if (fallback) {
    return <>{fallback}</>
  }

  if (!showFallback) {
    return null
  }

  // Default fallback UI
  const subscriptionType = getSubscriptionType()
  const role = getRole()

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-100">
            <Lock className="h-6 w-6 text-red-600" />
          </div>
          <CardTitle className="text-xl font-semibold text-gray-900">
            Acesso Negado
          </CardTitle>
          <CardDescription className="text-gray-600">
            Você não tem permissão para acessar esta funcionalidade.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <div className="flex">
              <AlertTriangle className="h-5 w-5 text-yellow-400 mr-2 mt-0.5" />
              <div className="text-sm text-yellow-800">
                <p className="font-medium">Informações da sua conta:</p>
                <p>Tipo de assinatura: <span className="font-semibold">{subscriptionType || 'Não definido'}</span></p>
                <p>Função: <span className="font-semibold">{role || 'Não definida'}</span></p>
              </div>
            </div>
          </div>
          
          <div className="space-y-2">
            <Button 
              onClick={() => router.back()} 
              variant="outline" 
              className="w-full"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Voltar
            </Button>
            <Button 
              onClick={() => router.push('/dashboard')} 
              className="w-full"
            >
              Ir para Dashboard
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

// Convenience components for common permission checks
export function RequirePermission({ 
  permission, 
  children, 
  ...props 
}: Omit<PermissionGuardProps, 'permission'> & { permission: Permission }) {
  return (
    <PermissionGuard permission={permission} {...props}>
      {children}
    </PermissionGuard>
  )
}

export function RequireAnyPermission({ 
  permissions, 
  children, 
  ...props 
}: Omit<PermissionGuardProps, 'permissions' | 'requireAll'> & { permissions: Permission[] }) {
  return (
    <PermissionGuard permissions={permissions} requireAll={false} {...props}>
      {children}
    </PermissionGuard>
  )
}

export function RequireAllPermissions({ 
  permissions, 
  children, 
  ...props 
}: Omit<PermissionGuardProps, 'permissions' | 'requireAll'> & { permissions: Permission[] }) {
  return (
    <PermissionGuard permissions={permissions} requireAll={true} {...props}>
      {children}
    </PermissionGuard>
  )
}

// Specific permission components
export function RequireUserManagement({ children, ...props }: Omit<PermissionGuardProps, 'permission'>) {
  return (
    <RequirePermission permission={PERMISSIONS.USER_MANAGE} {...props}>
      {children}
    </RequirePermission>
  )
}

export function RequireOrganizationManagement({ children, ...props }: Omit<PermissionGuardProps, 'permission'>) {
  return (
    <RequirePermission permission={PERMISSIONS.ORG_MANAGE} {...props}>
      {children}
    </RequirePermission>
  )
}

export function RequireGroupManagement({ children, ...props }: Omit<PermissionGuardProps, 'permission'>) {
  return (
    <RequirePermission permission={PERMISSIONS.GROUP_MANAGE} {...props}>
      {children}
    </RequirePermission>
  )
}

export function RequireAnalytics({ children, ...props }: Omit<PermissionGuardProps, 'permission'>) {
  return (
    <RequirePermission permission={PERMISSIONS.ANALYTICS_VIEW} {...props}>
      {children}
    </RequirePermission>
  )
}

export function RequireReports({ children, ...props }: Omit<PermissionGuardProps, 'permission'>) {
  return (
    <RequirePermission permission={PERMISSIONS.REPORTS_VIEW} {...props}>
      {children}
    </RequirePermission>
  )
}

export function RequireBilling({ children, ...props }: Omit<PermissionGuardProps, 'permission'>) {
  return (
    <RequirePermission permission={PERMISSIONS.BILLING_VIEW} {...props}>
      {children}
    </RequirePermission>
  )
}

export function RequireAI({ children, ...props }: Omit<PermissionGuardProps, 'permission'>) {
  return (
    <RequirePermission permission={PERMISSIONS.AI_USE} {...props}>
      {children}
    </RequirePermission>
  )
}
