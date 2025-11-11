import { addDays, differenceInCalendarDays, parseISO } from 'date-fns'

export interface BlueprintGoalDefinition {
  key: string
  label: string
  description: string
  unit: 'currency' | 'number' | 'percentage'
  defaultTarget: number
  suffix: string
}

export interface BlueprintMetricDefinition {
  key: string
  metricName: string
  targetValue: number
  unit: 'number' | 'currency' | 'percentage'
}

export interface BlueprintTaskDefinition {
  title: string
  description: string
  priority: 'low' | 'medium' | 'high' | 'urgent'
  estimatedTime?: string
  dueOffsetDays?: number
  sortOrder: number
}

export interface BlueprintSprintDefinition {
  key: string
  title: string
  description: string
  startOffsetDays: number
  durationDays: number
  defaultStatus: 'pending' | 'active'
  tasks: BlueprintTaskDefinition[]
  metrics?: BlueprintMetricDefinition[]
}

export interface BlueprintDailyTaskDefinition {
  title: string
  description: string
  category: 'sales' | 'marketing' | 'admin' | 'follow_up' | 'prospecting' | 'general'
  priority: 'low' | 'medium' | 'high' | 'urgent'
  estimatedTime?: string
}

export interface BlueprintRecommendationDefinition {
  type: 'strategy' | 'optimization' | 'automation' | 'timing' | 'pricing' | 'follow_up'
  title: string
  description: string
  impact: 'low' | 'medium' | 'high'
  effort: 'low' | 'medium' | 'high'
  estimatedImprovement?: string
}

export interface PlanningBlueprintDefinition {
  goals: BlueprintGoalDefinition[]
  sprints: BlueprintSprintDefinition[]
  dailyTasks: BlueprintDailyTaskDefinition[]
  recommendations: BlueprintRecommendationDefinition[]
}

export const DEFAULT_PLANNING_PERIOD_DAYS = 90
export const DEFAULT_COMMISSION_PER_SALE = 5000

export interface PlanEstimationResult {
  salesTarget: number
  proposalsTarget: number
  visitsTarget: number
  scheduledTarget: number
  leadsQualifiedTarget: number
  leadsTotalTarget: number
  targetCommission: number
  commissionPerSale: number
  periodDays: number
  perDay: {
    leadsTotal: number
    leadsQualified: number
    scheduled: number
    visits: number
  }
  perWeek: {
    leadsTotal: number
    leadsQualified: number
    scheduled: number
    visits: number
  }
}

const CONVERSION_RATES = {
  proposalToSale: 0.2,
  visitToProposal: 0.5,
  scheduledToVisit: 0.65,
  qualifiedToScheduled: 0.6,
  leadToQualified: 0.25
}

const clampPositiveNumber = (value?: number, fallback = 0) => {
  if (typeof value !== 'number' || Number.isNaN(value) || value <= 0) {
    return fallback
  }
  return value
}

const ceilDiv = (value: number, rate: number) => {
  if (rate <= 0) return 0
  return Math.ceil(value / rate)
}

export function estimateBlueprintTargets(targetCommission: number, commissionPerSale?: number): PlanEstimationResult {
  const commissionTarget = clampPositiveNumber(targetCommission)
  const saleCommission = clampPositiveNumber(commissionPerSale, DEFAULT_COMMISSION_PER_SALE)

  if (commissionTarget <= 0 || saleCommission <= 0) {
    return {
      salesTarget: 0,
      proposalsTarget: 0,
      visitsTarget: 0,
      scheduledTarget: 0,
      leadsQualifiedTarget: 0,
      leadsTotalTarget: 0,
      targetCommission: commissionTarget,
      commissionPerSale: saleCommission,
      periodDays: DEFAULT_PLANNING_PERIOD_DAYS,
      perDay: {
        leadsTotal: 0,
        leadsQualified: 0,
        scheduled: 0,
        visits: 0
      },
      perWeek: {
        leadsTotal: 0,
        leadsQualified: 0,
        scheduled: 0,
        visits: 0
      }
    }
  }

  const salesTarget = Math.max(1, Math.ceil(commissionTarget / saleCommission))
  const proposalsTarget = ceilDiv(salesTarget, CONVERSION_RATES.proposalToSale)
  const visitsTarget = ceilDiv(proposalsTarget, CONVERSION_RATES.visitToProposal)
  const scheduledTarget = ceilDiv(visitsTarget, CONVERSION_RATES.scheduledToVisit)
  const leadsQualifiedTarget = ceilDiv(scheduledTarget, CONVERSION_RATES.qualifiedToScheduled)
  const leadsTotalTarget = ceilDiv(leadsQualifiedTarget, CONVERSION_RATES.leadToQualified)
  const periodDays = DEFAULT_PLANNING_PERIOD_DAYS
  const weeks = Math.max(1, periodDays / 7)

  return {
    salesTarget,
    proposalsTarget,
    visitsTarget,
    scheduledTarget,
    leadsQualifiedTarget,
    leadsTotalTarget,
    targetCommission: commissionTarget,
    commissionPerSale: saleCommission,
    periodDays,
    perDay: {
      leadsTotal: Math.max(1, Math.ceil(leadsTotalTarget / periodDays)),
      leadsQualified: Math.max(1, Math.ceil(leadsQualifiedTarget / periodDays)),
      scheduled: Math.max(1, Math.ceil(scheduledTarget / periodDays)),
      visits: Math.max(1, Math.ceil(visitsTarget / periodDays))
    },
    perWeek: {
      leadsTotal: Math.max(1, Math.ceil(leadsTotalTarget / weeks)),
      leadsQualified: Math.max(1, Math.ceil(leadsQualifiedTarget / weeks)),
      scheduled: Math.max(1, Math.ceil(scheduledTarget / weeks)),
      visits: Math.max(1, Math.ceil(visitsTarget / weeks))
    }
  }
}

