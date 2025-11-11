'use client'

import { useState, useEffect } from 'react'
import { RealtimeDashboard } from '@/components/dashboard/RealtimeDashboard'
import { NotificationCenter } from '@/components/notifications/NotificationCenter'
import { supabase } from '@/lib/supabase/client'

export default function RealtimeDashboardPage() {
  const [userId, setUserId] = useState<string>('')
  const [organizationId, setOrganizationId] = useState<string>('')

  // Obter dados do usuário
  useEffect(() => {
    const getUserData = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        setUserId(user.id)
        
        // Obter organização do usuário
        // Tenta primary_organization_id primeiro, depois via memberships
        let orgId: string | undefined
        
        const { data: userData } = await supabase
          .from('users')
          .select('primary_organization_id')
          .eq('id', user.id)
          .maybeSingle()
        
        if (userData?.primary_organization_id) {
          orgId = userData.primary_organization_id
        } else {
          // Fallback: buscar via memberships
          const { data: membership } = await supabase
            .from('memberships')
            .select('organization_id')
            .eq('user_id', user.id)
            .eq('is_active', true)
            .maybeSingle()
          
          if (membership?.organization_id) {
            orgId = membership.organization_id
          }
        }
        
        if (orgId) {
          setOrganizationId(orgId)
        }
      }
    }
    
    getUserData()
  }, [])

  if (!userId || !organizationId) {
    return (
      <div className="container mx-auto py-6">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto mb-4"></div>
            <p className="text-gray-500">Carregando dashboard...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto py-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard em Tempo Real</h1>
          <p className="text-gray-600">Monitoramento ao vivo do sistema WhatsApp</p>
        </div>
        
        {/* Centro de Notificações */}
        <NotificationCenter 
          userId={userId} 
          organizationId={organizationId} 
        />
      </div>

      {/* Dashboard */}
      <RealtimeDashboard 
        organizationId={organizationId}
        className="max-w-4xl"
      />
    </div>
  )
}
