import { PlanEstimationResult } from '@/lib/planning/blueprint'

export interface RecommendationContext {
  estimation: PlanEstimationResult
  periodDays: number
  organizationName?: string
}

export interface PlanningRecommendation {
  type: 'strategy' | 'optimization' | 'automation' | 'timing' | 'pricing' | 'follow_up'
  title: string
  description: string
  impact: 'low' | 'medium' | 'high'
  effort: 'low' | 'medium' | 'high'
  estimatedImprovement?: string
}

const pluralize = (value: number, singular: string, plural: string) => {
  return `${value.toLocaleString('pt-BR')} ${value === 1 ? singular : plural}`
}

export function generateDeterministicRecommendations(context: RecommendationContext): PlanningRecommendation[] {
  const { estimation, periodDays } = context
  const normalizedPeriod = Math.max(15, periodDays)
  const weeks = Math.max(1, Math.ceil(normalizedPeriod / 7))

  const leadsPorDia = Math.max(1, Math.ceil(estimation.leadsTotalTarget / normalizedPeriod))
  const leadsQualificadosPorDia = Math.max(1, Math.ceil(estimation.leadsQualifiedTarget / normalizedPeriod))
  const visitasPorSemana = Math.max(1, Math.ceil(estimation.visitsTarget / weeks))
  const agendamentosPorSemana = Math.max(1, Math.ceil(estimation.scheduledTarget / weeks))
  const propostasNecessarias = estimation.proposalsTarget
  const vendasNecessarias = estimation.salesTarget

  const recs: PlanningRecommendation[] = [
    {
      type: 'strategy',
      title: `Gerar ${pluralize(leadsPorDia, 'lead qualificado', 'leads qualificados')} por dia`,
      description: `Para atingir a meta de comissão ${estimation.targetCommission.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })} em ${periodDays} dias, você precisa manter uma cadência mínima de ${pluralize(leadsPorDia, 'lead qualificado', 'leads qualificados')} por dia (${pluralize(estimation.leadsTotalTarget, 'lead', 'leads')} no período). Ajuste campanhas, fontes e tempo de prospecção para garantir essa volumetria.`,
      impact: 'high',
      effort: 'medium',
      estimatedImprovement: '+15% geração de oportunidades'
    },
    {
      type: 'follow_up',
      title: `Garantir ${pluralize(visitasPorSemana, 'visita guiada', 'visitas guiadas')} por semana`,
      description: `O plano exige ${pluralize(estimation.visitsTarget, 'visita', 'visitas')} efetivas, o que equivale a ${pluralize(visitasPorSemana, 'visita', 'visitas')} por semana. Priorize confirmações no dia anterior, lembretes automáticos e roteiros com diferenciais do imóvel para reduzir no-show e avançar nos agendamentos.`,
      impact: 'high',
      effort: 'medium',
      estimatedImprovement: '+18% conversão em propostas'
    },
    {
      type: 'optimization',
      title: `Fechar ${pluralize(vendasNecessarias, 'venda', 'vendas')} a partir de ${pluralize(propostasNecessarias, 'proposta', 'propostas')}`,
      description: `Com ${pluralize(propostasNecessarias, 'proposta', 'propostas')} na mesa, manter scripts de negociação (gatilhos de urgência, ancoragem com condições especiais) e follow-ups em até 24h é crítico. Revise objeções frequentes, prepare contra-argumentos e envolva decisores para transformar as propostas em ${pluralize(vendasNecessarias, 'venda', 'vendas')} reais.`,
      impact: 'medium',
      effort: 'medium',
      estimatedImprovement: '+12% conversão em vendas'
    }
  ]

  if (estimation.scheduledTarget > estimation.visitsTarget) {
    recs.push({
      type: 'automation',
      title: 'Automatizar lembretes de agendamento e pós-visita',
      description: `São necessários ${pluralize(estimation.scheduledTarget, 'agendamento', 'agendamentos')} (${pluralize(agendamentosPorSemana, 'agendamento', 'agendamentos')} por semana). Configure lembretes automáticos (WhatsApp, e-mail) e follow-up pós-visita nas primeiras 2h para manter o funil aquecido e reduzir cancelamentos.`,
      impact: 'medium',
      effort: 'low',
      estimatedImprovement: '+10% taxa de comparecimento'
    })
  }

  recs.unshift({
    type: 'timing',
    title: `Distribuição diária de esforços`,
    description: `Foque em ${pluralize(leadsPorDia, 'lead', 'leads')} gerados/dia (${pluralize(leadsQualificadosPorDia, 'qualificado', 'qualificados')}), ${pluralize(visitasPorSemana, 'visita', 'visitas')} e ${pluralize(agendamentosPorSemana, 'agendamento', 'agendamentos')} por semana para manter o funil cheio e chegar ao volume de ${pluralize(vendasNecessarias, 'venda', 'vendas')} necessário.`,
    impact: 'high',
    effort: 'medium',
    estimatedImprovement: '+15% previsibilidade do funil'
  })

  return recs.slice(0, 4)
}