export const karla90DayBlueprint: PlanningBlueprintDefinition = {
  goals: [
    {
      key: 'revenue',
      label: 'Receita',
      description:
        'Gerar previsibilidade de uma venda qualificada por mês com ticket médio de 300 mil.',
      unit: 'currency',
      defaultTarget: 900000,
      suffix: 'Receita'
    },
    {
      key: 'leads',
      label: 'Leads Qualificados',
      description:
        'Manter funil cheio com leads pré-qualificados provenientes de canais digitais e indicações.',
      unit: 'number',
      defaultTarget: 120,
      suffix: 'Leads Qualificados'
    },
    {
      key: 'visits',
      label: 'Visitas Guiadas',
      description:
        'Agendar visitas presenciais ou virtuais suficientes para sustentar uma venda por mês.',
      unit: 'number',
      defaultTarget: 45,
      suffix: 'Visitas Guiadas'
    }
  ],
  sprints: [
    {
      key: 'sprint_authority',
      title: 'Sprint 1 • Autoridade e Topo de Funil',
      description:
        'Construir presença digital forte, lançar anúncios base e ativar networking local.',
      startOffsetDays: 0,
      durationDays: 30,
      defaultStatus: 'active',
      tasks: [
        {
          title: 'Mapear persona ideal e proposta de valor',
          description:
            'Definir perfis-alvo, dores e argumentos consultivos alinhados ao mercado local.',
          priority: 'high',
          estimatedTime: '3h',
          dueOffsetDays: 2,
          sortOrder: 0
        },
        {
          title: 'Montar calendário editorial omnicanal',
          description: 'Planejar 12 peças para Instagram, LinkedIn, TikTok e e-mail semanal.',
          priority: 'high',
          estimatedTime: '4h',
          dueOffsetDays: 5,
          sortOrder: 1
        },
        {
          title: 'Configurar campanhas Meta Ads de geração de leads',
          description:
            'Criar conjunto Always-On com criativos para imóveis destaque + remarketing.',
          priority: 'high',
          estimatedTime: '5h',
          dueOffsetDays: 7,
          sortOrder: 2
        },
        {
          title: 'Ativar automação de qualificação com IA Karla360',
          description: 'Personalizar roteiros de triagem, agendamento automático e etiquetagem.',
          priority: 'medium',
          estimatedTime: '3h',
          dueOffsetDays: 10,
          sortOrder: 3
        },
        {
          title: 'Organizar networking estratégico',
          description: 'Reservar cafés, eventos ou visitas a imobiliárias parceiras (3 encontros).',
          priority: 'medium',
          estimatedTime: '2h',
          dueOffsetDays: 14,
          sortOrder: 4
        }
      ],
      metrics: [
        {
          key: 'leads_topo_funil',
          metricName: 'leads_topo_funil',
          targetValue: 60,
          unit: 'number'
        }
      ]
    },
    {
      key: 'sprint_conversion',
      title: 'Sprint 2 • Conversão e Visitas',
      description:
        'Otimizar campanhas, intensificar follow-up assistido por IA e gerar visitas qualificadas.',
      startOffsetDays: 30,
      durationDays: 30,
      defaultStatus: 'pending',
      tasks: [
        {
          title: 'Otimizar campanhas com base nos primeiros 30 dias',
          description: 'Ajustar verba, públicos Lookalike e landing pages com resultados reais.',
          priority: 'high',
          estimatedTime: '4h',
          dueOffsetDays: 35,
          sortOrder: 0
        },
        {
          title: 'Realizar roleplays semanais com scripts IA',
          description: 'Treinar objeções e posicionamento consultivo com feedback gravado.',
          priority: 'medium',
          estimatedTime: '2h',
          dueOffsetDays: 38,
          sortOrder: 1
        },
        {
          title: 'Planejar evento aberto / open house',
          description: 'Definir imóvel âncora, lista VIP e plano de convites multicanal.',
          priority: 'high',
          estimatedTime: '5h',
          dueOffsetDays: 42,
          sortOrder: 2
        },
        {
          title: 'Implantar playbook follow-up 24h multi-toque',
          description: 'Sequências via WhatsApp, ligação e e-mail automatizadas pelo Karla360.',
          priority: 'high',
          estimatedTime: '3h',
          dueOffsetDays: 45,
          sortOrder: 3
        },
        {
          title: 'Produzir conteúdo de prova social e estudos de caso',
          description:
            'Coletar depoimentos, filmar bastidores de visitas e publicar semanalmente.',
          priority: 'medium',
          estimatedTime: '4h',
          dueOffsetDays: 48,
          sortOrder: 4
        }
      ],
      metrics: [
        {
          key: 'visitas_qualificadas',
          metricName: 'visitas_qualificadas',
          targetValue: 20,
          unit: 'number'
        }
      ]
    },
    {
      key: 'sprint_closing',
      title: 'Sprint 3 • Fechamento e Pós-Venda',
      description:
        'Focar em propostas, negociação consultiva e fidelização de quem já avançou no funil.',
      startOffsetDays: 60,
      durationDays: 30,
      defaultStatus: 'pending',
      tasks: [
        {
          title: 'Rodar mutirão de revisita com potenciais compradores',
          description: 'Reativar leads quentes, agendar visitas VIP e reforçar urgência.',
          priority: 'high',
          estimatedTime: '4h',
          dueOffsetDays: 66,
          sortOrder: 0
        },
        {
          title: 'Criar pacotes financeiros com parceiros',
          description: 'Enviar simulações de financiamento, escrituras e benefícios exclusivos.',
          priority: 'medium',
          estimatedTime: '3h',
          dueOffsetDays: 70,
          sortOrder: 1
        },
        {
          title: 'Negociação consultiva assistida por IA',
          description:
            'Utilizar assistente para sugerir argumentos, âncoras e follow-ups personalizados.',
          priority: 'high',
          estimatedTime: '2h',
          dueOffsetDays: 74,
          sortOrder: 2
        },
        {
          title: 'Programa de indicação pós-venda',
          description: 'Criar sequência de 3 touchpoints pós-fechamento pedindo recomendações.',
          priority: 'medium',
          estimatedTime: '2h',
          dueOffsetDays: 82,
          sortOrder: 3
        },
        {
          title: 'Revisar métricas e ajustar plano Q2',
          description: 'Consolidar aprendizados, CAC, conversão e roadmap de melhorias.',
          priority: 'medium',
          estimatedTime: '4h',
          dueOffsetDays: 88,
          sortOrder: 4
        }
      ],
      metrics: [
        {
          key: 'propostas_fechadas',
          metricName: 'propostas_fechadas',
          targetValue: 3,
          unit: 'number'
        }
      ]
    }
  ],
  dailyTasks: [
    {
      title: 'Prospectar 10 novos contatos estratégicos',
      description: 'LinkedIn, grupos locais e indicações do CRM. Registrar notas rápidas.',
      category: 'prospecting',
      priority: 'high',
      estimatedTime: '45m'
    },
    {
      title: 'Disparar follow-up com script IA para leads mornos',
      description: 'Utilizar sequências Karla360 (voz + WhatsApp) com CTA de visita.',
      category: 'follow_up',
      priority: 'high',
      estimatedTime: '1h'
    },
    {
      title: 'Publicar conteúdo rápido nos stories e reels',
      description: 'Mostrar bastidores, clientes atendidos e gatilho de urgência.',
      category: 'marketing',
      priority: 'medium',
      estimatedTime: '30m'
    },
    {
      title: 'Atualizar pipeline e tarefas no CRM',
      description: 'Validar status, registrar feedback das visitas e ajustar próximos passos.',
      category: 'admin',
      priority: 'medium',
      estimatedTime: '20m'
    }
  ],
  recommendations: [
    {
      type: 'strategy',
      title: 'Segmentar campanha Google focada em intenção local',
      description:
        'Ativar grupo "comprar apartamento T2 Porto" com anúncios responsivos e CTA para tour virtual.',
      impact: 'high',
      effort: 'medium',
      estimatedImprovement: '+18% leads qualificados'
    },
    {
      type: 'optimization',
      title: 'Replanejar janelas de ligações',
      description:
        'Dados mostram maior resposta entre 11h-13h e 17h-19h. Ajuste agendas automáticas da IA.',
      impact: 'medium',
      effort: 'low',
      estimatedImprovement: '+12% conversão em visitas'
    },
    {
      type: 'automation',
      title: 'Ativar sequência multicanal 3 toques',
      description: 'Configurar fluxo IA (voz + WhatsApp + e-mail) para leads que não respondem em 48h.',
      impact: 'high',
      effort: 'medium',
      estimatedImprovement: '+22% reativação de oportunidades'
    }
  ]
}

export function normalizeDateInput(date: string | Date): Date {
  return date instanceof Date ? date : parseISO(date)
}

export function addBusinessDays(startDate: Date, days: number): Date {
  return addDays(startDate, days)
}

export function calculateEndDate(startDate: Date, desiredEndDate?: Date, periodDays?: number) {
  if (desiredEndDate) {
    return desiredEndDate
  }

  const duration = periodDays ?? DEFAULT_PLANNING_PERIOD_DAYS
  return addDays(startDate, duration)
}

export function ensureValidPeriod(startDate: Date, endDate: Date) {
  const diff = differenceInCalendarDays(endDate, startDate)
  if (diff < 1) {
    throw new Error('End date must be after start date')
  }
  return diff
}

