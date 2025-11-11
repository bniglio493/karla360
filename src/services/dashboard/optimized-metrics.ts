/**
 * Serviços Otimizados de Métricas
 * 
 * Usa views materializadas para melhor performance
 */

import { createClient } from '@/lib/supabase/server'

export interface OptimizedLeadMetrics {
  total_leads: number
  qualified_leads: number
  deals_closed: number
  leads_this_month: number
  avg_score: number
  total_revenue: number
}

export interface OptimizedMessageMetrics {
  unread_messages: number
  messages_today: number
  messages_this_week: number
  active_contacts_today: number
}

/**
 * Busca métricas de leads usando view materializada (muito mais rápido)
 */
export async function getOptimizedLeadMetrics(
  organizationId: string
): Promise<OptimizedLeadMetrics | null> {
  try {
    const supabase = await createClient()
    
    const { data, error } = await supabase
      .from('mv_lead_stats_by_org')
      .select('*')
      .eq('organization_id', organizationId)
      .single()

    if (error) {
      // Se view materializada não existe, fallback para query direta
      if (error.code === '42P01') {
        console.warn('View materializada não encontrada, usando query direta')
        return await getLeadMetricsDirect(organizationId, supabase)
      }
      console.error('Erro ao buscar métricas otimizadas:', error)
      return null
    }

    return {
      total_leads: data.total_leads || 0,
      qualified_leads: data.qualified_leads || 0,
      deals_closed: data.deals_closed || 0,
      leads_this_month: data.leads_this_month || 0,
      avg_score: data.avg_score || 0,
      total_revenue: data.total_revenue || 0
    }
  } catch (error) {
    console.error('Erro inesperado ao buscar métricas otimizadas:', error)
    return null
  }
}

/**
 * Busca métricas de mensagens usando view materializada
 */
export async function getOptimizedMessageMetrics(
  organizationId: string
): Promise<OptimizedMessageMetrics | null> {
  try {
    const supabase = await createClient()
    
    const { data, error } = await supabase
      .from('mv_message_stats_by_org')
      .select('*')
      .eq('organization_id', organizationId)
      .single()

    if (error) {
      if (error.code === '42P01') {
        console.warn('View materializada não encontrada, usando query direta')
        return await getMessageMetricsDirect(organizationId, supabase)
      }
      console.error('Erro ao buscar métricas de mensagens:', error)
      return null
    }

    return {
      unread_messages: data.unread_messages || 0,
      messages_today: data.messages_today || 0,
      messages_this_week: data.messages_this_week || 0,
      active_contacts_today: data.active_contacts_today || 0
    }
  } catch (error) {
    console.error('Erro inesperado ao buscar métricas de mensagens:', error)
    return null
  }
}

/**
 * Fallback: Query direta quando view materializada não está disponível
 */
async function getLeadMetricsDirect(organizationId: string, supabase: any) {
  const { data, error } = await supabase.rpc('get_lead_metrics', {
    org_id: organizationId
  }).single()

  if (error) {
    // Se RPC não existe, fazer query manual
    const [total, qualified, closed, month, score, revenue] = await Promise.all([
      supabase.from('leads').select('id', { count: 'exact', head: true }).eq('organization_id', organizationId).is('deleted_at', null),
      supabase.from('leads').select('id', { count: 'exact', head: true }).eq('organization_id', organizationId).eq('status', 'QUALIFIED').is('deleted_at', null),
      supabase.from('leads').select('id', { count: 'exact', head: true }).eq('organization_id', organizationId).eq('stage', 'won').is('deleted_at', null),
      supabase.from('leads').select('id', { count: 'exact', head: true }).eq('organization_id', organizationId).gte('created_at', new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString()).is('deleted_at', null),
      supabase.from('leads').select('score').eq('organization_id', organizationId).not('score', 'is', null).is('deleted_at', null),
      supabase.from('leads').select('property_value').eq('organization_id', organizationId).eq('stage', 'won').is('deleted_at', null)
    ])

    return {
      total_leads: total.count || 0,
      qualified_leads: qualified.count || 0,
      deals_closed: closed.count || 0,
      leads_this_month: month.count || 0,
      avg_score: score.data?.reduce((acc: number, l: any) => acc + (l.score || 0), 0) / (score.data?.length || 1) || 0,
      total_revenue: revenue.data?.reduce((acc: number, l: any) => acc + (l.property_value || 0), 0) || 0
    }
  }

  return data
}

/**
 * Fallback: Query direta para mensagens
 */
async function getMessageMetricsDirect(organizationId: string, supabase: any) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  
  const weekAgo = new Date()
  weekAgo.setDate(weekAgo.getDate() - 7)

  const [unread, todayMsgs, weekMsgs, contacts] = await Promise.all([
    supabase.from('messages').select('id', { count: 'exact', head: true }).eq('organization_id', organizationId).eq('direction', 'INBOUND').eq('status', 'DELIVERED').is('deleted_at', null),
    supabase.from('messages').select('id', { count: 'exact', head: true }).eq('organization_id', organizationId).gte('created_at', today.toISOString()).is('deleted_at', null),
    supabase.from('messages').select('id', { count: 'exact', head: true }).eq('organization_id', organizationId).gte('created_at', weekAgo.toISOString()).is('deleted_at', null),
    supabase.from('messages').select('contact_id').eq('organization_id', organizationId).gte('created_at', today.toISOString()).is('deleted_at', null)
  ])

  return {
    unread_messages: unread.count || 0,
    messages_today: todayMsgs.count || 0,
    messages_this_week: weekMsgs.count || 0,
    active_contacts_today: new Set(contacts.data?.map((m: any) => m.contact_id) || []).size
  }
}

/**
 * Atualiza views materializadas (deve ser chamado periodicamente)
 */
export async function refreshDashboardStats() {
  try {
    const supabase = await createClient()
    
    // Atualizar stats de leads
    await supabase.rpc('refresh_lead_stats')
    
    // Atualizar stats de mensagens
    await supabase.rpc('refresh_message_stats')
    
    return { success: true }
  } catch (error) {
    console.error('Erro ao atualizar stats:', error)
    return { success: false, error }
  }
}

