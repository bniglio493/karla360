import type { CorretorAnalyticsData } from '@/types/analytics'

export const corretorAnalyticsFallback: CorretorAnalyticsData = {
  funnel: [
    { stage: 'Leads', count: 1247, percentage: 100, color: 'bg-blue-500' },
    { stage: 'Qualificados', count: 389, percentage: 31.2, color: 'bg-green-500' },
    { stage: 'Negociação', count: 156, percentage: 12.5, color: 'bg-yellow-500' },
    { stage: 'Fechados', count: 67, percentage: 5.4, color: 'bg-purple-500' },
  ],
  channels: [
    { name: 'WhatsApp', leads: 456, qualified: 142, won: 28, revenue: 1_250_000, conversionRate: 6.1, color: 'bg-green-500' },
    { name: 'Instagram', leads: 234, qualified: 78, won: 15, revenue: 680_000, conversionRate: 6.4, color: 'bg-pink-500' },
    { name: 'Email', leads: 189, qualified: 67, won: 12, revenue: 540_000, conversionRate: 6.3, color: 'bg-blue-500' },
    { name: 'Messenger', leads: 156, qualified: 45, won: 8, revenue: 360_000, conversionRate: 5.1, color: 'bg-blue-600' },
    { name: 'Site', leads: 212, qualified: 57, won: 4, revenue: 180_000, conversionRate: 1.9, color: 'bg-gray-500' },
  ],
  monthlyStats: [
    { month: 'Jan', leads: 1200, qualified: 340, deals: 58, revenue: 1_800_000 },
    { month: 'Fev', leads: 1350, qualified: 380, deals: 62, revenue: 2_100_000 },
    { month: 'Mar', leads: 1100, qualified: 320, deals: 55, revenue: 1_650_000 },
    { month: 'Abr', leads: 1400, qualified: 410, deals: 68, revenue: 2_200_000 },
    { month: 'Mai', leads: 1600, qualified: 450, deals: 72, revenue: 2_500_000 },
    { month: 'Jun', leads: 1800, qualified: 490, deals: 79, revenue: 2_800_000 },
  ],
  realTimeMetrics: {
    activeLeads: 23,
    unreadMessages: 8,
    pendingTasks: 5,
    todayRevenue: 450_000,
  },
  insights: [
    {
      type: 'success',
      title: 'Excelente Performance no WhatsApp',
      description: 'Seu canal WhatsApp está convertendo 15% melhor que a média.',
      impact: '+23% conversão',
    },
    {
      type: 'warning',
      title: 'Taxa de Conversão Baixa no Email',
      description: 'Considere melhorar o follow-up por email para aumentar conversões.',
      impact: 'Oportunidade de +12%',
    },
    {
      type: 'info',
      title: 'Pico de Leads às 14h',
      description: 'Seus leads respondem melhor no período da tarde.',
      impact: 'Otimize horários',
    },
  ],
}

