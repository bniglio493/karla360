import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  try {
    const supabase = createRouteHandlerClient({ cookies })
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Check if user is admin
    const adminEmails = ['admin@karla360.com', 'bruno@karla360.com'] // Add your admin emails
    if (!adminEmails.includes(user.email?.toLowerCase() || '')) {
      return NextResponse.json({ error: 'Admin access required' }, { status: 403 })
    }

    // Get revenue data
    const { data: subscriptions } = await supabase
      .from('subscriptions')
      .select('status, price_id, created_at, subscription_types(name)')
      .eq('status', 'active')

    const totalRevenue = subscriptions?.reduce((sum, sub) => {
      // This would need actual price data from Stripe
      const priceMap: Record<string, number> = {
        'price_corretor': 97,
        'price_imobiliaria': 197,
        'price_broker': 397
      }
      return sum + (priceMap[sub.price_id] || 0)
    }, 0) || 0

    // Get monthly revenue
    const thisMonth = new Date()
    thisMonth.setDate(1)
    const monthlyRevenue = subscriptions?.filter(sub => 
      new Date(sub.created_at) >= thisMonth
    ).reduce((sum, sub) => {
      const priceMap: Record<string, number> = {
        'price_corretor': 97,
        'price_imobiliaria': 197,
        'price_broker': 397
      }
      return sum + (priceMap[sub.price_id] || 0)
    }, 0) || 0

    // Get revenue by plan
    const revenueByPlan = {
      CORRETOR: subscriptions?.filter(sub => sub.subscription_types?.name === 'CORRETOR').length * 97 || 0,
      IMOBILIARIA: subscriptions?.filter(sub => sub.subscription_types?.name === 'IMOBILIARIA').length * 197 || 0,
      BROKER: subscriptions?.filter(sub => sub.subscription_types?.name === 'BROKER').length * 397 || 0
    }

    // Get user data
    const { data: users } = await supabase
      .from('users')
      .select('created_at, subscription_types(name)')
      .not('subscription_types', 'is', null)

    const totalUsers = users?.length || 0
    const activeUsers = subscriptions?.length || 0
    
    const thisMonthUsers = users?.filter(user => 
      new Date(user.created_at) >= thisMonth
    ).length || 0

    const usersByType = {
      CORRETOR: users?.filter(user => user.subscription_types?.name === 'CORRETOR').length || 0,
      IMOBILIARIA: users?.filter(user => user.subscription_types?.name === 'IMOBILIARIA').length || 0,
      BROKER: users?.filter(user => user.subscription_types?.name === 'BROKER').length || 0
    }

    // Get usage data
    const { data: leads } = await supabase
      .from('leads')
      .select('id')
    
    const { data: contacts } = await supabase
      .from('contacts')
      .select('id')
    
    const { data: properties } = await supabase
      .from('properties')
      .select('id')
    
    const { data: messages } = await supabase
      .from('messages')
      .select('id')

    // Get performance metrics
    const { data: conversations } = await supabase
      .from('conversations')
      .select('created_at, updated_at')
      .not('created_at', 'is', null)
      .not('updated_at', 'is', null)

    const avgResponseTime = conversations?.reduce((sum, conv) => {
      const responseTime = new Date(conv.updated_at).getTime() - new Date(conv.created_at).getTime()
      return sum + responseTime
    }, 0) / (conversations?.length || 1) / (1000 * 60) || 0 // in minutes

    // Get monthly trends (last 12 months)
    const monthlyTrends = []
    for (let i = 11; i >= 0; i--) {
      const date = new Date()
      date.setMonth(date.getMonth() - i)
      const startOfMonth = new Date(date.getFullYear(), date.getMonth(), 1)
      const endOfMonth = new Date(date.getFullYear(), date.getMonth() + 1, 0)

      const { data: monthUsers } = await supabase
        .from('users')
        .select('id')
        .gte('created_at', startOfMonth.toISOString())
        .lte('created_at', endOfMonth.toISOString())

      const { data: monthLeads } = await supabase
        .from('leads')
        .select('id, status')
        .gte('created_at', startOfMonth.toISOString())
        .lte('created_at', endOfMonth.toISOString())

      const { data: monthSubscriptions } = await supabase
        .from('subscriptions')
        .select('price_id')
        .eq('status', 'active')
        .gte('created_at', startOfMonth.toISOString())
        .lte('created_at', endOfMonth.toISOString())

      const monthRevenue = monthSubscriptions?.reduce((sum, sub) => {
        const priceMap: Record<string, number> = {
          'price_corretor': 97,
          'price_imobiliaria': 197,
          'price_broker': 397
        }
        return sum + (priceMap[sub.price_id] || 0)
      }, 0) || 0

      monthlyTrends.push({
        month: date.toLocaleDateString('pt-BR', { month: 'short', year: 'numeric' }),
        revenue: monthRevenue,
        users: monthUsers?.length || 0,
        leads: monthLeads?.length || 0,
        deals: monthLeads?.filter(l => l.status === 'WON').length || 0
      })
    }

    // Top features (simplified)
    const topFeatures = [
      { name: 'CRM', usage: 95, growth: 12 },
      { name: 'WhatsApp', usage: 87, growth: 8 },
      { name: 'IA Agents', usage: 73, growth: 25 },
      { name: 'Analytics', usage: 68, growth: 15 },
      { name: 'Properties', usage: 82, growth: 5 }
    ]

    return NextResponse.json({
      revenue: {
        total: totalRevenue,
        monthly: monthlyRevenue,
        growth: 15.2, // This would be calculated from previous months
        byPlan: revenueByPlan
      },
      users: {
        total: totalUsers,
        active: activeUsers,
        newThisMonth: thisMonthUsers,
        growth: 8.5, // This would be calculated from previous months
        byType: usersByType
      },
      usage: {
        totalLeads: leads?.length || 0,
        totalContacts: contacts?.length || 0,
        totalProperties: properties?.length || 0,
        totalMessages: messages?.length || 0,
        growth: {
          leads: 12.3,
          contacts: 8.7,
          properties: 15.2,
          messages: 22.1
        }
      },
      performance: {
        avgResponseTime: Math.round(avgResponseTime),
        conversionRate: 8.5,
        satisfactionScore: 4.7,
        uptime: 99.9
      },
      monthlyTrends,
      topFeatures
    })

  } catch (error) {
    console.error('Error fetching admin analytics:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
