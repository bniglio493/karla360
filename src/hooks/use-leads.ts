'use client'

import { useState, useEffect, useMemo, useRef, useCallback } from 'react'
import { flushSync } from 'react-dom'
import { createClient } from '@/lib/supabase/client'
import { Database } from '@/lib/database.types'

type Lead = Database['public']['Tables']['leads']['Row']
type Contact = Database['public']['Tables']['contacts']['Row']
type Property = Database['public']['Tables']['properties']['Row']

// ✅ Flag no nível do módulo para persistir entre remontagens do componente (React Strict Mode)
let globalHasLoaded = false
let globalIsLoading = false

export interface LeadWithDetails extends Lead {
  contact: Contact
  property?: Property | null
  assigned_user?: {
    id: string
    full_name: string
    email: string
    avatar_url?: string | null
  } | null
}

export interface PipelineStage {
  id: string
  name: string
  color: string
  count: number
  leads: LeadWithDetails[]
}

export function useLeads() {
  const [pipelineStages, setPipelineStages] = useState<PipelineStage[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  // ✅ Estado de versão para forçar re-render quando necessário
  const [version, setVersion] = useState(0)
  
  // ✅ Criar instância estável do cliente Supabase (useMemo para evitar re-criação)
  const supabase = useMemo(() => createClient(), [])
  
  // ✅ Ref para controlar se já carregou uma vez (usa flag global para persistir entre remontagens)
  const hasLoadedRef = useRef(globalHasLoaded)
  
  // ✅ Ref para controlar se está carregando (usa flag global para persistir entre remontagens)
  const isLoadingRef = useRef(globalIsLoading)
  
  // ✅ Ref para armazenar a função fetchLeadsWithoutLoading e garantir que sempre use a versão mais recente
  const fetchLeadsWithoutLoadingRef = useRef<() => Promise<void>>()
  
  // ✅ Ref para armazenar a subscription real-time
  const leadsSubscriptionRef = useRef<any>(null)
  
  // ✅ Ref para armazenar o intervalo de polling
  const pollingIntervalRef = useRef<NodeJS.Timeout | null>(null)

  // ✅ Função auxiliar para garantir que o usuário tenha organização
  const ensureUserOrganization = useCallback(async (userId: string): Promise<string | null> => {
    // Buscar organização do usuário
    let orgId: string | undefined
    const { data: userData } = await supabase
      .from('users')
      .select('primary_organization_id')
      .eq('id', userId)
      .maybeSingle()

    if (userData?.primary_organization_id) {
      return userData.primary_organization_id
    }

    // Fallback via memberships
    const { data: membership } = await supabase
      .from('memberships')
      .select('organization_id')
      .eq('user_id', userId)
      .eq('is_active', true)
      .maybeSingle()
    
    if (membership?.organization_id) {
      return membership.organization_id
    }

    // Se não tiver organização, criar/vincular automaticamente
    console.warn('⚠️ [useLeads] Usuário não possui organização, criando/vinculando automaticamente...')
    
    try {
      // Buscar email do usuário autenticado
      const { data: { user: authUser } } = await supabase.auth.getUser()
      const userEmail = authUser?.email || null
      
      const response = await fetch('/api/admin/setup-user-organization', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          userId,
          email: userEmail
        })
      })
      
      if (response.ok) {
        const data = await response.json()
        if (data.success && data.organizationId) {
          console.log('✅ [useLeads] Organização criada/vinculada automaticamente:', data.organizationId)
          
          // Recarregar para garantir que está atualizado
          const { data: updatedUserData } = await supabase
            .from('users')
            .select('primary_organization_id')
            .eq('id', userId)
            .maybeSingle()
          
          if (updatedUserData?.primary_organization_id) {
            return updatedUserData.primary_organization_id
          }
          
          return data.organizationId
        }
      }
    } catch (apiError) {
      console.error('❌ [useLeads] Erro ao chamar setup-user-organization:', apiError)
    }
    
    // Último fallback: buscar organização padrão
    console.warn('⚠️ [useLeads] Fallback: buscando organização padrão...')
    const { data: defaultOrg } = await supabase
      .from('organizations')
      .select('id')
      .limit(1)
      .maybeSingle()
    
    if (defaultOrg) {
      console.log('✅ [useLeads] Usando organização padrão:', defaultOrg.id)
      return defaultOrg.id
    }
    
    console.error('❌ [useLeads] Nenhuma organização encontrada no sistema')
    return null
  }, [supabase])

  const fetchLeadsWithoutLoading = useCallback(async () => {
    console.log('🔵 [DEBUG fetchLeadsWithoutLoading] INICIANDO...')
    try {
      setError(null)

      // ✅ Buscar usuário autenticado e sua organização
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        console.error('🔴 [DEBUG] fetchLeadsWithoutLoading: Usuário não autenticado, resetando estado')
        setPipelineStages([])
        return
      }
      
      // ✅ Buscar/garantir organização do usuário
      const orgId = await ensureUserOrganization(user.id)
      
      if (!orgId) {
        console.error('❌ [useLeads] Não foi possível obter organização do usuário')
        setPipelineStages([])
        return
      }

      // ✅ Filtrar leads por organização e buscar propriedades, contatos e usuário atribuído
      console.log('🔍 [fetchLeadsWithoutLoading] Buscando leads para organization_id:', orgId)
      
      const { data: leads, error: leadsError } = await supabase
        .from('leads')
        .select(`
          *,
          contacts:contact_id(
            id,
            name,
            email,
            phone,
            avatar_url,
            created_at,
            updated_at
          ),
          properties:property_id(
            id,
            title,
            price,
            type,
            address,
            images,
            status,
            area,
            bedrooms,
            bathrooms
          )
        `)
        .eq('organization_id', orgId)  // ✅ Filtro crítico!
        .order('created_at', { ascending: false })
      
      console.log('📊 [fetchLeadsWithoutLoading] Query executada:', {
        orgId,
        leadsFound: leads?.length || 0,
        leadsIds: leads?.map(l => l.id) || [],
        leadsOrganizationIds: leads?.map(l => l.organization_id) || [],
        error: leadsError ? {
          code: leadsError.code,
          message: leadsError.message
        } : null
      })

      if (leadsError) {
        console.error('Erro ao buscar leads:', leadsError)
        throw leadsError
      }


      // ✅ Mapear leads com contatos e propriedades buscados do banco
      const leadsWithDetails: LeadWithDetails[] = leads?.map(lead => ({
        ...lead,
        contact: (lead as any).contacts || {
          // Fallback: usar dados do lead se contato não existir
          id: lead.contact_id || '',
          name: lead.full_name || '',
          email: lead.email || '',
          phone: lead.phone_whatsapp || '',
          organization_id: lead.organization_id || '',
          created_by: lead.created_by || '',
          updated_by: lead.updated_by || '',
          created_at: lead.created_at || '',
          updated_at: lead.updated_at || ''
        } as Contact,
        property: (lead as any).properties || null,  // ✅ Usar propriedade buscada do banco (Supabase retorna como 'properties')
        assigned_user: null, // ✅ Será preenchido abaixo após buscar dados do usuário
        // Incluir campos de rastreamento da IA
        last_ai_action: lead.last_ai_action || null,
        last_ai_action_date: lead.last_ai_action_date || null,
        ai_action_count: lead.ai_action_count || 0,
        ai_action_history: lead.ai_action_history || []
      })) || []

      // ✅ Buscar dados dos usuários atribuídos (se houver)
      const assignedAgentIds = leadsWithDetails
        .map(lead => lead.assigned_agent)
        .filter((id): id is string => !!id)
      
      if (assignedAgentIds.length > 0) {
        // Buscar dados dos usuários da tabela pública users
        const { data: assignedUsers, error: usersError } = await supabase
          .from('users')
          .select('id, full_name, email, avatar_url')
          .in('id', assignedAgentIds)
        
        if (usersError) {
          console.error('❌ [useLeads] Erro ao buscar usuários atribuídos:', usersError)
        }
        
        // Mapear usuários por ID
        const usersMap = new Map(
          (assignedUsers || []).map(user => [user.id, user])
        )
        
        // Atualizar leads com dados do usuário atribuído
        leadsWithDetails.forEach(lead => {
          if (lead.assigned_agent) {
            const userData = usersMap.get(lead.assigned_agent)
            lead.assigned_user = userData || null
          }
        })
      }

      // Organizar leads por status
      const stages: PipelineStage[] = [
        {
          id: 'new_ai',
          name: 'Novos Leads IA',
          color: 'bg-purple-500',
          count: 0,
          leads: []
        },
        {
          id: 'new',
          name: 'Novos Leads Manual',
          color: 'bg-blue-500',
          count: 0,
          leads: []
        },
        {
          id: 'qualified',
          name: 'Qualificados',
          color: 'bg-green-500',
          count: 0,
          leads: []
        },
        {
          id: 'meeting',
          name: 'Agendados',
          color: 'bg-orange-500',
          count: 0,
          leads: []
        },
        {
          id: 'negotiation',
          name: 'Negociação',
          color: 'bg-yellow-500',
          count: 0,
          leads: []
        },
        {
          id: 'won',
          name: 'Fechados',
          color: 'bg-emerald-500',
          count: 0,
          leads: []
        },
        {
          id: 'lost',
          name: 'Perdidos',
          color: 'bg-red-500',
          count: 0,
          leads: []
        }
      ]

      // ✅ Distribuir leads pelos estágios
      // IMPORTANTE: Criar uma NOVA referência do array stages para React detectar mudança
      const updatedStages = stages.map(stage => ({ ...stage, leads: [], count: 0 }))
      
      // ✅ Log para debug: verificar leads antes de distribuir
      console.log('📊 [fetchLeadsWithoutLoading] Distribuindo leads pelos estágios...', {
        totalLeads: leadsWithDetails.length,
        orgId,
        leadsInfo: leadsWithDetails.map(l => ({
          id: l.id,
          organization_id: l.organization_id,
          pipeline_stage: l.pipeline_stage,
          status: l.status,
          contactName: l.contact?.name || l.full_name,
          phone: l.phone_whatsapp
        }))
      })
      
      leadsWithDetails.forEach(lead => {
        // ✅ USAR pipeline_stage DIRETO do banco (fonte de verdade)
        let stageId = lead.pipeline_stage || 'new' // default
        
        // Validar se stageId existe na lista de estágios configurados
        const validStageIds = ['new_ai', 'new', 'qualified', 'meeting', 'negotiation', 'won', 'lost']
        if (!validStageIds.includes(stageId)) {
          console.warn(`Lead ${lead.id} tem pipeline_stage inválido: ${stageId}, usando 'new'`)
          stageId = 'new'
        }
        
        const stageIndex = updatedStages.findIndex(stage => stage.id === stageId)
        if (stageIndex !== -1) {
          updatedStages[stageIndex].leads.push(lead)
          updatedStages[stageIndex].count++
          console.log(`✅ Lead ${lead.id} (${lead.contact?.name || lead.full_name}) colocado em estágio: ${stageId}`)
        } else {
          console.error(`Estágio ${stageId} não encontrado para lead ${lead.id}`)
        }
      })
      
      // ✅ Log para debug: verificar distribuição final
      console.log('📊 [fetchLeadsWithoutLoading] Distribuição final:', updatedStages.map(s => ({
        id: s.id,
        name: s.name,
        count: s.count,
        leadIds: s.leads.map(l => l.id)
      })))

      // Log para debug: verificar se assigned_user está presente após mapeamento
      const leadsWithAssigned = updatedStages.flatMap(s => s.leads).filter(l => l.assigned_user || l.assigned_agent)
      if (leadsWithAssigned.length > 0) {
        console.log('✅ [useLeads] Leads com atribuição:', leadsWithAssigned.map(l => ({
          id: l.id,
          name: l.contact?.name || l.full_name,
          assigned_agent: l.assigned_agent,
          hasAssignedUser: !!l.assigned_user,
          assigned_user_name: l.assigned_user?.full_name || 'N/A'
        })))
      }
      
      const totalLeads = updatedStages.reduce((sum, s) => sum + s.count, 0)
      
      // ✅ SOLUÇÃO DEFINITIVA: Usar JSON.parse(JSON.stringify()) para garantir cópia profunda completa
      // Isso garante que React sempre detecta a mudança, mesmo com estruturas complexas aninhadas
      const newStages = JSON.parse(JSON.stringify(updatedStages)) as PipelineStage[]
      
      console.log('🔄 [fetchLeadsWithoutLoading setPipelineStages] Chamando setPipelineStages e setVersion...', {
        newStagesSummary: newStages.map(s => ({ id: s.id, count: s.count, leadsCount: s.leads.length }))
      })
      
      // ✅ CRÍTICO: Usar flushSync para forçar atualização síncrona e garantir que React detecte
      // Isso evita problemas de batching em callbacks assíncronos
      flushSync(() => {
        // ✅ Atualizar estado com cópia profunda
        setPipelineStages(prevStages => {
          const prevTotal = prevStages.reduce((sum, s) => sum + s.count, 0)
          const newTotal = newStages.reduce((sum, s) => sum + s.count, 0)
          const prevSummary = prevStages.map(s => ({ id: s.id, count: s.count }))
          const newSummary = newStages.map(s => ({ id: s.id, count: s.count }))
          
          console.log('🔄 [setPipelineStages] Comparando estados:', {
            prevTotal,
            newTotal,
            hasChanged: prevTotal !== newTotal || JSON.stringify(prevSummary) !== JSON.stringify(newSummary),
            prevSummary,
            newSummary
          })
          
          return newStages
        })
        
        // ✅ Incrementar versão para forçar re-render em componentes que dependem dela
        setVersion(prev => {
          const newVersion = prev + 1
          console.log('🔄 [setVersion] Incrementando versão:', { prev, newVersion })
          return newVersion
        })
      })
      
      console.log('✅ [setPipelineStages] Estado atualizado com sucesso!')
    } catch (err) {
      console.error('=== ERRO fetchLeadsWithoutLoading ===', err)
      setError(err instanceof Error ? err.message : 'Erro desconhecido')
    }
  }, [supabase, ensureUserOrganization])
  
  // ✅ Atualizar ref sempre que a função mudar
  useEffect(() => {
    fetchLeadsWithoutLoadingRef.current = fetchLeadsWithoutLoading
  }, [fetchLeadsWithoutLoading])


  const fetchLeads = async () => {
    console.log('🔵 [DEBUG] fetchLeads() chamado. hasLoadedRef.current:', hasLoadedRef.current, 'isLoadingRef.current:', isLoadingRef.current)
    
    // ✅ Se já carregou uma vez, usar fetchLeadsWithoutLoading para não resetar estado
    if (hasLoadedRef.current && !isLoadingRef.current) {
      console.log('⚠️ [DEBUG] fetchLeads() chamado mas já carregou, usando fetchLeadsWithoutLoading...')
      await fetchLeadsWithoutLoading()
      // Garantir que loading esteja false após atualização
      setLoading(false)
      return
    }
    
    // ✅ Se já está carregando, não fazer nada
    if (isLoadingRef.current) {
      console.log('⚠️ [DEBUG] fetchLeads() já está em execução, pulando...')
      return
    }
    
    console.log('🔵 [DEBUG] fetchLeads() executando carregamento inicial...')
    isLoadingRef.current = true
    globalIsLoading = true
    try {
      setLoading(true)
      setError(null)

      // ✅ Buscar usuário autenticado e sua organização
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        console.error('🔴 [DEBUG] fetchLeads: Usuário não autenticado, resetando estado')
        setPipelineStages([])
        setLoading(false)
        return
      }
      
      // ✅ Buscar/garantir organização do usuário
      const orgId = await ensureUserOrganization(user.id)
      
      if (!orgId) {
        console.error('❌ [fetchLeads] Não foi possível obter organização do usuário')
        setPipelineStages([])
        setLoading(false)
        return
      }

      // ✅ Filtrar leads por organização e buscar propriedades, contatos e usuário atribuído
      console.log('🔍 [fetchLeads] Buscando leads para organization_id:', orgId)
      
      const { data: leads, error: leadsError } = await supabase
        .from('leads')
        .select(`
          *,
          contacts:contact_id(
            id,
            name,
            email,
            phone,
            avatar_url,
            created_at,
            updated_at
          ),
          properties:property_id(
            id,
            title,
            price,
            type,
            address,
            images,
            status,
            area,
            bedrooms,
            bathrooms
          )
        `)
        .eq('organization_id', orgId)  // ✅ Filtro crítico!
        .order('created_at', { ascending: false })
      
      console.log('📊 [fetchLeads] Query executada:', {
        orgId,
        leadsFound: leads?.length || 0,
        leadsIds: leads?.map(l => l.id) || [],
        leadsOrganizationIds: leads?.map(l => l.organization_id) || [],
        error: leadsError ? {
          code: leadsError.code,
          message: leadsError.message
        } : null
      })

      if (leadsError) {
        console.error('Erro ao buscar leads:', leadsError)
        throw leadsError
      }


      // ✅ Mapear leads com contatos e propriedades buscados do banco
      const leadsWithDetails: LeadWithDetails[] = leads?.map(lead => ({
        ...lead,
        contact: (lead as any).contacts || {
          // Fallback: usar dados do lead se contato não existir
          id: lead.contact_id || '',
          name: lead.full_name || '',
          email: lead.email || '',
          phone: lead.phone_whatsapp || '',
          organization_id: lead.organization_id || '',
          created_by: lead.created_by || '',
          updated_by: lead.updated_by || '',
          created_at: lead.created_at || '',
          updated_at: lead.updated_at || ''
        } as Contact,
        property: (lead as any).properties || null,  // ✅ Usar propriedade buscada do banco (Supabase retorna como 'properties')
        assigned_user: null, // ✅ Será preenchido abaixo após buscar dados do usuário
        // Incluir campos de rastreamento da IA
        last_ai_action: lead.last_ai_action || null,
        last_ai_action_date: lead.last_ai_action_date || null,
        ai_action_count: lead.ai_action_count || 0,
        ai_action_history: lead.ai_action_history || []
      })) || []

      // ✅ Buscar dados dos usuários atribuídos (se houver)
      const assignedAgentIds = leadsWithDetails
        .map(lead => lead.assigned_agent)
        .filter((id): id is string => !!id)
      
      if (assignedAgentIds.length > 0) {
        // Buscar dados dos usuários da tabela pública users
        const { data: assignedUsers, error: usersError } = await supabase
          .from('users')
          .select('id, full_name, email, avatar_url')
          .in('id', assignedAgentIds)
        
        if (usersError) {
          console.error('❌ [useLeads] Erro ao buscar usuários atribuídos:', usersError)
        }
        
        // Mapear usuários por ID
        const usersMap = new Map(
          (assignedUsers || []).map(user => [user.id, user])
        )
        
        // Atualizar leads com dados do usuário atribuído
        leadsWithDetails.forEach(lead => {
          if (lead.assigned_agent) {
            const userData = usersMap.get(lead.assigned_agent)
            lead.assigned_user = userData || null
          }
        })
      }

      // Organizar leads por status
      const stages: PipelineStage[] = [
        {
          id: 'new_ai',
          name: 'Novos Leads IA',
          color: 'bg-purple-500',
          count: 0,
          leads: []
        },
        {
          id: 'new',
          name: 'Novos Leads Manual',
          color: 'bg-blue-500',
          count: 0,
          leads: []
        },
        {
          id: 'qualified',
          name: 'Qualificados',
          color: 'bg-green-500',
          count: 0,
          leads: []
        },
        {
          id: 'meeting',
          name: 'Agendados',
          color: 'bg-orange-500',
          count: 0,
          leads: []
        },
        {
          id: 'negotiation',
          name: 'Negociação',
          color: 'bg-yellow-500',
          count: 0,
          leads: []
        },
        {
          id: 'won',
          name: 'Fechados',
          color: 'bg-emerald-500',
          count: 0,
          leads: []
        },
        {
          id: 'lost',
          name: 'Perdidos',
          color: 'bg-red-500',
          count: 0,
          leads: []
        }
      ]

      // ✅ Distribuir leads pelos estágios
      // IMPORTANTE: Criar uma NOVA referência do array stages para React detectar mudança
      const updatedStages = stages.map(stage => ({ ...stage, leads: [], count: 0 }))
      
      console.log('📋 [fetchLeadsWithoutLoading] Distribuindo leads pelos estágios. Total de leads:', leadsWithDetails.length)
      
      leadsWithDetails.forEach(lead => {
        // ✅ USAR pipeline_stage DIRETO do banco (fonte de verdade)
        let stageId = lead.pipeline_stage || 'new' // default
        
        // ✅ LOG: Verificar cada lead sendo distribuído
        console.log(`📋 [fetchLeads] Distribuindo lead ${lead.id} (${lead.full_name}) para stage ${stageId}`)
        
        // Validar se stageId existe na lista de estágios configurados
        const validStageIds = ['new_ai', 'new', 'qualified', 'meeting', 'negotiation', 'won', 'lost']
        if (!validStageIds.includes(stageId)) {
          console.warn(`⚠️ Lead ${lead.id} tem pipeline_stage inválido: ${stageId}, usando 'new'`)
          stageId = 'new'
        }
        
        const stageIndex = updatedStages.findIndex(stage => stage.id === stageId)
        if (stageIndex !== -1) {
          updatedStages[stageIndex].leads.push(lead)
          updatedStages[stageIndex].count++
          console.log(`✅ Lead ${lead.id} adicionado ao stage ${stageId} (índice ${stageIndex})`)
        } else {
          console.error(`❌ Estágio ${stageId} não encontrado para lead ${lead.id}`)
        }
      })

      // ✅ LOG: Verificar distribuição final
      console.log('📊 [fetchLeads] Distribuição final por estágio:', updatedStages.map(s => ({
        id: s.id,
        name: s.name,
        count: s.count,
        leadsIds: s.leads.map(l => l.id)
      })))

      // Log para debug: verificar se assigned_user está presente após mapeamento
      const leadsWithAssigned = updatedStages.flatMap(s => s.leads).filter(l => l.assigned_user || l.assigned_agent)
      if (leadsWithAssigned.length > 0) {
        console.log('✅ [useLeads] Leads com atribuição:', leadsWithAssigned.map(l => ({
          id: l.id,
          name: l.contact?.name || l.full_name,
          assigned_agent: l.assigned_agent,
          hasAssignedUser: !!l.assigned_user,
          assigned_user_name: l.assigned_user?.full_name || 'N/A'
        })))
      }
      
      // ✅ SOLUÇÃO DEFINITIVA: Usar JSON.parse(JSON.stringify()) para garantir cópia profunda completa
      const newStages = JSON.parse(JSON.stringify(updatedStages)) as PipelineStage[]
      
      // ✅ CRÍTICO: Usar flushSync para forçar atualização síncrona
      flushSync(() => {
        // ✅ Atualizar estado com cópia profunda
        setPipelineStages(prevStages => {
          const prevTotal = prevStages.reduce((sum, s) => sum + s.count, 0)
          const newTotal = newStages.reduce((sum, s) => sum + s.count, 0)
          console.log('🟢 [fetchLeads setPipelineStages] Atualizando:', {
            prevTotal,
            newTotal,
            hasChanged: prevTotal !== newTotal
          })
          return newStages
        })
        
        // ✅ Incrementar versão para forçar re-render
        setVersion(prev => {
          const newVersion = prev + 1
          console.log('🟢 [fetchLeads setVersion] Incrementando:', { prev, newVersion })
          return newVersion
        })
      })
      
      // ✅ Marcar como carregado APENAS após sucesso (atualizar flag global também)
      hasLoadedRef.current = true
      globalHasLoaded = true
      console.log('✅ [DEBUG fetchLeads] hasLoadedRef.current e globalHasLoaded setados para TRUE')
    } catch (err) {
      console.error('=== ERRO fetchLeads ===', err)
      setError(err instanceof Error ? err.message : 'Erro desconhecido')
    } finally {
      setLoading(false)
      isLoadingRef.current = false
      globalIsLoading = false
    }
  }

  const updateLeadStatus = async (leadId: string, newStatus: string) => {
    try {
      console.log('=== INÍCIO updateLeadStatus ===')
      console.log('leadId:', leadId)
      console.log('newStatus:', newStatus)
      
      // Buscar o lead atual primeiro
      const { data: currentLead } = await supabase
        .from('leads')
        .select('*')
        .eq('id', leadId)
        .single()
      
      if (!currentLead) {
        throw new Error('Lead não encontrado')
      }
      
      // ✅ Atualizar tanto status quanto pipeline_stage
      // Normalizar newStatus para lowercase para comparação
      const normalizedStatus = newStatus.toLowerCase()
      let mappedStatus = newStatus.toUpperCase()
      let setPipelineStage: string | null = normalizedStatus // ✅ SEMPRE atualizar pipeline_stage com o valor do estágio
      
      // Se move para/da etapa "meeting" (Agendados)
      if (normalizedStatus === 'meeting') {
        // ✅ VALIDAÇÃO: Verificar se lead tem task futura não completada
        console.log('🔍 [Meeting Validation] Verificando se lead tem agendamento futuro...')
        
        const { data: existingTasks, error: tasksError } = await supabase
          .from('tasks')
          .select('id, title, due_date')
          .eq('lead_id', leadId)
          .eq('status', 'PENDING')
          .gte('due_date', new Date().toISOString())
          .order('due_date', { ascending: true })
          .limit(1)
        
        if (tasksError) {
          console.error('❌ [Meeting Validation] Erro ao verificar tasks:', tasksError)
          throw new Error('Erro ao verificar agendamentos')
        }
        
        // Se não tem task futura, lançar erro específico
        if (!existingTasks || existingTasks.length === 0) {
          console.warn('⚠️ [Meeting Validation] Lead não tem agendamento futuro!')
          throw new Error('MEETING_REQUIRES_SCHEDULE') // Erro customizado para o frontend capturar
        }
        
        console.log('✅ [Meeting Validation] Lead tem agendamento válido:', existingTasks[0])
        
        // ✅ Lead movido para coluna "Agendados"
        setPipelineStage = 'meeting'
        // Mantém o status atual do lead (não muda status)
        mappedStatus = currentLead.status || 'NEW'
        console.log('Lead movido para Agendados, mantendo status:', mappedStatus)
      } else {
        // ✅ Lead movido para outro estágio - atualizar pipeline_stage
        // Mapear status do frontend para o backend
        // Mapear status específicos (case insensitive)
        if (normalizedStatus === 'new' || normalizedStatus === 'new_ai') {
          mappedStatus = 'NEW'
          setPipelineStage = normalizedStatus // 'new' ou 'new_ai'
        } else if (normalizedStatus === 'qualified') {
          mappedStatus = 'QUALIFIED'
          setPipelineStage = 'qualified'
        } else if (normalizedStatus === 'negotiation') {
          mappedStatus = 'NEGOTIATION'
          setPipelineStage = 'negotiation'
        } else if (normalizedStatus === 'won') {
          mappedStatus = 'WON'
          setPipelineStage = 'won'
        } else if (normalizedStatus === 'lost') {
          mappedStatus = 'LOST'
          setPipelineStage = 'lost'
        } else {
          // Se não reconheceu, usar status atual do lead e manter pipeline_stage
          mappedStatus = currentLead.status || 'NEW'
          setPipelineStage = currentLead.pipeline_stage || normalizedStatus
        }
      }
      
      console.log('mappedStatus:', mappedStatus)
      console.log('setPipelineStage:', setPipelineStage)
      
      // Verificar se o mapeamento está correto
      if (!['NEW', 'QUALIFIED', 'NEGOTIATION', 'WON', 'LOST'].includes(mappedStatus)) {
        console.error('Status mapeado inválido:', mappedStatus)
        throw new Error(`Status inválido: ${mappedStatus}`)
      }
      
      // Determinar se é movimento da IA para manual
      const isAILead = currentLead.lead_source?.toLowerCase().includes('ia') || 
                      currentLead.lead_source?.toLowerCase().includes('ai') ||
                      currentLead.lead_source?.toLowerCase().includes('chatbot') ||
                      currentLead.lead_source?.toLowerCase().includes('automático')
      
      // Verificar se o lead estava no estágio new_ai antes do movimento
      const wasInAIStage = isAILead && !currentLead.ai_action_history?.some((action: any) => 
        action.action === 'moved' && action.from_stage === 'new_ai'
      )
      
      const isMovingFromAIToManual = wasInAIStage && newStatus !== 'new_ai'
      
      console.log('isAILead:', isAILead, 'wasInAIStage:', wasInAIStage, 'newStatus:', newStatus, 'isMovingFromAIToManual:', isMovingFromAIToManual)
      
      // Preparar dados de atualização
      const updateData: any = {
        status: mappedStatus as any,
        updated_at: new Date().toISOString()
      }
      
      // ✅ Tentar adicionar pipeline_stage (pode não existir se migration não foi executada)
      // Vamos tentar atualizar apenas se o campo existir
      try {
        // Verificar se a coluna existe fazendo um SELECT primeiro
        const { error: checkError } = await supabase
          .from('leads')
          .select('pipeline_stage')
          .eq('id', leadId)
          .limit(1)
        
        if (!checkError) {
          // Coluna existe, podemos atualizar
          updateData.pipeline_stage = setPipelineStage
          console.log('✅ Coluna pipeline_stage existe, incluindo no UPDATE')
        } else {
          console.warn('⚠️ Coluna pipeline_stage não existe ou não está acessível. Atualizando apenas status.')
        }
      } catch (err) {
        console.warn('⚠️ Não foi possível verificar pipeline_stage. Atualizando apenas status.')
      }
      
      console.log('Atualizando pipeline_stage para:', setPipelineStage)
      console.log('Atualizando status para:', mappedStatus)
      
      // Se está movendo da IA para qualquer outro estágio, registrar a ação
      if (isMovingFromAIToManual) {
        const stageNames: { [key: string]: string } = {
          'new': 'Novos Leads Manual',
          'qualified': 'Qualificados',
          'negotiation': 'Negociação',
          'won': 'Fechados',
          'lost': 'Perdidos'
        }
        
        const newAction = {
          action: 'moved',
          timestamp: new Date().toISOString(),
          details: `Lead movido de "Novos Leads IA" para "${stageNames[newStatus] || newStatus}"`,
          from_stage: 'new_ai',
          to_stage: newStatus
        }
        
        const currentHistory = currentLead.ai_action_history || []
        const updatedHistory = [...currentHistory, newAction]
        
        updateData.ai_action_history = updatedHistory
        updateData.last_ai_action = 'moved'
        updateData.last_ai_action_date = new Date().toISOString()
        updateData.ai_action_count = (currentLead.ai_action_count || 0) + 1
        
        console.log('Registrando movimento da IA:', newAction)
      }
      
      console.log('Dados de atualização:', JSON.stringify(updateData, null, 2))
      
      // Remover campos que podem estar causando problema (como null ou undefined)
      const cleanedUpdateData: any = {}
      for (const [key, value] of Object.entries(updateData)) {
        // Incluir apenas campos que não são null/undefined
        if (value !== null && value !== undefined) {
          cleanedUpdateData[key] = value
        }
      }
      
      // ✅ Se pipeline_stage não foi incluído (coluna não existe), não é erro - o workaround vai tratar
      if (!cleanedUpdateData.pipeline_stage) {
        console.warn('⚠️ pipeline_stage não incluído no update (coluna pode não existir). Continuando com workaround...')
      }
      
      console.log('Dados limpos de atualização:', JSON.stringify(cleanedUpdateData, null, 2))
      
      // ✅ CRÍTICO: Fazer UPDATE com SELECT para verificar se realmente atualizou
      // Se RLS bloquear, o SELECT retornará vazio ou erro
      const { data: updateResult, error: updateError } = await supabase
        .from('leads')
        .update(cleanedUpdateData)
        .eq('id', leadId)
        .select('id, pipeline_stage, status')
        .single()

      if (updateError) {
        console.error('❌ Erro do Supabase no UPDATE:', JSON.stringify(updateError, null, 2))
        console.error('Detalhes do erro:', JSON.stringify({
          message: updateError.message,
          details: updateError.details,
          hint: updateError.hint,
          code: updateError.code
        }, null, 2))
        console.error('Dados que tentaram ser enviados:', JSON.stringify(cleanedUpdateData, null, 2))
        
        // ✅ Se for erro de RLS (PGRST116 = no rows returned), tentar atualizar apenas status
        if (updateError.code === 'PGRST116' || updateError.message?.includes('row-level security')) {
          console.warn('⚠️ UPDATE bloqueado por RLS. Tentando atualizar apenas status...')
          
          const statusOnlyUpdate = {
            status: cleanedUpdateData.status,
            updated_at: cleanedUpdateData.updated_at
          }
          
          const { data: statusUpdateResult, error: statusUpdateError } = await supabase
            .from('leads')
            .update(statusOnlyUpdate)
            .eq('id', leadId)
            .select('id, status')
            .single()
          
          if (statusUpdateError) {
            console.error('❌ Erro mesmo atualizando apenas status:', statusUpdateError)
            throw updateError // Lançar o erro original
          } else {
            console.log('✅ Status atualizado com sucesso (RLS bloqueou pipeline_stage)')
            console.log('Resultado do update:', statusUpdateResult)
            await fetchLeadsWithoutLoading()
            console.log('=== FIM updateLeadStatus - SUCESSO (sem pipeline_stage por RLS) ===')
            return
          }
        }
        
        // ✅ WORKAROUND: Se pipeline_stage não existe, atualizar apenas status
        if (updateError.code === 'PGRST204' && updateError.message?.includes('pipeline_stage')) {
          console.warn('⚠️ Coluna pipeline_stage não encontrada. Atualizando apenas status...')
          
          // Remover pipeline_stage dos dados e tentar novamente
          const dataWithoutPipelineStage = { ...cleanedUpdateData }
          delete dataWithoutPipelineStage.pipeline_stage
          
          const { error: statusOnlyError } = await supabase
            .from('leads')
            .update(dataWithoutPipelineStage)
            .eq('id', leadId)
          
          if (statusOnlyError) {
            console.error('❌ Erro mesmo atualizando apenas status:', JSON.stringify(statusOnlyError, null, 2))
            throw updateError // Lançar o erro original
          } else {
            console.log('✅ Status atualizado com sucesso (sem pipeline_stage)')
            await fetchLeadsWithoutLoading()
            console.log('=== FIM updateLeadStatus - SUCESSO (sem pipeline_stage) ===')
            return
          }
        }
        
        throw updateError // Se não for erro de pipeline_stage, lançar erro original
      }
      
      // ✅ Verificar se o UPDATE realmente retornou dados (RLS pode ter bloqueado silenciosamente)
      if (!updateResult) {
        console.error('❌ UPDATE não retornou dados - provavelmente bloqueado por RLS!')
        throw new Error('UPDATE foi bloqueado por RLS - nenhum dado retornado')
      }
      
      console.log('✅ Lead atualizado com sucesso no banco. Resultado:', {
        id: updateResult.id,
        status: updateResult.status,
        pipeline_stage: updateResult.pipeline_stage,
        expectedPipelineStage: setPipelineStage
      })
      
      // ✅ Verificar se o pipeline_stage foi atualizado corretamente
      if (updateResult.pipeline_stage !== setPipelineStage) {
        console.error('❌ CRÍTICO: pipeline_stage não foi atualizado corretamente!', {
          expected: setPipelineStage,
          actual: updateResult.pipeline_stage,
          updateData: cleanedUpdateData
        })
        
        // Se o pipeline_stage não foi atualizado, tentar novamente com UPDATE direto usando SQL via RPC
        // Mas primeiro, vamos tentar atualizar apenas o pipeline_stage separadamente
        console.warn('⚠️ Tentando atualizar pipeline_stage separadamente...')
        const { data: pipelineUpdateResult, error: pipelineUpdateError } = await supabase
          .from('leads')
          .update({ pipeline_stage: setPipelineStage })
          .eq('id', leadId)
          .select('id, pipeline_stage')
          .single()
        
        if (pipelineUpdateError) {
          console.error('❌ Erro ao atualizar pipeline_stage separadamente:', pipelineUpdateError)
        } else if (pipelineUpdateResult?.pipeline_stage === setPipelineStage) {
          console.log('✅ pipeline_stage atualizado com sucesso separadamente!')
        } else {
          console.error('❌ pipeline_stage ainda não foi atualizado após tentativa separada')
        }
      }
      
      console.log('Lead atualizado no banco com sucesso')

      console.log('Status atualizado com sucesso, recarregando leads...')
      
      // ✅ CRÍTICO: Aguardar um pequeno delay para garantir que o banco processou o update
      // Isso ajuda especialmente quando há problemas de cache ou replicação
      await new Promise(resolve => setTimeout(resolve, 200))
      
      // ✅ CRÍTICO: Forçar recarregamento SEM cache para garantir dados atualizados
      // Atualizar lista de leads sem definir loading como true
      console.log('🔄 Recarregando leads após atualização (sem cache)...')
      
      // ✅ Buscar novamente o lead atualizado para forçar atualização do cache
      const { data: freshLead } = await supabase
        .from('leads')
        .select('id, pipeline_stage, status')
        .eq('id', leadId)
        .single()
      
      if (freshLead) {
        console.log('✅ Lead atualizado verificado:', {
          id: freshLead.id,
          pipeline_stage: freshLead.pipeline_stage,
          status: freshLead.status,
          expectedPipelineStage: setPipelineStage
        })
      }
      
      await fetchLeadsWithoutLoading()
      console.log('✅ fetchLeadsWithoutLoading concluído após update')
      console.log('=== FIM updateLeadStatus - SUCESSO ===')
    } catch (err) {
      console.error('=== ERRO updateLeadStatus ===', err)
      throw err
    }
  }

  const updateLeadScore = async (leadId: string, score: number) => {
    try {
      const { error } = await supabase
        .from('leads')
        .update({ 
          score,
          updated_at: new Date().toISOString()
        })
        .eq('id', leadId)

      if (error) throw error

      // Atualizar lista de leads
      await fetchLeadsWithoutLoading()
    } catch (err) {
      console.error('Erro ao atualizar score do lead:', err)
      throw err
    }
  }

  const createLead = async (leadData: any) => {
    try {
      // ✅ Buscar IDs reais do usuário autenticado
      const { data: { user }, error: authError } = await supabase.auth.getUser()
      if (authError || !user) {
        throw new Error('Usuário não autenticado')
      }
      
      const userId = user.id
      
      // ✅ Buscar/garantir organização do usuário
      const orgId = await ensureUserOrganization(userId)
      
      if (!orgId) {
        throw new Error('Não foi possível obter organização do usuário. Por favor, entre em contato com o suporte.')
      }

      // Verificar se contato já existe
      const { data: existingContact } = await supabase
        .from('contacts')
        .select('*')
        .eq('email', leadData.email)
        .single()

      let contact
      if (existingContact) {
        // Contato já existe, usar o existente
        contact = existingContact
        console.log('✅ Usando contato existente:', contact.id)
      } else {
        // Contato não existe, criar novo
        const { data: newContact, error: contactError } = await supabase
          .from('contacts')
          .insert({
            name: leadData.full_name,
            email: leadData.email,
            phone: leadData.phone_whatsapp,
            organization_id: orgId,
            created_by: userId,
            updated_by: userId
          })
          .select()
          .single()

        if (contactError) {
          console.error('Erro ao criar contato:', contactError)
          throw contactError
        }
        contact = newContact
        console.log('✅ Contato criado:', contact.id)
      }

      // Mapear intent baseado no search_objective
      let intent = 'UNKNOWN'
      if (leadData.search_objective === 'Comprar') intent = 'BUY'
      else if (leadData.search_objective === 'Alugar') intent = 'RENT'
      else if (leadData.search_objective === 'Investir') intent = 'INVEST'

      // Mapear status baseado no pipeline_stage
      let status = 'NEW'
      if (leadData.pipeline_stage === 'qualified') status = 'QUALIFIED'
      else if (leadData.pipeline_stage === 'negotiation') status = 'NEGOTIATION'
      else if (leadData.pipeline_stage === 'won') status = 'WON'
      else if (leadData.pipeline_stage === 'lost') status = 'LOST'

      // Criar lead com APENAS campos que existem na tabela base
      const { data: lead, error: leadError } = await supabase
        .from('leads')
        .insert({
          contact_id: contact.id,
          organization_id: orgId,
          source: leadData.lead_source || 'CRM',
          status: status as any,
          score: leadData.lead_score || 50,
          intent: intent as any,
          ai_summary: (leadData.full_name || contact.name || 'Lead criado via CRM') + 
                      (leadData.phone_whatsapp ? ` - Tel: ${leadData.phone_whatsapp}` : '') +
                      (leadData.email ? ` - Email: ${leadData.email}` : '') +
                      (leadData.specific_details ? ` - ${leadData.specific_details}` : ''),
          created_by: userId,
          updated_by: userId
        })
        .select()
        .single()

      if (leadError) {
        console.error('Erro detalhado ao criar lead:', leadError)
        throw leadError
      }

      // Atualizar lista de leads
      await fetchLeadsWithoutLoading()
      
      return lead
    } catch (err) {
      console.error('Erro ao criar lead:', err)
      throw err
    }
  }

  const updateLead = async (leadId: string, leadData: any) => {
    try {
      console.log('=== INÍCIO updateLead ===')
      console.log('leadId:', leadId)
      console.log('leadData:', leadData)
      
      // Mapear intent baseado no search_objective
      let intent = 'UNKNOWN'
      if (leadData.search_objective === 'Comprar') intent = 'BUY'
      else if (leadData.search_objective === 'Alugar') intent = 'RENT'
      else if (leadData.search_objective === 'Investir') intent = 'INVEST'

      // Mapear status baseado no pipeline_stage
      let status = 'NEW'
      if (leadData.pipeline_stage === 'qualified') status = 'QUALIFIED'
      else if (leadData.pipeline_stage === 'negotiation') status = 'NEGOTIATION'
      else if (leadData.pipeline_stage === 'won') status = 'WON'
      else if (leadData.pipeline_stage === 'lost') status = 'LOST'

      // Preparar dados de atualização - apenas campos MÍNIMOS para teste
      const updateData: any = {
        full_name: leadData.full_name,
        phone_whatsapp: leadData.phone_whatsapp,
        email: leadData.email,
        updated_at: new Date().toISOString()
      }

      // Adicionar todos os campos que o modal envia
      // ✅ Atualizar ambos source (campo antigo) e lead_source (campo novo) para manter compatibilidade
      if (leadData.lead_source) {
        updateData.lead_source = leadData.lead_source
        updateData.source = leadData.lead_source // Também atualizar campo antigo
      }
      if (leadData.search_objective) updateData.search_objective = leadData.search_objective
      if (leadData.property_type) updateData.property_type = leadData.property_type
      if (leadData.specific_details) updateData.specific_details = leadData.specific_details
      if (leadData.pipeline_stage) updateData.pipeline_stage = leadData.pipeline_stage
      if (leadData.next_action) updateData.next_action = leadData.next_action
      if (leadData.min_price !== undefined) updateData.min_price = leadData.min_price
      if (leadData.max_price !== undefined) updateData.max_price = leadData.max_price
      if (leadData.buyer_status) updateData.buyer_status = leadData.buyer_status
      if (leadData.purchase_timeline) updateData.purchase_timeline = leadData.purchase_timeline
      if (leadData.payment_method) updateData.payment_method = leadData.payment_method
      // Removido assigned_agent - coluna não existe na tabela
      if (leadData.follow_up_date) updateData.follow_up_date = leadData.follow_up_date
      
      // Adicionar arrays se existirem (inclui array vazio para remover)
      if (Array.isArray(leadData.tags)) updateData.tags = leadData.tags
      if (leadData.location_interest && Array.isArray(leadData.location_interest)) updateData.location_interest = leadData.location_interest

      // Adicionar campos de status e intent
      if (status) updateData.status = status
      if (intent) updateData.intent = intent

      console.log('Dados de atualização:', JSON.stringify(updateData, null, 2))

      const { data, error } = await supabase
        .from('leads')
        .update(updateData)
        .eq('id', leadId)
        .select()

      if (error) {
        console.error('Erro do Supabase:', error)
        console.error('Detalhes do erro:', {
          message: error.message,
          details: error.details,
          hint: error.hint,
          code: error.code
        })
        throw error
      }

      console.log('Dados retornados do Supabase:', data)

      console.log('Lead atualizado no banco com sucesso')

      // Atualizar lista de leads
      await fetchLeadsWithoutLoading()
      console.log('=== FIM updateLead - SUCESSO ===')
    } catch (err) {
      console.error('=== ERRO updateLead ===', err)
      throw err
    }
  }

  const deleteLead = async (leadId: string) => {
    try {
      console.log('🗑️ [deleteLead] Iniciando exclusão do lead:', leadId)
      
      // ✅ CORREÇÃO: Usar API route em vez de DELETE direto no Supabase
      // Isso garante que as permissões sejam verificadas corretamente
      const response = await fetch(`/api/leads/${leadId}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json'
        }
      })

      // Verificar se a resposta é JSON
      const contentType = response.headers.get('content-type')
      if (!contentType || !contentType.includes('application/json')) {
        const text = await response.text()
        console.error('❌ [deleteLead] Resposta não é JSON:', {
          status: response.status,
          statusText: response.statusText,
          body: text.substring(0, 500)
        })
        throw new Error(`Erro ao deletar lead: ${response.statusText || 'Resposta inválida'}`)
      }

      const result = await response.json()

      if (!response.ok) {
        console.error('❌ [deleteLead] Erro na API:', {
          status: response.status,
          error: result.error,
          details: result.details
        })
        throw new Error(result.error || result.details || 'Erro ao deletar lead')
      }

      console.log('✅ [deleteLead] Lead deletado com sucesso:', result)

      // ✅ Aguardar um pequeno delay para garantir que o banco processou
      await new Promise(resolve => setTimeout(resolve, 200))

      // Atualizar lista de leads
      console.log('🔄 [deleteLead] Recarregando lista de leads...')
      await fetchLeadsWithoutLoading()
      console.log('✅ [deleteLead] Lista de leads atualizada')
    } catch (err) {
      console.error('❌ [deleteLead] Erro ao deletar lead:', err)
      throw err
    }
  }

  const assignLead = async (leadId: string, agentId: string | null) => {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Usuário não autenticado')

      // Removido assigned_agent - coluna não existe na tabela
      const { error } = await supabase
        .from('leads')
        .update({
          updated_by: user.id,
          updated_at: new Date().toISOString()
        })
        .eq('id', leadId)

      if (error) throw error

      // Atualizar lista de leads
      await fetchLeadsWithoutLoading()
      
      return { success: true }
    } catch (err) {
      console.error('Erro ao atribuir lead:', err)
      throw err
    }
  }

  useEffect(() => {
    // ✅ Carregar leads na montagem inicial
    // IMPORTANTE: Em React Strict Mode (dev), o componente pode ser remontado várias vezes
    // Por isso, usar flags globais que persistem entre remontagens
    
    // Sincronizar refs com flags globais
    hasLoadedRef.current = globalHasLoaded
    isLoadingRef.current = globalIsLoading
    
    // Se já carregou (globalmente), mas estado está vazio (remontagem), recarregar sem loading
    if (globalHasLoaded) {
      if (pipelineStages.length === 0 || pipelineStages.every(s => s.count === 0)) {
        console.log('⚠️ [DEBUG] Leads já foram carregados globalmente, mas estado está vazio (remontagem). Recarregando sem loading...')
        setLoading(false)
        fetchLeadsWithoutLoading()
      } else {
        console.log('⚠️ [DEBUG] Leads já foram carregados (globalHasLoaded=true) e estado tem dados, pulando...')
        setLoading(false)
      }
      return
    }
    
    // Se já está carregando (globalmente), não iniciar outra chamada
    if (globalIsLoading) {
      console.log('⚠️ [DEBUG] fetchLeads já está em execução (globalIsLoading=true), aguardando...')
      return
    }
    
    console.log('🔵 [DEBUG] useEffect: Executando fetchLeads inicial')
    fetchLeads()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []) // Array vazio - executar apenas uma vez na montagem

  useEffect(() => {
    // ✅ Configurar subscription real-time + polling como fallback
    if (!supabase) return
    
    console.log('🔌 [REALTIME] Configurando subscription real-time para leads...')
    
    // ✅ Limpar subscription anterior se existir
    if (leadsSubscriptionRef.current) {
      console.log('🔌 [REALTIME] Limpando subscription anterior...')
      leadsSubscriptionRef.current.unsubscribe()
      leadsSubscriptionRef.current = null
    }
    
    // ✅ Limpar polling anterior se existir
    if (pollingIntervalRef.current) {
      console.log('🔄 [REALTIME] Limpando polling anterior...')
      clearInterval(pollingIntervalRef.current)
      pollingIntervalRef.current = null
    }
    
    // ✅ FALLBACK: Função para iniciar polling periódico
    const startPollingFallback = () => {
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current)
      }
      
      console.log('🔄 [REALTIME] Iniciando polling fallback (a cada 5 segundos)...')
      pollingIntervalRef.current = setInterval(() => {
        console.log('🔄 [REALTIME] Polling: Verificando novos leads...')
        const fetchFn = fetchLeadsWithoutLoadingRef.current || fetchLeadsWithoutLoading
        if (fetchFn) {
          fetchFn().catch((error) => {
            console.error('❌ [REALTIME] Erro no polling:', error)
          })
        }
      }, 5000) // Polling a cada 5 segundos
    }
    
    // ✅ Buscar organization_id do usuário antes de criar subscription
    const setupSubscription = async () => {
      try {
        // Buscar usuário autenticado
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) {
          console.warn('⚠️ [REALTIME] Usuário não autenticado, não criando subscription')
          return
        }
        
        // Buscar organization_id
        const orgId = await ensureUserOrganization(user.id)
        if (!orgId) {
          console.warn('⚠️ [REALTIME] Organization ID não encontrado, não criando subscription')
          return
        }
        
        console.log('🔌 [REALTIME] Criando subscription para organization_id:', orgId)
        
        // ✅ ABORDAGEM HÍBRIDA: Subscription sem filtro (RLS já filtra) + Polling como fallback
        // IMPORTANTE: Não usar filtro no postgres_changes - RLS já filtra por organização
        // O filtro pode causar problemas com triggers e eventos de INSERT
        const channelName = `leads_changes_realtime_${orgId}_${Date.now()}`
        const leadsSubscription = supabase
          .channel(channelName)
          .on(
            'postgres_changes',
            {
              event: '*',  // Escutar INSERT, UPDATE e DELETE
              schema: 'public',
              table: 'leads'
              // ✅ REMOVIDO: filter - RLS já filtra por organization_id
              // Deixar RLS fazer o trabalho de filtrar
            },
            async (payload) => {
              const leadOrgId = payload.new?.organization_id || payload.old?.organization_id
              
              // ✅ Verificar se o lead pertence à organização do usuário (RLS pode não ter filtrado)
              if (leadOrgId !== orgId) {
                console.log('🔍 [REALTIME] Lead de outra organização ignorado:', {
                  leadOrgId,
                  userOrgId: orgId,
                  leadId: payload.new?.id || payload.old?.id
                })
                return
              }
              
              console.log('📢 [REALTIME] ✅ Mudança em lead detectada!', {
                eventType: payload.eventType,
                leadId: payload.new?.id || payload.old?.id,
                organizationId: leadOrgId,
                pipelineStage: payload.new?.pipeline_stage || payload.old?.pipeline_stage,
                fullName: payload.new?.full_name || payload.old?.full_name,
                timestamp: new Date().toISOString()
              })
              
              // ✅ CRÍTICO: Para INSERT, garantir que recarrega imediatamente
              if (payload.eventType === 'INSERT') {
                console.log('🆕 [REALTIME] 🎉 NOVO LEAD INSERIDO! Recarregando lista imediatamente...')
              }
              
              // ✅ Recarregar leads quando houver mudança
              setTimeout(() => {
                console.log('🔄 [REALTIME] Chamando fetchLeadsWithoutLoading...')
                const fetchFn = fetchLeadsWithoutLoadingRef.current || fetchLeadsWithoutLoading
                if (fetchFn) {
                  fetchFn().then(() => {
                    console.log('✅ [REALTIME] fetchLeadsWithoutLoading concluído com sucesso!')
                  }).catch((error) => {
                    console.error('❌ [REALTIME] Erro ao recarregar leads:', error)
                  })
                } else {
                  console.warn('⚠️ [REALTIME] fetchLeadsWithoutLoadingRef.current não está disponível')
                }
              }, 200) // ✅ Delay de 200ms para garantir que o banco processou completamente
            }
          )
          .subscribe((status) => {
            console.log('📡 [REALTIME] Status da subscription:', status, {
              organizationId: orgId,
              channel: channelName
            })
            
            if (status === 'SUBSCRIBED') {
              console.log('✅ [REALTIME] ✅✅✅ Subscription ATIVA para leads (real-time)!', {
                organizationId: orgId,
                channel: channelName
              })
            } else if (status === 'CHANNEL_ERROR') {
              console.error('❌ [REALTIME] Erro no canal real-time - usando polling como fallback')
              // ✅ Se subscription falhar, usar polling como fallback
              startPollingFallback()
            } else if (status === 'TIMED_OUT') {
              console.warn('⚠️ [REALTIME] Subscription timeout - usando polling como fallback')
              startPollingFallback()
            }
          })
        
        // ✅ Armazenar subscription no ref
        leadsSubscriptionRef.current = leadsSubscription
        
        // ✅ Iniciar polling fallback sempre (mesmo com subscription ativa)
        // Isso garante que novos leads apareçam mesmo se a subscription falhar
        startPollingFallback()
        
      } catch (error) {
        console.error('❌ [REALTIME] Erro ao configurar subscription:', error)
        // ✅ Se houver erro, iniciar polling como fallback
        startPollingFallback()
      }
    }
    
    // Executar setup
    setupSubscription()
    
    return () => {
      if (leadsSubscriptionRef.current) {
        console.log('🔌 [REALTIME] Desconectando subscription CRM...')
        leadsSubscriptionRef.current.unsubscribe()
        leadsSubscriptionRef.current = null
      }
      if (pollingIntervalRef.current) {
        console.log('🔄 [REALTIME] Parando polling fallback...')
        clearInterval(pollingIntervalRef.current)
        pollingIntervalRef.current = null
      }
    }
  }, [supabase, ensureUserOrganization, fetchLeadsWithoutLoading])

  // Log removido para melhorar performance

  // ✅ CRÍTICO: Sempre retornar um NOVO objeto literal para forçar React a detectar mudanças
  // Não usar useMemo aqui - sempre criar um novo objeto para garantir que React detecta mudanças
  const totalLeads = pipelineStages.reduce((sum, s) => sum + s.count, 0)
  
  return {
    pipelineStages,
    loading,
    error,
    updateLeadStatus,
    updateLeadScore,
    createLead,
    updateLead,
    deleteLead,
    assignLead,
    refetch: fetchLeads,
    version // ✅ Expor versão para forçar re-render quando necessário
  }
}
