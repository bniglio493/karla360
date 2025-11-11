export interface AnalyticsData {
  revenue: {
    total: number
    monthly: number
    growth: number
    byPlan: {
      CORRETOR: number
      IMOBILIARIA: number
      BROKER: number
    }
  }
  users: {
    total: number
    active: number
    newThisMonth: number
    growth: number
    byType: {
      CORRETOR: number
      IMOBILIARIA: number
      BROKER: number
    }
  }
  usage: {
    totalLeads: number
    totalContacts: number
    totalProperties: number
    totalMessages: number
    growth: {
      leads: number
      contacts: number
      properties: number
      messages: number
    }
  }
  performance: {
    avgResponseTime: number
    conversionRate: number
    satisfactionScore: number
    uptime: number
  }
  monthlyTrends: Array<{
    month: string
    revenue: number
    users: number
    leads: number
    deals: number
  }>
  topFeatures: Array<{
    name: string
    usage: number
    growth: number
  }>
}

export interface CorretorAnalyticsData {
  funnel: Array<{
    stage: string
    count: number
    percentage: number
    color: string
  }>
  channels: Array<{
    name: string
    leads: number
    qualified: number
    won: number
    revenue: number
    color: string
    conversionRate?: number
  }>
  monthlyStats: Array<{
    month: string
    leads: number
    qualified: number
    deals: number
    revenue: number
  }>
  realTimeMetrics: {
    activeLeads: number
    unreadMessages: number
    pendingTasks: number
    todayRevenue: number
  }
  insights: Array<{
    type: 'success' | 'warning' | 'info'
    title: string
    description: string
    impact: string
  }>
}

