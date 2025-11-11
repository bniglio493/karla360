import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  try {
    console.info('[corretor/analytics] Incoming request')
    const supabase = createRouteHandlerClient({ cookies })
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      console.warn('[corretor/analytics] Unauthorized request - no user')
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    console.info('[corretor/analytics] Authenticated user', { userId: user.id })

    // Get user's organization
    const { data: userData, error: userError } = await supabase
      .from('users')
      .select('primary_organization_id')
      .eq('id', user.id)
      .single()

    if (userError) {
      console.error('[corretor/analytics] Error fetching user data', { userId: user.id, userError })
    }

    if (!userData) {
      console.warn('[corretor/analytics] User data not found', { userId: user.id })
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    const organizationId = userData.primary_organization_id
    console.info('[corretor/analytics] Resolved organization', { organizationId })

    // Get funnel data
    const { data: leads, error: leadsError } = await supabase
      .from('leads')
      .select('status, created_at')
      .eq('organization_id', organizationId)
      .eq('user_id', user.id)

    if (leadsError) {
      console.error('[corretor/analytics] Error fetching leads', { leadsError })
    }

    const totalLeads = leads?.length || 0
    const qualifiedLeads = leads?.filter(l => l.status === 'QUALIFIED').length || 0
    const negotiationLeads = leads?.filter(l => l.status === 'NEGOTIATION').length || 0
    const wonLeads = leads?.filter(l => l.status === 'WON').length || 0

    const funnel = [
      { stage: 'Leads', count: totalLeads, percentage: 100, color: 'bg-blue-500' },
      { stage: 'Qualificados', count: qualifiedLeads, percentage: totalLeads > 0 ? Math.round((qualifiedLeads / totalLeads) * 100 * 10) / 10 : 0, color: 'bg-green-500' },
      { stage: 'Negociação', count: negotiationLeads, percentage: totalLeads > 0 ? Math.round((negotiationLeads / totalLeads) * 100 * 10) / 10 : 0, color: 'bg-yellow-500' },
      { stage: 'Fechados', count: wonLeads, percentage: totalLeads > 0 ? Math.round((wonLeads / totalLeads) * 100 * 10) / 10 : 0, color: 'bg-purple-500' },
    ]

    // Get channel data
    const { data: conversations, error: conversationsError } = await supabase
      .from('conversations')
      .select('channel, leads(status, property_value)')
      .eq('organization_id', organizationId)
      .eq('user_id', user.id)

    if (conversationsError) {
      console.error('[corretor/analytics] Error fetching conversations', { conversationsError })
    }

    const channelStats = new Map<string, { leads: number; qualified: number; won: number; revenue: number }>()
    conversations?.forEach(conv => {
      const channel = conv.channel || 'unknown'
      if (!channelStats.has(channel)) {
        channelStats.set(channel, { leads: 0, qualified: 0, won: 0, revenue: 0 })
      }
      
      const stats = channelStats.get(channel)!
      stats.leads += 1
      
      const leadData = Array.isArray(conv.leads) ? conv.leads[0] : conv.leads
      if (leadData?.status === 'QUALIFIED') stats.qualified += 1
      if (leadData?.status === 'WON') {
        stats.won += 1
        stats.revenue += leadData.property_value || 0
      }
    })

    const channels = Array.from(channelStats.entries()).map(([name, stats]) => {
      const conversionRate = stats.leads > 0 ? Number(((stats.won / stats.leads) * 100).toFixed(1)) : 0
      return {
        name: name.charAt(0).toUpperCase() + name.slice(1),
        leads: stats.leads,
        qualified: stats.qualified,
        won: stats.won,
        revenue: stats.revenue,
        conversionRate,
        color: getChannelColor(name)
      }
    })

    // Get monthly stats (last 6 months)
    const monthlyStats = []
    for (let i = 5; i >= 0; i--) {
      const date = new Date()
      date.setMonth(date.getMonth() - i)
      const startOfMonth = new Date(date.getFullYear(), date.getMonth(), 1)
      const endOfMonth = new Date(date.getFullYear(), date.getMonth() + 1, 0)

      const { data: monthLeads } = await supabase
        .from('leads')
        .select('status, property_value')
        .eq('organization_id', organizationId)
        .eq('user_id', user.id)
        .gte('created_at', startOfMonth.toISOString())
        .lte('created_at', endOfMonth.toISOString())

      const monthLeadsCount = monthLeads?.length || 0
      const monthQualifiedCount = monthLeads?.filter(l => l.status === 'QUALIFIED').length || 0
      const monthDealsCount = monthLeads?.filter(l => l.status === 'WON').length || 0
      const monthRevenue = monthLeads?.filter(l => l.status === 'WON').reduce((sum, l) => sum + (l.property_value || 0), 0) || 0

      monthlyStats.push({
        month: date.toLocaleDateString('pt-BR', { month: 'short', year: 'numeric' }),
        leads: monthLeadsCount,
        qualified: monthQualifiedCount,
        deals: monthDealsCount,
        revenue: monthRevenue
      })
    }

    console.info('[corretor/analytics] Monthly stats computed', { months: monthlyStats.length })

    // Get real-time metrics
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)

    const { data: todayLeads, error: todayLeadsError } = await supabase
      .from('leads')
      .select('status, property_value')
      .eq('organization_id', organizationId)
      .eq('user_id', user.id)
      .gte('created_at', today.toISOString())
      .lt('created_at', tomorrow.toISOString())

    if (todayLeadsError) {
      console.error('[corretor/analytics] Error fetching today leads', { todayLeadsError })
    }

    const { data: unreadMessages, error: unreadMessagesError } = await supabase
      .from('messages')
      .select('id')
      .eq('organization_id', organizationId)
      .eq('user_id', user.id)
      .eq('is_read', false)

    if (unreadMessagesError) {
      console.error('[corretor/analytics] Error fetching unread messages', { unreadMessagesError })
    }

    const { data: pendingTasks, error: pendingTasksError } = await supabase
      .from('daily_tasks')
      .select('id')
      .eq('organization_id', organizationId)
      .eq('user_id', user.id)
      .eq('status', 'pending')
      .eq('due_date', today.toISOString().split('T')[0])

    if (pendingTasksError) {
      console.error('[corretor/analytics] Error fetching pending tasks', { pendingTasksError })
    }

    const realTimeMetrics = {
      activeLeads: leads?.filter(l => l.status === 'QUALIFIED' || l.status === 'NEGOTIATION').length || 0,
      unreadMessages: unreadMessages?.length || 0,
      pendingTasks: pendingTasks?.length || 0,
      todayRevenue: todayLeads?.filter(l => l.status === 'WON').reduce((sum, l) => sum + (l.property_value || 0), 0) || 0
    }

    // Generate insights
    const insights: Array<{
      type: 'success' | 'warning' | 'info'
      title: string
      description: string
      impact: string
    }> = []
    
    // Conversion rate insight
    const conversionRate = totalLeads > 0 ? (wonLeads / totalLeads) * 100 : 0
    if (conversionRate > 10) {
      insights.push({
        type: 'success' as const,
        title: 'Excelente Taxa de Conversão',
        description: `Sua taxa de conversão está em ${conversionRate.toFixed(1)}%, acima da média do mercado.`,
        impact: '+15% performance'
      })
    } else if (conversionRate < 5) {
      insights.push({
        type: 'warning' as const,
        title: 'Taxa de Conversão Baixa',
        description: `Sua taxa de conversão está em ${conversionRate.toFixed(1)}%. Considere melhorar a qualificação de leads.`,
        impact: 'Oportunidade de melhoria'
      })
    }

    // Channel performance insight
    const bestChannel = channels.length > 0
      ? channels.reduce((best, channel) => 
          channel.conversionRate > best.conversionRate ? channel : best, channels[0])
      : null
    if (bestChannel && bestChannel.conversionRate > 0) {
      insights.push({
        type: 'info' as const,
        title: 'Melhor Canal de Performance',
        description: `${bestChannel.name} é seu canal mais eficiente com ${bestChannel.won} deals fechados.`,
        impact: 'Foque neste canal'
      })
    }

    console.info('[corretor/analytics] Responding with analytics payload', {
      funnelItems: funnel.length,
      channelCount: channels.length,
      realTimeMetrics,
      insightsCount: insights.length
    })

    return NextResponse.json({
      funnel,
      channels,
      monthlyStats,
      realTimeMetrics,
      insights
    })

  } catch (error) {
    console.error('Error fetching corretor analytics:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

function getChannelColor(channel: string): string {
  const colors: Record<string, string> = {
    whatsapp: 'bg-green-500',
    instagram: 'bg-pink-500',
    email: 'bg-blue-500',
    messenger: 'bg-blue-600',
    site: 'bg-gray-500',
    phone: 'bg-green-600',
    sms: 'bg-yellow-500'
  }
  return colors[channel.toLowerCase()] || 'bg-gray-500'
}
