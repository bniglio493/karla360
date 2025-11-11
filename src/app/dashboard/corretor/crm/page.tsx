'use client'

import React, { useState, useEffect, useMemo, useRef } from 'react'
import './crm-stable.css'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { 
  Plus, 
  Search, 
  Filter, 
  Users,
  DollarSign,
  Clock,
  TrendingUp,
  Loader2,
  Download,
  AlertTriangle
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useLeads } from '@/hooks/use-leads'
import { LeadCard } from '@/components/crm/lead-card'
import { DropZone } from '@/components/crm/drop-zone'
import { LeadModal } from '@/components/crm/lead-modal'
import { NewLeadModal } from '@/components/crm/new-lead-modal'
import { NotificationsPanel } from '@/components/crm/notifications-panel'
import { RemindersPanel } from '@/components/crm/reminders-panel'
import { AnalyticsDashboard } from '@/components/crm/analytics-dashboard'
import { ExportPanel } from '@/components/crm/export-panel'
import { DuplicatesPanel } from '@/components/crm/duplicates-panel'
import { AdvancedFiltersPanel, AdvancedFilters } from '@/components/crm/advanced-filters-panel'
import { ScheduleMeetingModal, TaskScheduleData } from '@/components/crm/schedule-meeting-modal'
import { LeadWithDetails } from '@/hooks/use-leads'
import { useToast } from '@/components/ui/toast-notification'
import { ToastContainer } from '@/components/ui/toast-container'

// Estados dos estágios do pipeline
const pipelineStagesConfig = [
  { id: 'new_ai', name: 'Novos Leads IA', color: 'bg-purple-500' },
  { id: 'new', name: 'Novos Leads Manual', color: 'bg-blue-500' },
  { id: 'qualified', name: 'Qualificados', color: 'bg-green-500' },
  { id: 'meeting', name: 'Agendados', color: 'bg-orange-500' },
  { id: 'negotiation', name: 'Negociação', color: 'bg-yellow-500' },
  { id: 'won', name: 'Fechados', color: 'bg-emerald-500' },
  { id: 'lost', name: 'Perdidos', color: 'bg-red-500' }
]

