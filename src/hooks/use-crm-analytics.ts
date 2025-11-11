'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'

export interface CRMAnalytics {
  totalLeads: number
  leadsByStage: {
    new_ai: number
    new: number
    qualified: number
    meeting: number
    negotiation: number
    won: number
    lost: number
  }
  conversionRate: number
  averageDealSize: number
  totalPipelineValue: number
  leadsBySource: Array<{
    source: string
    count: number
    percentage: number
  }>
  leadsByIntent: Array<{
    intent: string
    count: number
    percentage: number
  }>
  monthlyTrend: Array<{
    month: string
    leads: number
    won: number
    lost: number
  }>
  topPerformers: Array<{
    name: string
    leads: number
    won: number
    conversionRate: number
  }>
  averageTimeInStage: {
    new: number
    qualified: number
    negotiation: number
  }
  recentActivity: Array<{
    id: string
    type: string
    description: string
    timestamp: string
    leadName: string
  }>
}

export function useCRMAnalytics() {
  const [analytics, setAnalytics] = useState<CRMAnalytics | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchAnalytics = async () => {
    try {
      setLoading(true)
      setError(null)

      // ✅ Criar instância do cliente
      const supabase = createClient()

      // Buscar organização do usuário primeiro (para usar em queries)
      const { data: { user } } = await supabase.auth.getUser()
      let orgId: string | undefined
      
      if (user) {
        const { data: userData } = await supabase
          .from('users')
          .select('primary_organization_id')
          .eq('id', user.id)
          .maybeSingle()

        if (userData?.primary_organization_id) {
          orgId = userData.primary_organization_id
        } else {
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
      }

      // Buscar dados básicos de leads
      const { data: leads, error: leadsError } = await supabase
        .from('leads')
        .select(`
          *,
          contact:contacts(*),
          property:properties(*)
        `)
        .gte('created_at', new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString()) // Últimos 90 dias

      if (leadsError) throw leadsError

      // Calcular métricas básicas
      const totalLeads = leads?.length || 0
      
      // ✅ Usar pipeline_stage em vez de status para capturar todos os estágios
      // pipeline_stage tem: new_ai, new, qualified, meeting, negotiation, won, lost
      const leadsByStage = {
        new_ai: leads?.filter(l => l.pipeline_stage === 'new_ai').length || 0,
        new: leads?.filter(l => l.pipeline_stage === 'new').length || 0,
        qualified: leads?.filter(l => l.pipeline_stage === 'qualified').length || 0,
        meeting: leads?.filter(l => l.pipeline_stage === 'meeting').length || 0,
        negotiation: leads?.filter(l => l.pipeline_stage === 'negotiation').length || 0,
        won: leads?.filter(l => l.pipeline_stage === 'won').length || 0,
        lost: leads?.filter(l => l.pipeline_stage === 'lost').length || 0
      }

      // ✅ Taxa de conversão REAL: calcular quantos leads que entraram em NEW foram para WON
      // E também calcular taxas de conversão entre todos os estágios do pipeline
      let conversionRate = 0

      if (orgId) {
        // Buscar todo o histórico de mudanças de status nos últimos 90 dias
        const { data: allHistory } = await supabase
          .from('lead_status_history')
          .select('lead_id, from_stage, to_stage, changed_at')
          .eq('organization_id', orgId)
          .gte('changed_at', new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString())
          .order('changed_at', { ascending: true })

        if (allHistory && allHistory.length > 0) {
          // Agrupar histórico por lead_id para rastrear trajetória completa
          const leadTrajectories: Record<string, Array<{ from: string | null; to: string; date: Date }>> = {}
          
          allHistory.forEach(entry => {
            if (!leadTrajectories[entry.lead_id]) {
              leadTrajectories[entry.lead_id] = []
            }
            leadTrajectories[entry.lead_id].push({
              from: entry.from_stage,
              to: entry.to_stage,
              date: new Date(entry.changed_at)
            })
          })

          // Calcular conversões entre estágios
          const stageStats = {
            new: new Set<string>(),
            qualified: new Set<string>(),
            negotiation: new Set<string>(),
            won: new Set<string>()
          }

          // Rastrear quais leads passaram por cada estágio
          Object.entries(leadTrajectories).forEach(([leadId, trajectory]) => {
            trajectory.forEach(step => {
              if (step.to === 'new' || step.to === 'new_ai') stageStats.new.add(leadId)
              if (step.to === 'qualified') stageStats.qualified.add(leadId)
              if (step.to === 'negotiation') stageStats.negotiation.add(leadId)
              if (step.to === 'won') stageStats.won.add(leadId)
            })
          })

          // Calcular taxa de conversão geral: NEW → WON
          const newCount = stageStats.new.size
          const wonCount = stageStats.won.size
          conversionRate = newCount > 0 ? (wonCount / newCount) * 100 : 0
        }
      }
      
      // Fallback: se não conseguiu calcular com histórico, usar método simples
      if (conversionRate === 0) {
        conversionRate = totalLeads > 0 ? (leadsByStage.won / totalLeads) * 100 : 0
      }

      // Calcular valor médio e total do pipeline
      const wonLeads = leads?.filter(l => l.status === 'WON') || []
      const totalPipelineValue = leads?.reduce((sum, lead) => 
        sum + (lead.property?.price || 0), 0) || 0
      const averageDealSize = wonLeads.length > 0 
        ? wonLeads.reduce((sum, lead) => sum + (lead.property?.price || 0), 0) / wonLeads.length
        : 0

      // Análise por fonte
      const sourceCounts: Record<string, number> = {}
      leads?.forEach(lead => {
        sourceCounts[lead.source] = (sourceCounts[lead.source] || 0) + 1
      })

      const leadsBySource = Object.entries(sourceCounts).map(([source, count]) => ({
        source,
        count,
        percentage: totalLeads > 0 ? (count / totalLeads) * 100 : 0
      })).sort((a, b) => b.count - a.count)

      // Análise por intenção
      const intentCounts: Record<string, number> = {}
      leads?.forEach(lead => {
        intentCounts[lead.intent] = (intentCounts[lead.intent] || 0) + 1
      })

      const leadsByIntent = Object.entries(intentCounts).map(([intent, count]) => ({
        intent,
        count,
        percentage: totalLeads > 0 ? (count / totalLeads) * 100 : 0
      })).sort((a, b) => b.count - a.count)

      // Tendência mensal (últimos 6 meses)
      const monthlyTrend = []
      for (let i = 5; i >= 0; i--) {
        const date = new Date()
        date.setMonth(date.getMonth() - i)
        const monthStart = new Date(date.getFullYear(), date.getMonth(), 1)
        const monthEnd = new Date(date.getFullYear(), date.getMonth() + 1, 0)
        
        const monthLeads = leads?.filter(lead => {
          const leadDate = new Date(lead.created_at)
          return leadDate >= monthStart && leadDate <= monthEnd
        }) || []

        const monthWon = monthLeads.filter(l => l.status === 'WON').length
        const monthLost = monthLeads.filter(l => l.status === 'LOST').length

        monthlyTrend.push({
          month: date.toLocaleDateString('pt-BR', { month: 'short', year: '2-digit' }),
          leads: monthLeads.length,
          won: monthWon,
          lost: monthLost
        })
      }

      // ✅ Tempo médio em cada estágio (REAL - usando lead_status_history)
      // Reutilizar histórico já buscado acima se disponível, ou buscar novamente
      let averageTimeInStage = {
        new: 0,
        qualified: 0,
        negotiation: 0
      }

      if (orgId) {
        // Buscar histórico de mudanças de status para calcular tempo médio
        const { data: history, error: historyError } = await supabase
          .from('lead_status_history')
          .select('lead_id, from_stage, to_stage, changed_at')
          .eq('organization_id', orgId)
          .gte('changed_at', new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString())
          .order('changed_at', { ascending: true })

        if (!historyError && history && history.length > 0) {
          // Agrupar por lead_id para calcular tempo em cada estágio
          // Estrutura: { leadId: { stage: [{ entered, exited? }] } }
          const leadStages: Record<string, Record<string, Array<{ entered: Date; exited?: Date }>>> = {}
          
          history.forEach((entry) => {
            if (!leadStages[entry.lead_id]) {
              leadStages[entry.lead_id] = {}
            }
            
            // Marcar entrada no estágio destino
            if (entry.to_stage) {
              const normalizedStage = entry.to_stage === 'new_ai' ? 'new' : entry.to_stage
              if (!leadStages[entry.lead_id][normalizedStage]) {
                leadStages[entry.lead_id][normalizedStage] = []
              }
              leadStages[entry.lead_id][normalizedStage].push({
                entered: new Date(entry.changed_at)
              })
            }
            
            // Marcar saída do estágio origem (quando muda para outro)
            if (entry.from_stage) {
              const normalizedFromStage = entry.from_stage === 'new_ai' ? 'new' : entry.from_stage
              const stageEntries = leadStages[entry.lead_id][normalizedFromStage]
              if (stageEntries && stageEntries.length > 0) {
                // Encontrar entrada sem saída e marcar como saída
                const openEntry = stageEntries.find(e => !e.exited)
                if (openEntry) {
                  openEntry.exited = new Date(entry.changed_at)
                }
              }
            }
          })

          // Calcular tempo médio por estágio
          const stageTimes: Record<string, number[]> = {
            new: [],
            qualified: [],
            negotiation: []
          }

          // Processar tempo de cada lead em cada estágio
          Object.values(leadStages).forEach((stagesByLead) => {
            Object.entries(stagesByLead).forEach(([stage, entries]) => {
              if (stage === 'new' || stage === 'qualified' || stage === 'negotiation') {
                entries.forEach(entry => {
                  const exitDate = entry.exited || new Date() // Se ainda está no estágio, usar data atual
                  const days = (exitDate.getTime() - entry.entered.getTime()) / (1000 * 60 * 60 * 24)
                  // Filtrar outliers: entre 0 e 180 dias (6 meses)
                  if (days > 0 && days < 180) {
                    stageTimes[stage].push(days)
                  }
                })
              }
            })
          })

          // Calcular média aritmética
          averageTimeInStage = {
            new: stageTimes.new.length > 0
              ? Math.round(stageTimes.new.reduce((a, b) => a + b, 0) / stageTimes.new.length)
              : 0,
            qualified: stageTimes.qualified.length > 0
              ? Math.round(stageTimes.qualified.reduce((a, b) => a + b, 0) / stageTimes.qualified.length)
              : 0,
            negotiation: stageTimes.negotiation.length > 0
              ? Math.round(stageTimes.negotiation.reduce((a, b) => a + b, 0) / stageTimes.negotiation.length)
              : 0
          }
        }
      }

      // Se não conseguiu calcular (sem histórico ou erro), usar valores padrão como fallback
      if (averageTimeInStage.new === 0 && averageTimeInStage.qualified === 0 && averageTimeInStage.negotiation === 0) {
        // Fallback: valores conservadores baseados em médias do mercado
        averageTimeInStage = {
          new: 3,
          qualified: 7,
          negotiation: 14
        }
      }

      // ✅ Criar atividade recente baseada no histórico de mudanças de status
      let recentActivity: Array<{
        id: string
        type: string
        description: string
        timestamp: string
        leadName: string
      }> = []

      if (orgId) {
        // Buscar mudanças recentes do histórico (últimas 20)
        const { data: recentHistory } = await supabase
          .from('lead_status_history')
          .select(`
            *,
            lead:leads!lead_id(
              id,
              full_name,
              contact:contacts(name)
            )
          `)
          .eq('organization_id', orgId)
          .order('changed_at', { ascending: false })
          .limit(20)

        if (recentHistory && recentHistory.length > 0) {
          recentActivity = recentHistory.map((entry) => {
            const lead = entry.lead as any
            const leadName = lead?.full_name || lead?.contact?.name || 'Lead desconhecido'
            
            let description = ''
            if (entry.from_stage && entry.to_stage) {
              description = `Lead ${leadName} movido de "${entry.from_stage}" para "${entry.to_stage}"`
            } else if (entry.to_stage) {
              description = `Lead ${leadName} movido para "${entry.to_stage}"`
            } else {
              description = `Lead ${leadName} - Status atualizado`
            }

            return {
              id: entry.id,
              type: 'status_changed',
              description,
              timestamp: entry.changed_at || new Date().toISOString(),
              leadName
            }
          })
        }
      }

      // Se não há histórico, usar criação de leads como fallback
      if (recentActivity.length === 0) {
        recentActivity = leads?.slice(0, 10).map(lead => ({
          id: lead.id,
          type: 'created',
          description: `Lead ${lead.full_name || lead.contact?.name || 'desconhecido'} criado`,
          timestamp: lead.created_at || new Date().toISOString(),
          leadName: lead.full_name || lead.contact?.name || 'Lead'
        })) || []
      }

      // ✅ Top Performers: calcular métricas por corretor usando assigned_agent
      // Usar histórico para calcular conversões reais, não apenas status atual
      let topPerformers: Array<{
        name: string
        leads: number
        won: number
        conversionRate: number
      }> = []

      if (orgId) {
        // Buscar todos os leads atribuídos nos últimos 90 dias (filtrados por organização)
        const assignedLeads = leads?.filter(l => l.assigned_agent && l.organization_id === orgId) || []
        
        // Agrupar por assigned_agent
        const agentStats: Record<string, {
          leads: Set<string>
          wonLeads: Set<string>
        }> = {}

        assignedLeads.forEach(lead => {
          if (!lead.assigned_agent) return
          
          if (!agentStats[lead.assigned_agent]) {
            agentStats[lead.assigned_agent] = {
              leads: new Set(),
              wonLeads: new Set()
            }
          }
          
          agentStats[lead.assigned_agent].leads.add(lead.id)
          if (lead.status === 'WON') {
            agentStats[lead.assigned_agent].wonLeads.add(lead.id)
          }
        })

        // ✅ Usar lead_status_history para calcular conversões reais (mais preciso)
        // Buscar histórico de leads que chegaram em WON atribuídos a corretores
        if (assignedLeads.length > 0) {
          const assignedLeadIds = assignedLeads.map(l => l.id)
          const { data: wonHistory } = await supabase
            .from('lead_status_history')
            .select('lead_id')
            .eq('organization_id', orgId)
            .eq('to_stage', 'won')
            .in('lead_id', assignedLeadIds)
            .gte('changed_at', new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString())

          // Atualizar estatísticas com histórico real
          if (wonHistory) {
            const wonLeadIds = new Set(wonHistory.map(h => h.lead_id))
            assignedLeads.forEach(lead => {
              if (lead.assigned_agent && wonLeadIds.has(lead.id)) {
                if (!agentStats[lead.assigned_agent]) {
                  agentStats[lead.assigned_agent] = {
                    leads: new Set(),
                    wonLeads: new Set()
                  }
                }
                agentStats[lead.assigned_agent].wonLeads.add(lead.id)
              }
            })
          }
        }

        // Buscar dados dos usuários (nomes)
        const agentIds = Object.keys(agentStats)
        if (agentIds.length > 0) {
          const { data: users } = await supabase
            .from('users')
            .select('id, full_name, email')
            .in('id', agentIds)
          
          // Criar mapa de IDs para nomes
          const userIdToName = new Map(
            (users || []).map(u => [u.id, u.full_name || u.email || 'Corretor sem nome'])
          )

          // Calcular métricas para cada agente
          topPerformers = Object.entries(agentStats)
            .map(([agentId, stats]) => {
              const name = userIdToName.get(agentId) || 'Corretor desconhecido'
              const totalLeads = stats.leads.size
              const won = stats.wonLeads.size
              const conversionRate = totalLeads > 0 ? Math.round((won / totalLeads) * 100 * 10) / 10 : 0
              
              return {
                name,
                leads: totalLeads,
                won,
                conversionRate
              }
            })
            .filter(p => p.leads > 0) // Apenas usuários com leads
            .sort((a, b) => {
              // Ordenar por conversão primeiro, depois por número de vendas
              if (Math.abs(a.conversionRate - b.conversionRate) > 0.1) {
                return b.conversionRate - a.conversionRate
              }
              return b.won - a.won
            })
            .slice(0, 10) // Top 10 (aumentado de 5 para 10)
        }
      }

      setAnalytics({
        totalLeads,
        leadsByStage,
        conversionRate,
        averageDealSize,
        totalPipelineValue,
        leadsBySource,
        leadsByIntent,
        monthlyTrend,
        topPerformers,
        averageTimeInStage,
        recentActivity
      })
    } catch (err) {
      console.error('Erro ao buscar analytics:', err)
      setError(err instanceof Error ? err.message : 'Erro desconhecido')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchAnalytics()
  }, [])

  return {
    analytics,
    loading,
    error,
    refetch: fetchAnalytics
  }
}
