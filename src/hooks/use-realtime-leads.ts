'use client'

import { useEffect, useState, useMemo } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useLeads } from './use-leads'
import { LeadWithDetails } from './use-leads'

export function useRealtimeLeads() {
  const { pipelineStages, refetch } = useLeads()
  const [notifications, setNotifications] = useState<Array<{
    id: string
    type: 'lead_created' | 'lead_updated' | 'lead_moved' | 'lead_won' | 'lead_lost'
    message: string
    lead: LeadWithDetails
    timestamp: Date
    read: boolean
  }>>([])

  // ✅ Criar instância do cliente Supabase
  const supabase = useMemo(() => createClient(), [])

  useEffect(() => {
    // ✅ Remover subscription duplicada - use-leads.ts já cuida disso
    // Apenas criar notificações baseadas nas mudanças que já estão sendo detectadas
    // Não chamar refetch() para evitar conflitos e re-renders desnecessários
    
    // Usar um canal diferente apenas para notificações, sem refetch
    const leadsSubscription = supabase
      .channel('leads_notifications_only')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'leads'
        },
        async (payload) => {
          console.log('Lead change detected (notification only):', payload)
          
          // ✅ NÃO chamar refetch() - use-leads.ts já atualiza os dados
          // Apenas criar notificação
          const notification = {
            id: `notification_${Date.now()}_${Math.random()}`,
            type: getNotificationType(payload.eventType, payload.new),
            message: getNotificationMessage(payload.eventType, payload.new, payload.old),
            lead: payload.new as LeadWithDetails,
            timestamp: new Date(),
            read: false
          }
          
          setNotifications(prev => [notification, ...prev.slice(0, 9)]) // Manter apenas 10 notificações
        }
      )
      .subscribe()

    return () => {
      leadsSubscription.unsubscribe()
    }
  }, [supabase]) // ✅ Remover refetch das dependências

  const getNotificationType = (eventType: string, newData: any): 'lead_created' | 'lead_updated' | 'lead_moved' | 'lead_won' | 'lead_lost' => {
    switch (eventType) {
      case 'INSERT':
        return 'lead_created'
      case 'UPDATE':
        if (newData.status === 'WON') return 'lead_won'
        if (newData.status === 'LOST') return 'lead_lost'
        if (newData.pipeline_stage !== undefined) return 'lead_moved'
        return 'lead_updated'
      case 'DELETE':
        return 'lead_updated'
      default:
        return 'lead_updated'
    }
  }

  const getNotificationMessage = (eventType: string, newData: any, oldData: any) => {
    const leadName = newData?.full_name || newData?.contact?.name || 'Lead'
    
    switch (eventType) {
      case 'INSERT':
        return `${leadName} foi adicionado ao pipeline`
      case 'UPDATE':
        // Verificar se mudou de estágio (pipeline_stage)
        if (newData.pipeline_stage && newData.pipeline_stage !== oldData?.pipeline_stage) {
          return `${leadName} movido para ${getStageName(newData.pipeline_stage)}`
        }
        // Verificar se mudou de status
        if (newData.status !== oldData?.status) {
          return `${leadName} movido para ${getStatusName(newData.status)}`
        }
        return `${leadName} foi atualizado`
      case 'DELETE':
        return `Lead ${leadName} foi removido`
      default:
        return `Lead ${leadName} foi modificado`
    }
  }

  const getStageName = (stage: string) => {
    const stageMap: Record<string, string> = {
      'new_ai': 'Novos Leads IA',
      'new': 'Novos Leads Manual',
      'qualified': 'Qualificados',
      'meeting': 'Agendados',
      'negotiation': 'Negociação',
      'won': 'Fechados',
      'lost': 'Perdidos'
    }
    return stageMap[stage] || stage
  }

  const getStatusName = (status: string) => {
    const statusMap: Record<string, string> = {
      'NEW': 'Novos Leads',
      'QUALIFIED': 'Qualificados',
      'NEGOTIATION': 'Negociação',
      'WON': 'Fechados',
      'LOST': 'Perdidos'
    }
    return statusMap[status] || status
  }

  const markNotificationAsRead = (notificationId: string) => {
    setNotifications(prev => 
      prev.map(notif => 
        notif.id === notificationId 
          ? { ...notif, read: true }
          : notif
      )
    )
  }

  const markAllAsRead = () => {
    setNotifications(prev => 
      prev.map(notif => ({ ...notif, read: true }))
    )
  }

  const clearNotifications = () => {
    setNotifications([])
  }

  return {
    notifications,
    markNotificationAsRead,
    markAllAsRead,
    clearNotifications,
    unreadCount: notifications.filter(n => !n.read).length
  }
}