export default function CRMPage() {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedStage, setSelectedStage] = useState('all')
  const [selectedLead, setSelectedLead] = useState<LeadWithDetails | null>(null)
  const [isLeadModalOpen, setIsLeadModalOpen] = useState(false)
  const [isNewLeadModalOpen, setIsNewLeadModalOpen] = useState(false)
  const [isAnalyticsOpen, setIsAnalyticsOpen] = useState(false)
  const [isExportOpen, setIsExportOpen] = useState(false)
  const [isDuplicatesOpen, setIsDuplicatesOpen] = useState(false)
  const [isAdvancedFiltersOpen, setIsAdvancedFiltersOpen] = useState(false)
  const [advancedFilters, setAdvancedFilters] = useState<AdvancedFilters | null>(null)
  const [viewMode, setViewMode] = useState<'pipeline' | 'analytics'>('pipeline')
  const [openMenuId, setOpenMenuId] = useState<string | null>(null)
  const [showOnlyScheduled, setShowOnlyScheduled] = useState(false) // ✨ NOVO: Filtro de agendados
  const [isScheduleMeetingModalOpen, setIsScheduleMeetingModalOpen] = useState(false)
  const [scheduleMeetingLeadId, setScheduleMeetingLeadId] = useState<string>('')
  const [scheduleMeetingLeadName, setScheduleMeetingLeadName] = useState<string>('')

  // Fechar menu quando modal for aberto
  useEffect(() => {
    if (isLeadModalOpen || isNewLeadModalOpen || isAnalyticsOpen || isExportOpen || isDuplicatesOpen || isAdvancedFiltersOpen) {
      setOpenMenuId(null)
    }
  }, [isLeadModalOpen, isNewLeadModalOpen, isAnalyticsOpen, isExportOpen, isDuplicatesOpen, isAdvancedFiltersOpen])

  // Hook para toasts
  const { toasts, showSuccess, showError, removeToast } = useToast()

  // Hooks para gerenciar dados
  // ✅ CRÍTICO: Armazenar o objeto completo retornado pelo hook
  const leadsHookResult = useLeads()
  
  // ✅ Destruturar APENAS quando necessário, para garantir que detectamos mudanças no objeto
  const { 
    pipelineStages, 
    loading, 
    error,
    updateLeadStatus,
    updateLeadScore,
    createLead,
    updateLead,
    deleteLead,
    assignLead,
    refetch: refetchLeads,
    version // ✅ Usar versão para forçar re-render
  } = leadsHookResult

  // ✅ CRÍTICO: Ref para rastrear a versão anterior e detectar mudanças
  const prevHookVersionRef = useRef(leadsHookResult.version)
  
  // ✅ DEBUG CRÍTICO: Log e detectar mudanças no hook
  // IMPORTANTE: Usar o objeto completo como dependência para garantir que detecta mudanças
  useEffect(() => {
    const totalLeads = pipelineStages.reduce((sum, s) => sum + s.count, 0)
    const hookResultTotalLeads = leadsHookResult.pipelineStages.reduce((sum, s) => sum + s.count, 0)
    const hookVersion = leadsHookResult.version
    
    const hookVersionChanged = hookVersion !== prevHookVersionRef.current
    
    console.log('📥 [CRMPage] useEffect EXECUTADO! Valores do hook:', {
      version,
      hookResultVersion: hookVersion,
      prevHookVersion: prevHookVersionRef.current,
      totalStages: pipelineStages.length,
      totalLeads,
      hookResultTotalLeads,
      hookVersionChanged,
      timestamp: new Date().toISOString(),
      stackTrace: new Error().stack?.split('\n').slice(0, 5).join('\n')
    })
    
    // ✅ CRÍTICO: Se detectar mudança na versão do hook, forçar re-render
    if (hookVersionChanged) {
      console.log('⚠️ [CRMPage] DETECTOU MUDANÇA NA VERSÃO DO HOOK! Forçando re-render...', {
        hookVersionChanged,
        oldHookVersion: prevHookVersionRef.current,
        newHookVersion: hookVersion,
        totalLeads,
        hookResultTotalLeads
      })
      
      // Atualizar ref
      prevHookVersionRef.current = hookVersion
      
      // Forçar re-render
      setForceRenderKey(prev => {
        const newKey = prev + 1
        console.log('🔄 [setForceRenderKey] Incrementando:', { prev, newKey })
        return newKey
      })
    }
  }, [leadsHookResult]) // ✅ Usar o objeto completo como dependência - React detectará mudanças na referência

  // Função para aplicar filtros avançados
  const applyAdvancedFilters = (lead: LeadWithDetails, filters: AdvancedFilters): boolean => {
    // Filtro de data range
    if (filters.dateRange.start || filters.dateRange.end) {
      const leadDate = new Date(lead.created_at)
      if (filters.dateRange.start) {
        const startDate = new Date(filters.dateRange.start)
        if (leadDate < startDate) return false
      }
      if (filters.dateRange.end) {
        const endDate = new Date(filters.dateRange.end)
        endDate.setHours(23, 59, 59, 999) // Incluir todo o dia final
        if (leadDate > endDate) return false
      }
    }

    // Filtro de estágios
    if (filters.stages.length > 0) {
      const leadStage = lead.pipeline_stage || lead.status?.toLowerCase()
      if (!filters.stages.includes(leadStage || '')) return false
    }

    // Filtro de fontes
    if (filters.sources.length > 0) {
      const leadSource = lead.source || lead.lead_source
      if (!filters.sources.includes(leadSource || '')) return false
    }

    // Filtro de intenções
    if (filters.intents.length > 0) {
      if (!filters.intents.includes(lead.intent || '')) return false
    }

    // Filtro de score
    const leadScore = lead.lead_score || lead.score || 0
    if (filters.minScore !== null && leadScore < filters.minScore) return false
    if (filters.maxScore !== null && leadScore > filters.maxScore) return false

    // Filtro de propriedade
    if (filters.hasProperty !== null) {
      const hasProp = !!lead.property
      if (filters.hasProperty !== hasProp) return false
    }

    // Filtro de contato
    if (filters.hasContact !== null) {
      const hasCont = !!lead.contact
      if (filters.hasContact !== hasCont) return false
    }

    // Filtro de agente atribuído
    if (filters.assignedAgent !== null) {
      if (lead.assigned_agent !== filters.assignedAgent) return false
    }

    return true
  }

  // Filtrar leads por busca, agendados e filtros avançados
  // ✅ Log para debug: verificar se pipelineStages está mudando
  useEffect(() => {
    const totalLeads = pipelineStages.reduce((sum, stage) => sum + stage.count, 0)
    const totalLeadsInArray = pipelineStages.flatMap(s => s.leads).length
    const leadsByStageDetails = pipelineStages.map(s => ({ 
      id: s.id, 
      name: s.name,
      count: s.count, 
      leadsLength: s.leads.length,
      leadIds: s.leads.map(l => l.id).slice(0, 3) // Primeiros 3 IDs para debug
    }))
    
    console.log('🔄 [CRMPage] pipelineStages atualizado! useEffect EXECUTADO!', {
      totalStages: pipelineStages.length,
      totalLeads,
      totalLeadsInArray,
      leadsByStage: leadsByStageDetails,
      timestamp: new Date().toISOString(),
      stackTrace: new Error().stack?.split('\n').slice(0, 5).join('\n')
    })
  }, [pipelineStages])

  // ✅ CRÍTICO: Estado local para forçar re-render quando version mudar
  const [forceRenderKey, setForceRenderKey] = useState(0)

  // ✅ Usar useMemo para garantir que filteredStages seja recalculado quando pipelineStages, version ou forceRenderKey mudar
  const filteredStages = useMemo(() => {
    const totalLeads = pipelineStages.flatMap(s => s.leads).length
    const totalCount = pipelineStages.reduce((sum, s) => sum + s.count, 0)
    
    console.log('🔄 [CRMPage] Recalculando filteredStages...', {
      pipelineStagesLength: pipelineStages.length,
      totalLeads,
      totalCount,
      version, // ✅ Incluir versão no log
      forceRenderKey, // ✅ Incluir forceRenderKey no log
      timestamp: new Date().toISOString(),
      stackTrace: new Error().stack?.split('\n').slice(0, 3).join('\n')
    })
    
    return pipelineStages.map(stage => ({
      ...stage,
      leads: stage.leads.filter(lead => {
        // ✅ Filtro de busca (incluir full_name e phone_whatsapp do lead)
        const searchMatch = 
          searchQuery === '' || 
          lead.contact?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          lead.contact?.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          lead.contact?.phone?.includes(searchQuery) ||
          lead.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          lead.phone_whatsapp?.includes(searchQuery) ||
          lead.email?.toLowerCase().includes(searchQuery.toLowerCase())
        
        // ✨ NOVO: Filtro de agendados
        const scheduledMatch = !showOnlyScheduled || lead.pipeline_stage === 'meeting'
        
        // ✨ Filtros avançados
        const advancedMatch = !advancedFilters || applyAdvancedFilters(lead, advancedFilters)
        
        return searchMatch && scheduledMatch && advancedMatch
      })
    }))
  }, [pipelineStages, searchQuery, showOnlyScheduled, advancedFilters, version, forceRenderKey]) // ✅ Adicionar version e forceRenderKey como dependências

  // Calcular estatísticas
  const totalLeads = pipelineStages.reduce((sum, stage) => sum + stage.count, 0)
  const totalValue = pipelineStages.reduce((sum, stage) => 
    sum + stage.leads.reduce((stageSum, lead) => stageSum + (lead.property?.price || 0), 0), 0
  )

  const handleUpdateStatus = async (leadId: string, newStatus: string) => {
    try {
      console.log('=== INÍCIO handleUpdateStatus ===')
      console.log('leadId:', leadId)
      console.log('newStatus:', newStatus)
      
      // Mapear status do frontend para o backend
      let mappedStatus = newStatus.toUpperCase()
      
      // Mapear status específicos
      if (newStatus === 'new') mappedStatus = 'NEW'
      else if (newStatus === 'new_ai') mappedStatus = 'NEW'
      else if (newStatus === 'qualified') mappedStatus = 'QUALIFIED'
      else if (newStatus === 'negotiation') mappedStatus = 'NEGOTIATION'
      else if (newStatus === 'won') mappedStatus = 'WON'
      else if (newStatus === 'lost') mappedStatus = 'LOST'
      
      console.log('mappedStatus:', mappedStatus)
      
      // ✅ Passar newStatus em lowercase para o hook (não mappedStatus)
      // O hook precisa saber que é "meeting" para fazer a validação
      await updateLeadStatus(leadId, newStatus.toLowerCase())
      
      // ✅ CRÍTICO: Forçar refetch explícito após update para garantir que a UI atualize
      console.log('🔄 Forçando refetch após update...')
      await refetchLeads()
      console.log('✅ Refetch concluído')
      
      showSuccess('Status atualizado!', 'O lead foi movido com sucesso')
      console.log('=== FIM handleUpdateStatus - SUCESSO ===')
    } catch (error: any) {
      console.error('=== ERRO handleUpdateStatus ===', error)
      
      // ✅ Capturar erro MEETING_REQUIRES_SCHEDULE e abrir modal
      if (error.message === 'MEETING_REQUIRES_SCHEDULE') {
        // Buscar informações do lead
        const lead = pipelineStages
          .flatMap(stage => stage.leads)
          .find(l => l.id === leadId)
        
        if (lead) {
          setScheduleMeetingLeadId(leadId)
          setScheduleMeetingLeadName(lead.full_name || lead.contact?.name || 'Lead')
          setIsScheduleMeetingModalOpen(true)
          showError(
            'Agendamento obrigatório', 
            'Para mover este lead para "Agendados", é necessário criar um agendamento primeiro.'
          )
        } else {
          showError('Erro ao abrir modal de agendamento', 'Lead não encontrado')
        }
      } else {
        showError('Erro ao atualizar status', error.message || 'Tente novamente')
      }
    }
  }

  const handleUpdateScore = async (leadId: string, score: number) => {
    try {
      await updateLeadScore(leadId, score)
      showSuccess('Score atualizado!', `Score alterado para ${score}`)
    } catch (error) {
      console.error('Erro ao atualizar score:', error)
      showError('Erro ao atualizar score', 'Tente novamente')
    }
  }

  const handleCreateLead = async (leadData: any) => {
    try {
      await createLead(leadData)
      // Mostrar toast de sucesso
      showSuccess('Lead criado com sucesso!', `${leadData.full_name} foi adicionado ao pipeline`)
    } catch (error) {
      console.error('Erro ao criar lead:', error)
      // Mostrar toast de erro
      showError('Erro ao criar lead', 'Verifique os dados e tente novamente')
    }
  }

  const handleDeleteLead = async (leadId: string) => {
    if (confirm('Tem certeza que deseja excluir este lead?')) {
      try {
        await deleteLead(leadId)
        showSuccess('Lead excluído!', 'O lead foi removido com sucesso')
      } catch (error) {
        console.error('Erro ao excluir lead:', error)
        showError('Erro ao excluir lead', 'Tente novamente')
      }
    }
  }

  const handleEditLead = (lead: LeadWithDetails) => {
    setOpenMenuId(null) // Fechar qualquer menu aberto
    
    // Aguardar um pouco para garantir que a lista foi atualizada
    setTimeout(() => {
      // Buscar o lead mais recente da lista atualizada
      const allLeads = pipelineStages.flatMap(stage => stage.leads)
      const updatedLead = allLeads.find(l => l.id === lead.id) || lead
      console.log('handleEditLead - lead original:', lead)
      console.log('handleEditLead - lead atualizado encontrado:', updatedLead)
      setSelectedLead(updatedLead)
      setIsLeadModalOpen(true)
    }, 100)
  }

  const handleAssignLead = async (leadId: string, agentId: string | null) => {
    try {
      await assignLead(leadId, agentId)
      const agentName = agentId ? 'corretor' : 'ninguém'
      showSuccess('Lead atribuído!', `Lead atribuído a ${agentName}`)
      setOpenMenuId(null) // Fechar menu
    } catch (error) {
      console.error('Erro ao atribuir lead:', error)
      showError('Erro ao atribuir lead', 'Tente novamente')
    }
  }

  const handleUpdateLead = async (leadData: any) => {
    if (!selectedLead) return

    try {
      await updateLead(selectedLead.id, leadData)
      showSuccess('Lead atualizado!', 'As informações do lead foram atualizadas com sucesso')
      
      // Aguardar um pouco para garantir que a atualização foi processada
      setTimeout(() => {
        setIsLeadModalOpen(false)
        setSelectedLead(null)
      }, 500)
    } catch (error) {
      console.error('Erro ao atualizar lead:', error)
      showError('Erro ao atualizar lead', 'Tente novamente')
    }
  }

  const handleScheduleMeeting = async (taskData: TaskScheduleData) => {
    try {
      const response = await fetch('/api/tasks/create-with-calendar', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...taskData,
          leadId: scheduleMeetingLeadId
        })
      })

      // ✅ CRÍTICO: Verificar se a resposta é JSON antes de fazer parse
      const contentType = response.headers.get('content-type')
      let result: any
      
      if (!contentType || !contentType.includes('application/json')) {
        const text = await response.text()
        console.error('❌ [Schedule Meeting] Resposta não é JSON:', {
          status: response.status,
          statusText: response.statusText,
          contentType,
          bodyPreview: text.substring(0, 500)
        })
        
        // Se o status é OK mas não é JSON, pode ser um erro interno do Next.js
        if (response.ok) {
          throw new Error('Erro interno: servidor retornou resposta inválida. Verifique os logs do servidor.')
        } else {
          throw new Error(`Erro ao criar agendamento: ${response.statusText || 'Resposta inválida do servidor'}`)
        }
      }

      // Tentar fazer parse do JSON
      try {
        result = await response.json()
      } catch (parseError) {
        console.error('❌ [Schedule Meeting] Erro ao fazer parse do JSON:', parseError)
        throw new Error('Erro ao processar resposta do servidor')
      }

      if (!response.ok) {
        throw new Error(result.error || 'Erro ao criar agendamento')
      }
      
      // Recarregar leads para atualizar o pipeline
      await refetchLeads()
      
      // Tentar mover lead para "meeting" novamente
      try {
        await updateLeadStatus(scheduleMeetingLeadId, 'meeting')
        showSuccess('Agendamento criado!', 'O lead foi movido para "Agendados" com sucesso')
      } catch (moveError: any) {
        // Se ainda falhar, pelo menos o agendamento foi criado
        console.warn('Agendamento criado mas não foi possível mover lead:', moveError)
        showSuccess('Agendamento criado!', 'O agendamento foi criado com sucesso')
      }
      
      // Fechar modal
      setIsScheduleMeetingModalOpen(false)
      setScheduleMeetingLeadId('')
      setScheduleMeetingLeadName('')
    } catch (error: any) {
      console.error('Erro ao criar agendamento:', error)
      throw error // Re-throw para o modal tratar
    }
  }

  if (error) {
    return (
      <div className="min-h-screen overflow-x-hidden">
        <div className="w-full px-4 sm:px-6 lg:px-8 py-6">
          <div className="space-y-6">
            <div className="text-center py-12">
              <h2 className="text-lg font-semibold text-red-600 mb-2">Erro ao carregar leads</h2>
              <p className="text-gray-600">{error}</p>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="min-h-screen overflow-x-hidden">
        <div className="w-full px-4 sm:px-6 lg:px-8 py-6">
          <div className="space-y-6">
            <div className="flex items-center justify-center h-64">
              <Loader2 className="h-8 w-8 animate-spin" />
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="crm-container crm-stable crm-no-motion min-h-screen">
      <div className="w-full px-4 sm:px-6 lg:px-8 py-6">
        <div className="space-y-6">
                 {/* Header */}
                 <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-3 md:p-4">
                   <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 md:gap-4">
                     <div className="flex-1 min-w-0">
                       <h1 className="text-xl md:text-2xl font-bold text-gray-900 dark:text-white">
                         CRM Pipeline
                       </h1>
                       <p className="text-sm md:text-base text-gray-600 dark:text-gray-400 mt-1">
                         Gerencie seus leads e acompanhe o funil de vendas
                       </p>
                       <div className="mt-2 hidden md:flex items-center text-sm text-blue-600">
                         <span className="mr-2">💡</span>
                         <span>Arraste os leads entre os estágios para atualizar o status</span>
                       </div>
                     </div>
              <div className="flex flex-wrap gap-2">
                <Button 
                  variant={viewMode === 'pipeline' ? 'default' : 'outline'}
                  onClick={() => setViewMode('pipeline')}
                  size="sm"
                >
                  Pipeline
                </Button>
                <Button 
                  variant={viewMode === 'analytics' ? 'default' : 'outline'}
                  onClick={() => setViewMode('analytics')}
                  size="sm"
                >
                  Analytics
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => setIsDuplicatesOpen(true)}
                  size="sm"
                >
                  <AlertTriangle className="h-4 w-4 mr-2" />
                  Duplicatas
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => setIsExportOpen(true)}
                  size="sm"
                >
                  <Download className="h-4 w-4 mr-2" />
                  Exportar
                </Button>
                <Button 
                  onClick={() => setIsNewLeadModalOpen(true)}
                  size="sm"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Novo Lead
                </Button>
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total de Leads</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{totalLeads}</div>
                <p className="text-xs text-muted-foreground">
                  {loading ? 'Carregando...' : 'Leads ativos'}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Valor Total</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  R$ {totalValue.toLocaleString()}
                </div>
                <p className="text-xs text-muted-foreground">
                  Valor em pipeline
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Taxa de Conversão</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {totalLeads > 0 ? Math.round((pipelineStages.find(s => s.id === 'won')?.count || 0) / totalLeads * 100) : 0}%
                </div>
                <p className="text-xs text-muted-foreground">
                  Leads fechados
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Leads Qualificados</CardTitle>
                <Clock className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {pipelineStages.find(s => s.id === 'qualified')?.count || 0}
                </div>
                <p className="text-xs text-muted-foreground">
                  Prontos para negociação
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Search */}
          <Card>
            <CardContent className="p-4">
              <div className="flex flex-col lg:flex-row lg:items-center gap-4">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    placeholder="Buscar leads..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button
                    variant={isAdvancedFiltersOpen ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setIsAdvancedFiltersOpen(!isAdvancedFiltersOpen)}
                    className="flex-shrink-0"
                  >
                    <Filter className="h-4 w-4 mr-2" />
                    Filtros
                    {advancedFilters && (
                      <Badge variant="secondary" className="ml-2">
                        Ativo
                      </Badge>
                    )}
                  </Button>
                  <Button
                    variant={selectedStage === 'all' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setSelectedStage('all')}
                    className="flex-shrink-0"
                  >
                    Todos
                    <Badge variant="secondary" className="ml-2">
                      {totalLeads}
                    </Badge>
                  </Button>
                  
                  {/* ✨ NOVO: Botão de filtro "Apenas Agendados" */}
                  <Button
                    variant={showOnlyScheduled ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => {
                      setShowOnlyScheduled(!showOnlyScheduled)
                      if (!showOnlyScheduled) {
                        setSelectedStage('all') // Reset de filtro de estágio
                      }
                    }}
                    className="flex-shrink-0"
                  >
                    📅 Apenas Agendados
                    <Badge variant="secondary" className="ml-2">
                      {pipelineStages.find(s => s.id === 'meeting')?.count || 0}
                    </Badge>
                  </Button>
                  
                  {pipelineStagesConfig.map((stage) => (
                    <Button
                      key={stage.id}
                      variant={selectedStage === stage.id ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setSelectedStage(stage.id)}
                      className="flex-shrink-0"
                    >
                      <div className={cn("w-2 h-2 rounded-full mr-2", stage.color)} />
                      <span className="hidden sm:inline">{stage.name}</span>
                      <span className="sm:hidden">{stage.name.split(' ')[0]}</span>
                      <Badge variant="secondary" className="ml-2">
                        {pipelineStages.find(s => s.id === stage.id)?.count || 0}
                      </Badge>
                    </Button>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Notifications and Reminders */}
          <div className="flex justify-end space-x-2 mb-4">
            <Button 
              onClick={async () => {
                console.log('🔍 [DEBUG] Forçando refresh de leads...')
                await refetchLeads()
                console.log('✅ [DEBUG] Refresh concluído. Verifique os logs acima.')
              }}
              variant="outline"
              size="sm"
            >
              🔄 Refresh Leads
            </Button>
            <NotificationsPanel />
            <RemindersPanel />
          </div>

          {/* Main Content */}
          {viewMode === 'pipeline' ? (
            /* Pipeline Kanban */
            <div className="crm-pipeline-container" key={`pipeline-${leadsHookResult.version}-${forceRenderKey}`}>
              <div className="crm-pipeline">
                <div className="flex flex-col md:flex-row space-y-4 md:space-y-0 md:space-x-4 lg:space-x-6 pb-4 min-w-max md:min-w-max">
                  {filteredStages.map((stage) => (
                    <DropZone
                      key={`${stage.id}-${leadsHookResult.version}-${forceRenderKey}`}
                      stage={stage}
                      onUpdateStatus={handleUpdateStatus}
                      onUpdateScore={handleUpdateScore}
                      onDelete={handleDeleteLead}
                      onEdit={handleEditLead}
                      onAssign={handleAssignLead}
                      openMenuId={openMenuId}
                      onMenuToggle={setOpenMenuId}
                    />
                  ))}
                </div>
              </div>
            </div>
          ) : (
            /* Analytics Dashboard */
            <AnalyticsDashboard />
          )}

          {/* Modals */}
          <LeadModal
            lead={selectedLead}
            isOpen={isLeadModalOpen}
            onClose={() => {
              setIsLeadModalOpen(false)
              setSelectedLead(null)
            }}
            onSave={handleUpdateLead}
            onLeadsUpdated={refetchLeads}
          />

          <NewLeadModal
            isOpen={isNewLeadModalOpen}
            onClose={() => setIsNewLeadModalOpen(false)}
            onCreate={handleCreateLead}
          />

                 <ExportPanel
                   leads={pipelineStages.flatMap(stage => stage.leads)}
                   isOpen={isExportOpen}
                   onClose={() => setIsExportOpen(false)}
                 />
                 
                 <DuplicatesPanel
                   leads={pipelineStages.flatMap(stage => stage.leads)}
                   isOpen={isDuplicatesOpen}
                   onClose={() => setIsDuplicatesOpen(false)}
                   onLeadsUpdated={refetchLeads}
                 />
                 
                 <AdvancedFiltersPanel
                   leads={pipelineStages.flatMap(stage => stage.leads)}
                   isOpen={isAdvancedFiltersOpen}
                   onClose={() => setIsAdvancedFiltersOpen(false)}
                   onApply={(filters) => {
                     setAdvancedFilters(filters)
                     setIsAdvancedFiltersOpen(false)
                   }}
                   currentFilters={advancedFilters || undefined}
                 />

                 <ScheduleMeetingModal
                   isOpen={isScheduleMeetingModalOpen}
                   onClose={() => {
                     setIsScheduleMeetingModalOpen(false)
                     setScheduleMeetingLeadId('')
                     setScheduleMeetingLeadName('')
                   }}
                   onSchedule={handleScheduleMeeting}
                   leadId={scheduleMeetingLeadId}
                   leadName={scheduleMeetingLeadName}
                 />
               </div>
             </div>
             
             {/* Toast Container */}
             <ToastContainer toasts={toasts} onRemove={removeToast} />
           </div>
         )
       }

