'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { ArrowLeft, Shield, LogOut } from 'lucide-react'
import dynamic from 'next/dynamic'

// Lazy load ProductionMonitoringDashboard (dashboard pesado com métricas em tempo real)
const ProductionMonitoringDashboard = dynamic(() => import('@/components/monitoring/ProductionMonitoringDashboard').then(mod => ({ default: mod.ProductionMonitoringDashboard })), {
  loading: () => <div className="h-screen flex items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600"></div></div>,
  ssr: false
})
import { isAdminAuthenticated, logoutAdmin } from '@/lib/admin-auth'

export default function AdminMonitoringPage() {
  const router = useRouter()
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const checkAuth = () => {
      if (isAdminAuthenticated()) {
        setIsAuthenticated(true)
      } else {
        window.location.href = '/admin-login'
        return
      }
      setLoading(false)
    }

    checkAuth()
  }, [])

  const handleLogout = () => {
    logoutAdmin()
    window.location.href = '/admin-login'
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-2 text-gray-600">Carregando...</p>
        </div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return null
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-4">
              <Button variant="outline" onClick={() => router.back()}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Voltar
              </Button>
              <div className="flex items-center space-x-2">
                <Shield className="h-6 w-6 text-blue-600" />
                <h1 className="text-xl font-semibold text-gray-900">
                  Monitoramento de Produção
                </h1>
              </div>
            </div>
            <Button variant="outline" onClick={handleLogout}>
              <LogOut className="h-4 w-4 mr-2" />
              Sair
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <ProductionMonitoringDashboard />
      </div>
    </div>
  )
}
