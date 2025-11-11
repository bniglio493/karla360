'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { WhatsAppIntegrationDashboard } from '@/components/whatsapp/WhatsAppIntegrationDashboard'
import { isAdminAuthenticated, logoutAdmin } from '@/lib/admin-auth'
import { Button } from '@/components/ui/button'
import { Shield, LogOut } from 'lucide-react'

export default function WhatsAppIntegrationAdminPage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    const checkAuth = () => {
      if (isAdminAuthenticated()) {
        setIsAuthenticated(true)
      } else {
        // Redirecionar para login se não estiver autenticado
        window.location.href = '/admin/login'
        return
      }
      setLoading(false)
    }

    checkAuth()
  }, [router])

  const handleLogout = () => {
    logoutAdmin()
    router.push('/admin/login')
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Shield className="mx-auto h-12 w-12 text-blue-600 animate-spin" />
          <p className="mt-4 text-gray-600">Verificando acesso...</p>
        </div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return null
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header Admin */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-3">
              <Shield className="h-8 w-8 text-blue-600" />
              <div>
                <h1 className="text-xl font-semibold text-gray-900">
                  Admin Dashboard
                </h1>
                <p className="text-sm text-gray-500">
                  Integração WhatsApp - Monitoramento
                </p>
              </div>
            </div>
            <Button
              variant="outline"
              onClick={handleLogout}
              className="flex items-center space-x-2"
            >
              <LogOut className="h-4 w-4" />
              <span>Sair</span>
            </Button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <WhatsAppIntegrationDashboard />
      </div>
    </div>
  )
}
