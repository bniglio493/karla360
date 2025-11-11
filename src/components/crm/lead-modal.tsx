'use client'

import { useState, useEffect, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { 
  X, 
  Save,
  Calendar,
  MapPin,
  DollarSign,
  User,
  Phone,
  Mail,
  Tag,
  Clock,
  Target,
  Check,
  Edit,
  Plus,
  Video,
  Users,
  Trash2
} from 'lucide-react'
import toast from 'react-hot-toast'
import { CurrencyInput } from '@/components/ui/currency-input'
import { 
  LeadFormData,
  LEAD_SOURCES,
  SEARCH_OBJECTIVES,
  PROPERTY_TYPES,
  BUYER_STATUSES,
  PURCHASE_TIMELINES,
  PAYMENT_METHODS,
  NEXT_ACTIONS,
  PIPELINE_STAGES
} from '@/types/crm'
import { LeadWithDetails } from '@/hooks/use-leads'
import { createClient } from '@/lib/supabase/client'
import { ScheduleMeetingModal, TaskScheduleData } from '@/components/crm/schedule-meeting-modal'

interface LeadModalProps {
  lead: LeadWithDetails | null
  isOpen: boolean
  onClose: () => void
  onSave: (leadData: LeadFormData) => void
  onLeadsUpdated?: () => void // ✅ Callback opcional para recarregar leads no CRM
}

export function LeadModal({ lead, isOpen, onClose, onSave, onLeadsUpdated }: LeadModalProps) {
  // ✅ Estado inicial VAZIO - será preenchido pelo useEffect quando lead for carregado
  const [formData, setFormData] = useState<LeadFormData>({
    // Campos obrigatórios (A) Mínimo do Formulário Inicial
    full_name: '',
    phone_whatsapp: '',
    email: '',
    lead_source: '', // ✅ Sem valor default
    
    // Campos de interesse
    search_objective: '', // ✅ Sem valor default
    property_type: '', // ✅ Sem valor default
    max_price: 0,
    location_interest: [],
    
    // Campos opcionais
    min_price: 0,
    buyer_status: '', // ✅ Sem valor default
    purchase_timeline: '', // ✅ Sem valor default
    payment_method: '', // ✅ Sem valor default
    specific_details: '',
    
    // Campos de gestão
    assigned_agent: '',
    pipeline_stage: 'new',
    next_action: '', // ✅ Sem valor default
    follow_up_date: '',
    tags: []
  })

  const [locationInput, setLocationInput] = useState('')
  const [tagInput, setTagInput] = useState('')
  const [availableAgents, setAvailableAgents] = useState<Array<{ id: string; full_name: string; email: string }>>([])
  const supabase = createClient()
  
  // ✅ Estado SEPARADO para lead_source do select (força re-render quando muda)
  const [leadSourceValue, setLeadSourceValue] = useState<string>('')
  
  // ✅ Usar ref para manter referência estável do lead e evitar resets durante re-renders
  const leadIdRef = useRef<string | null>(null)
  const lastFormDataRef = useRef<LeadFormData | null>(null)

  // ✅ Estados para agendamentos
  const [scheduledMeetings, setScheduledMeetings] = useState<Array<{
    id: string
    title: string
    type: string
    due_date: string
    duration?: number
    location?: string
    description?: string
    status?: string
  }>>([])
  const [calendarEvents, setCalendarEvents] = useState<Array<{
    id: string
    title: string
    event_type: string
    start_time: string
    end_time: string
    location?: string
    description?: string
    status?: string
  }>>([])
  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false)
  const [editingMeetingId, setEditingMeetingId] = useState<string | null>(null)
  const [loadingMeetings, setLoadingMeetings] = useState(false)

  // Buscar usuários/corretores da organização
  useEffect(() => {
    const fetchAgents = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) return

        // Buscar organização do usuário
        let orgId: string | undefined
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

        if (!orgId) return

        // Buscar usuários da organização via memberships
        const { data: memberships } = await supabase
          .from('memberships')
          .select('user_id')
          .eq('organization_id', orgId)
          .eq('is_active', true)

        if (memberships && memberships.length > 0) {
          const userIds = memberships.map(m => m.user_id).filter(Boolean)
          
          // Buscar dados dos usuários
          const { data: users } = await supabase
            .from('users')
            .select('id, full_name, email')
            .in('id', userIds)

          if (users) {
            const agents = users.map(u => ({
              id: u.id,
              full_name: u.full_name || 'Sem nome',
              email: u.email || ''
            }))
            
            setAvailableAgents(agents)
          }
        }
      } catch (error) {
        console.error('Erro ao buscar corretores:', error)
      }
    }

    if (isOpen) {
      fetchAgents()
    }
  }, [isOpen, supabase])

  useEffect(() => {
    // ✅ IMPORTANTE: Só atualizar formData se o modal estiver aberto
    if (!isOpen) {
      // Resetar quando modal fecha
      leadIdRef.current = null
      lastFormDataRef.current = null
      setLeadSourceValue('') // ✅ Resetar estado do select também
      return
    }
    
    // ✅ Se não há lead, resetar formData apenas se ainda não foi resetado
    if (!lead) {
      if (leadIdRef.current !== null) {
        leadIdRef.current = null
        lastFormDataRef.current = null
        setFormData({
          full_name: '',
          phone_whatsapp: '',
          email: '',
          lead_source: '',
          search_objective: '',
          property_type: '',
          max_price: 0,
          location_interest: [],
          min_price: 0,
          buyer_status: '',
          purchase_timeline: '',
          payment_method: '',
          specific_details: '',
          assigned_agent: '',
          pipeline_stage: 'new',
          next_action: '',
          follow_up_date: '',
          tags: []
        })
      }
      return
    }
    
    // ✅ Calcular valor final de lead_source ANTES de tudo
    const finalLeadSource = lead.lead_source || lead.source || ''
    
    // ✅ Se já inicializamos este lead específico, verificar se precisa atualizar
    if (leadIdRef.current === lead.id) {
      // Se o formData já tem o lead_source correto, não fazer nada
      if (formData.lead_source === finalLeadSource && finalLeadSource) {
        return
      }
      // Se não tem o lead_source correto, atualizar APENAS o lead_source
      if (finalLeadSource && formData.lead_source !== finalLeadSource) {
        setFormData(prev => ({ ...prev, lead_source: finalLeadSource }))
        return
      }
    }
    
    // ✅ Novo lead ou lead diferente - inicializar formData COMPLETO
    leadIdRef.current = lead.id
    
    
    // ✅ Usar apenas dados REAIS do lead, sem valores default
    const newFormData = {
      // Dados básicos (sempre do contact ou lead real)
      full_name: lead.contact?.name || lead.full_name || '',
      phone_whatsapp: lead.contact?.phone || lead.phone_whatsapp || '',
      email: lead.contact?.email || lead.email || '',
      
      // Dados do lead - apenas se existirem realmente
      // ✅ Priorizar lead_source (campo novo), mas aceitar source (campo antigo) também
      lead_source: finalLeadSource, // ✅ GARANTIR que este valor seja setado
      search_objective: lead.intent ? (
        lead.intent === 'BUY' ? 'Comprar' : 
        lead.intent === 'RENT' ? 'Alugar' : 
        lead.intent === 'INVEST' ? 'Investir' : ''
      ) : '',
      property_type: lead.property_type || '',
      max_price: lead.max_price || 0,
      min_price: lead.min_price || 0,
      location_interest: lead.location_interest && Array.isArray(lead.location_interest) 
        ? [...lead.location_interest] 
        : [],
      buyer_status: lead.buyer_status || '',
      purchase_timeline: lead.purchase_timeline || '',
      payment_method: lead.payment_method || '',
      specific_details: lead.ai_summary || lead.specific_details || lead.notes || '',
      assigned_agent: lead.assigned_agent || '',
      pipeline_stage: lead.status?.toLowerCase() || lead.pipeline_stage || 'new',
      next_action: lead.next_action || '',
      follow_up_date: lead.follow_up_date || '',
      tags: (lead.tags && Array.isArray(lead.tags)) ? [...lead.tags] : []
    }
    
    
    lastFormDataRef.current = newFormData
    // ✅ Forçar atualização usando função de callback para garantir estado atual
    setFormData(() => ({ ...newFormData }))
    
    // ✅ GARANTIR que o estado separado do select também seja atualizado
    if (finalLeadSource) {
      setLeadSourceValue(finalLeadSource)
    }
  }, [lead, isOpen])
  
  // ✅ useEffect ADICIONAL para garantir lead_source quando formData estiver vazio
  useEffect(() => {
    if (isOpen && lead) {
      const source = lead.lead_source || lead.source || ''
      if (source) {
        // Atualizar formData se estiver vazio
        if (!formData.lead_source) {
          setFormData(prev => ({ ...prev, lead_source: source }))
        }
        // SEMPRE atualizar o estado separado do select
        if (leadSourceValue !== source) {
          setLeadSourceValue(source)
        }
      }
    }
  }, [isOpen, lead?.id, lead?.lead_source, lead?.source, formData.lead_source, leadSourceValue])

  // ✅ Buscar agendamentos quando lead está em "meeting" e modal está aberto
  useEffect(() => {
    if (!isOpen || !lead?.id) {
      setScheduledMeetings([])
      setCalendarEvents([])
      return
    }

    // Só buscar se estiver no estágio "meeting"
    if (lead.pipeline_stage !== 'meeting' && lead.status?.toLowerCase() !== 'meeting') {
      setScheduledMeetings([])
      setCalendarEvents([])
      return
    }

    const fetchMeetings = async () => {
      setLoadingMeetings(true)
      try {
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) return

        // Buscar tasks relacionadas ao lead
        const { data: tasks, error: tasksError } = await supabase
          .from('tasks')
          .select('id, title, type, due_date, description, status, metadata')
          .eq('lead_id', lead.id)
          .order('due_date', { ascending: true })

        if (tasksError) {
          console.error('Erro ao buscar tasks:', tasksError)
        } else {
          const formattedTasks = (tasks || []).map(task => ({
            id: task.id,
            title: task.title,
            type: task.type,
            due_date: task.due_date,
            duration: task.metadata?.event_duration || null,
            location: task.metadata?.location || null,
            description: task.description,
            status: task.status
          }))
          setScheduledMeetings(formattedTasks)
        }

        // Buscar calendar_events relacionados ao lead
        // ✅ FILTRAR: Mostrar apenas calendar_events que NÃO têm task correspondente
        // Isso evita duplicação, pois quando criamos um agendamento, criamos tanto task quanto calendar_event
        const { data: events, error: eventsError } = await supabase
          .from('calendar_events')
          .select('id, title, event_type, start_time, end_time, location, description, status')
          .eq('lead_id', lead.id)
          .order('start_time', { ascending: true })

        if (eventsError) {
          console.error('Erro ao buscar calendar events:', eventsError)
          setCalendarEvents([])
        } else {
          // ✅ Filtrar eventos que já têm task correspondente (mesmo título e data/hora similar)
          const eventsWithoutTask = (events || []).filter(event => {
            const eventStart = new Date(event.start_time).getTime()
            // Verificar se existe uma task com título similar e data/hora próxima (±5 minutos)
            return !tasks?.some(task => {
              const taskDate = new Date(task.due_date).getTime()
              const timeDiff = Math.abs(eventStart - taskDate)
              const titleSimilar = task.title.toLowerCase().includes(event.title.toLowerCase()) ||
                                   event.title.toLowerCase().includes(task.title.toLowerCase())
              return titleSimilar && timeDiff < 5 * 60 * 1000 // 5 minutos de tolerância
            })
          })
          setCalendarEvents(eventsWithoutTask)
        }
      } catch (error) {
        console.error('Erro ao buscar agendamentos:', error)
      } finally {
        setLoadingMeetings(false)
      }
    }

    fetchMeetings()
  }, [isOpen, lead?.id, lead?.pipeline_stage, lead?.status, supabase])

  // ✅ Carregar dados do agendamento quando for editar
  useEffect(() => {
    if (!editingMeetingId || !isScheduleModalOpen) return

    const fetchTaskData = async () => {
      try {
        const { data: task, error } = await supabase
          .from('tasks')
          .select('id, title, type, due_date, description, status, metadata')
          .eq('id', editingMeetingId)
          .single()

        if (error || !task) {
          console.error('Erro ao buscar task para edição:', error)
          return
        }

        // Preencher formData do modal de agendamento
        // NOTA: O ScheduleMeetingModal não tem suporte para edição ainda
        // Por enquanto, apenas mostra um toast informando
        console.log('📝 [LeadModal] Task encontrada para edição:', task)
        toast.info('Edição de agendamentos será implementada em breve')
        setEditingMeetingId(null)
      } catch (error) {
        console.error('Erro ao buscar task:', error)
      }
    }

    fetchTaskData()
  }, [editingMeetingId, isScheduleModalOpen, supabase])

  const handleSave = async () => {
    // Nome é obrigatório
    if (!formData.full_name?.trim()) {
      toast.error('Campo obrigatório', 'Nome é obrigatório')
      return
    }

    // ✅ CRÍTICO: Se o lead estava em "meeting" e ainda tem agendamentos, garantir que permaneça em "meeting"
    if ((lead?.pipeline_stage === 'meeting' || lead?.status?.toLowerCase() === 'meeting') && 
        (scheduledMeetings.length > 0 || calendarEvents.length > 0)) {
      // Manter o lead em "meeting" se ainda tem agendamentos
      formData.pipeline_stage = 'meeting'
      console.log('✅ [LeadModal] Mantendo lead em "meeting" pois tem agendamentos')
    }

    // Email OU telefone deve ser preenchido (pelo menos um)
    if (!formData.phone_whatsapp?.trim() && !formData.email?.trim()) {
      toast.error('Campo obrigatório', 'Email ou telefone é obrigatório')
      return
    }

    // Validação do email se preenchido
    if (formData.email?.trim()) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      if (!emailRegex.test(formData.email.trim())) {
        toast.error('Email inválido', 'Por favor, verifique o formato do email')
        return
      }
    }

    // Validação do telefone se preenchido
    if (formData.phone_whatsapp?.trim()) {
      const phoneRegex = /^[\d\s\-\+\(\)]+$/
      if (!phoneRegex.test(formData.phone_whatsapp.trim())) {
        toast.error('Telefone inválido', 'Por favor, verifique o formato do telefone')
        return
      }
    }

    onSave(formData)
    onClose()
  }

  const addLocation = () => {
    if (locationInput.trim() && !formData.location_interest.includes(locationInput.trim())) {
      setFormData({
        ...formData,
        location_interest: [...formData.location_interest, locationInput.trim()]
      })
      setLocationInput('')
    }
  }

  const removeLocation = (location: string) => {
    setFormData({
      ...formData,
      location_interest: formData.location_interest.filter(l => l !== location)
    })
  }

  const addTag = () => {
    if (tagInput.trim() && !formData.tags.includes(tagInput.trim())) {
      setFormData({
        ...formData,
        tags: [...formData.tags, tagInput.trim()]
      })
      setTagInput('')
    }
  }

  const removeTag = (tag: string) => {
    setFormData({
      ...formData,
      tags: formData.tags.filter(t => t !== tag)
    })
  }

  // ✅ Calcular lead_source diretamente do lead para usar no select
  const currentLeadSource = lead?.lead_source || lead?.source || ''
  
  // ✅ Usar estado separado OU formData OU lead diretamente (prioridade)
  const displayLeadSource = leadSourceValue || formData.lead_source || currentLeadSource
  
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-2xl max-h-[95vh] overflow-y-auto">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Save className="h-5 w-5" />
                Editar Lead
              </CardTitle>
              <CardDescription>
                Atualize as informações do lead
              </CardDescription>
            </div>
            <Button variant="ghost" size="sm" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>
        
        <CardContent className="space-y-6">
          {/* Seção 1: Informações Básicas */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
              <User className="h-5 w-5" />
              Informações Básicas
            </h3>
            <div className="grid grid-cols-1 gap-4">
              <div>
                <Label htmlFor="full_name" className="flex items-center gap-2">
                  <User className="h-4 w-4" />
                  Nome Completo *
                </Label>
                <Input
                  id="full_name"
                  value={formData.full_name}
                  onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                  placeholder="Nome completo do lead"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="phone_whatsapp" className="flex items-center gap-2">
                    <Phone className="h-4 w-4" />
                    Telefone/WhatsApp {!formData.email?.trim() && <span className="text-red-500">*</span>}
                  </Label>
                  <Input
                    id="phone_whatsapp"
                    value={formData.phone_whatsapp}
                    onChange={(e) => setFormData({ ...formData, phone_whatsapp: e.target.value })}
                    placeholder="+55 11 99999-9999"
                  />
                </div>
                <div>
                  <Label htmlFor="email" className="flex items-center gap-2">
                    <Mail className="h-4 w-4" />
                    E-mail {!formData.phone_whatsapp?.trim() && <span className="text-red-500">*</span>}
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="email@exemplo.com"
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="lead_source" className="flex items-center gap-2">
                  <Target className="h-4 w-4" />
                  Origem do Lead *
                </Label>
                <select
                  id="lead_source"
                  key={`lead_source_select_${lead?.id || 'new'}_${displayLeadSource || 'empty'}`}
                  value={displayLeadSource || ''}
                  onChange={(e) => {
                    const newValue = e.target.value
                    // ✅ Atualizar ambos os estados
                    setLeadSourceValue(newValue)
                    setFormData(prev => ({ ...prev, lead_source: newValue }))
                  }}
                  className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-background"
                >
                  <option value="">-- Selecione --</option>
                  {LEAD_SOURCES.map(source => (
                    <option key={source} value={source}>{source}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Seção 2: Interesse e Qualificação */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
              <Target className="h-5 w-5" />
              Interesse e Qualificação
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="search_objective" className="flex items-center gap-2">
                  <Target className="h-4 w-4" />
                  Objetivo da Busca *
                </Label>
                <select
                  id="search_objective"
                  value={formData.search_objective || ''}
                  onChange={(e) => setFormData({ ...formData, search_objective: e.target.value })}
                  className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-background"
                >
                  <option value="">-- Selecione --</option>
                  {SEARCH_OBJECTIVES.map(objective => (
                    <option key={objective} value={objective}>{objective}</option>
                  ))}
                </select>
              </div>
              <div>
                <Label htmlFor="property_type" className="flex items-center gap-2">
                  <Target className="h-4 w-4" />
                  Tipo de Imóvel *
                </Label>
                <select
                  id="property_type"
                  value={formData.property_type || ''}
                  onChange={(e) => setFormData({ ...formData, property_type: e.target.value })}
                  className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-background"
                >
                  <option value="">-- Selecione --</option>
                  {PROPERTY_TYPES.map(type => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>
              <div>
                <CurrencyInput
                  label="Faixa de Preço (Mín.)"
                  value={formData.min_price || 0}
                  onChange={(value) => setFormData({ ...formData, min_price: value })}
                  placeholder="0"
                />
              </div>
              <div>
                <CurrencyInput
                  label="Faixa de Preço (Máx.) *"
                  value={formData.max_price || 0}
                  onChange={(value) => setFormData({ ...formData, max_price: value })}
                  placeholder="500000"
                />
              </div>
              <div>
                <Label htmlFor="buyer_status" className="flex items-center gap-2">
                  <User className="h-4 w-4" />
                  Status Atual do Comprador
                </Label>
                <select
                  id="buyer_status"
                  value={formData.buyer_status || ''}
                  onChange={(e) => setFormData({ ...formData, buyer_status: e.target.value })}
                  className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-background"
                >
                  <option value="">-- Nenhum --</option>
                  {BUYER_STATUSES.map(status => (
                    <option key={status} value={status}>{status}</option>
                  ))}
                </select>
              </div>
              <div>
                <Label htmlFor="purchase_timeline" className="flex items-center gap-2">
                  <Clock className="h-4 w-4" />
                  Tempo para Compra/Aluguel
                </Label>
                <select
                  id="purchase_timeline"
                  value={formData.purchase_timeline || ''}
                  onChange={(e) => setFormData({ ...formData, purchase_timeline: e.target.value })}
                  className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-background"
                >
                  <option value="">-- Nenhum --</option>
                  {PURCHASE_TIMELINES.map(timeline => (
                    <option key={timeline} value={timeline}>{timeline}</option>
                  ))}
                </select>
              </div>
              <div>
                <Label htmlFor="payment_method" className="flex items-center gap-2">
                  <DollarSign className="h-4 w-4" />
                  Forma de Pagamento
                </Label>
                <select
                  id="payment_method"
                  value={formData.payment_method || ''}
                  onChange={(e) => setFormData({ ...formData, payment_method: e.target.value })}
                  className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-background"
                >
                  <option value="">-- Nenhum --</option>
                  {PAYMENT_METHODS.map(method => (
                    <option key={method} value={method}>{method}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Localização de Interesse */}
            <div>
              <Label className="flex items-center gap-2">
                <MapPin className="h-4 w-4" />
                Localização/Bairro de Interesse *
              </Label>
              <div className="flex gap-2 mt-2">
                <Input
                  value={locationInput}
                  onChange={(e) => setLocationInput(e.target.value)}
                  placeholder="Digite um bairro ou região"
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addLocation())}
                />
                <Button type="button" onClick={addLocation} size="sm">
                  <Target className="h-4 w-4" />
                </Button>
              </div>
              <div className="flex flex-wrap gap-2 mt-2">
                {formData.location_interest.map((location, index) => (
                  <Badge key={index} variant="secondary" className="cursor-pointer" onClick={() => removeLocation(location)}>
                    {location} ×
                  </Badge>
                ))}
              </div>
            </div>

            {/* Detalhes Específicos */}
            <div>
              <Label htmlFor="specific_details">Detalhes Específicos da Busca</Label>
              <textarea
                id="specific_details"
                value={formData.specific_details}
                onChange={(e) => setFormData({ ...formData, specific_details: e.target.value })}
                className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-md bg-background min-h-20"
                placeholder="Descreva necessidades específicas, preferências, características desejadas..."
              />
            </div>
          </div>

          {/* Seção 3: Gestão e Follow-up */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Gestão e Follow-up
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="pipeline_stage" className="flex items-center gap-2">
                  <Target className="h-4 w-4" />
                  Estágio no Pipeline
                </Label>
                <select
                  id="pipeline_stage"
                  value={formData.pipeline_stage}
                  onChange={(e) => setFormData({ ...formData, pipeline_stage: e.target.value })}
                  className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-background"
                >
                  {PIPELINE_STAGES.map(stage => (
                    <option key={stage.id} value={stage.id}>{stage.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <Label htmlFor="next_action" className="flex items-center gap-2">
                  <Target className="h-4 w-4" />
                  Próxima Ação
                </Label>
                <select
                  id="next_action"
                  value={formData.next_action || ''}
                  onChange={(e) => setFormData({ ...formData, next_action: e.target.value })}
                  className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-background"
                >
                  <option value="">-- Nenhum --</option>
                  {NEXT_ACTIONS.map(action => (
                    <option key={action} value={action}>{action}</option>
                  ))}
                </select>
              </div>
              <div>
                <Label htmlFor="assigned_agent" className="flex items-center gap-2">
                  <User className="h-4 w-4" />
                  Corretor Responsável
                </Label>
                <select
                  id="assigned_agent"
                  value={formData.assigned_agent}
                  onChange={(e) => setFormData({ ...formData, assigned_agent: e.target.value })}
                  className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-background"
                >
                  <option value="">Não atribuído</option>
                  {availableAgents.map(agent => (
                    <option key={agent.id} value={agent.id}>
                      {agent.full_name} {agent.email ? `(${agent.email})` : ''}
                    </option>
                  ))}
                </select>
                {lead?.assigned_user && (
                  <div className="mt-2 flex items-center gap-2 text-xs text-gray-600 dark:text-gray-400">
                    <span className="font-medium">Atual:</span>
                    <span>{lead.assigned_user.full_name}</span>
                    {lead.assigned_user.email && (
                      <span className="text-gray-500">({lead.assigned_user.email})</span>
                    )}
                  </div>
                )}
              </div>
              <div>
                <Label htmlFor="follow_up_date" className="flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  Data/Hora do Follow-up
                </Label>
                <div className="relative">
                  <Input
                    id="follow_up_date"
                    type="datetime-local"
                    value={formData.follow_up_date}
                    onChange={(e) => setFormData({ ...formData, follow_up_date: e.target.value })}
                    className="pr-20"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      if (formData.follow_up_date) {
                        const now = new Date()
                        const selectedDate = new Date(formData.follow_up_date)
                        const timeDiff = selectedDate.getTime() - now.getTime()
                        const hoursDiff = Math.floor(timeDiff / (1000 * 60 * 60))
                        const minutesDiff = Math.floor((timeDiff % (1000 * 60 * 60)) / (1000 * 60))
                        
                        if (timeDiff > 0) {
                          toast.success(
                            `Follow-up agendado!`,
                            {
                              description: `${selectedDate.toLocaleString('pt-BR')} • Tempo restante: ${hoursDiff}h ${minutesDiff}min`
                            }
                          )
                        } else {
                          toast.error(
                            `Data no passado!`,
                            {
                              description: `Selecionado: ${selectedDate.toLocaleString('pt-BR')}`
                            }
                          )
                        }
                      } else {
                        toast.error('Selecione uma data e hora primeiro')
                      }
                    }}
                    className="absolute right-1 top-1/2 -translate-y-1/2 h-8 px-2 text-xs"
                  >
                    <Check className="h-3 w-3 mr-1" />
                    OK
                  </Button>
                </div>
                {formData.follow_up_date && (
                  <div className="mt-2 text-xs text-gray-600 dark:text-gray-400">
                    <span className="font-medium">Selecionado:</span> {new Date(formData.follow_up_date).toLocaleString('pt-BR')}
                  </div>
                )}
              </div>
            </div>

            {/* Tags */}
            <div>
              <Label className="flex items-center gap-2">
                <Tag className="h-4 w-4" />
                Tags (IA/Manual)
              </Label>
              <div className="flex gap-2 mt-2">
                <Input
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  placeholder="Digite uma tag (ex: #Investidor, #Urgente)"
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
                />
                <Button type="button" onClick={addTag} size="sm">
                  <Target className="h-4 w-4" />
                </Button>
              </div>
              <div className="flex flex-wrap gap-2 mt-2">
                {formData.tags.map((tag, index) => (
                  <Badge 
                    key={index} 
                    variant="secondary" 
                    className="cursor-pointer hover:bg-red-100 dark:hover:bg-red-900/20 transition-colors flex items-center gap-1" 
                    onClick={(e) => {
                      e.stopPropagation()
                      removeTag(tag)
                    }}
                  >
                    <span>{tag}</span>
                    <X className="h-3 w-3" />
                  </Badge>
                ))}
              </div>
              {formData.tags.length === 0 && (
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                  Nenhuma tag adicionada. Digite uma tag e pressione Enter ou clique no botão + para adicionar.
                </p>
              )}
            </div>
          </div>

          {/* ✅ Seção 4: Agendamentos (apenas quando estágio é "meeting") */}
          {(formData.pipeline_stage === 'meeting' || lead?.pipeline_stage === 'meeting' || lead?.status?.toLowerCase() === 'meeting') && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                  <Calendar className="h-5 w-5" />
                  Agendamentos
                </h3>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setEditingMeetingId(null)
                    setIsScheduleModalOpen(true)
                  }}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Novo Agendamento
                </Button>
              </div>

              {loadingMeetings ? (
                <div className="text-center py-4 text-gray-500">
                  Carregando agendamentos...
                </div>
              ) : scheduledMeetings.length === 0 && calendarEvents.length === 0 ? (
                <div className="text-center py-4 text-gray-500 border rounded-lg">
                  <Calendar className="h-8 w-8 mx-auto mb-2 text-gray-400" />
                  <p>Nenhum agendamento encontrado</p>
                  <p className="text-xs mt-1">Clique em "Novo Agendamento" para criar um</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {/* Tasks agendadas */}
                  {scheduledMeetings.map((meeting) => {
                    const meetingDate = new Date(meeting.due_date)
                    const getTypeIcon = () => {
                      switch (meeting.type) {
                        case 'CALL': return <Phone className="h-4 w-4" />
                        case 'VIDEO_CALL': return <Video className="h-4 w-4" />
                        case 'VISIT': return <MapPin className="h-4 w-4" />
                        case 'MEETING': return <Users className="h-4 w-4" />
                        default: return <Calendar className="h-4 w-4" />
                      }
                    }

                    return (
                      <Card key={`task-${meeting.id}`} className="border-l-4 border-l-blue-500">
                        <CardContent className="p-4">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                {getTypeIcon()}
                                <h4 className="font-medium">{meeting.title}</h4>
                                {meeting.status && (
                                  <Badge variant="outline" className="text-xs">
                                    {meeting.status}
                                  </Badge>
                                )}
                              </div>
                              <div className="space-y-1 text-sm text-gray-600 dark:text-gray-400">
                                <p className="flex items-center gap-2">
                                  <Clock className="h-3 w-3" />
                                  {meetingDate.toLocaleDateString('pt-BR', {
                                    day: '2-digit',
                                    month: '2-digit',
                                    year: 'numeric',
                                    hour: '2-digit',
                                    minute: '2-digit'
                                  })}
                                  {meeting.duration && ` • ${meeting.duration} min`}
                                </p>
                                {meeting.location && (
                                  <p className="flex items-center gap-2">
                                    <MapPin className="h-3 w-3" />
                                    {meeting.location}
                                  </p>
                                )}
                                {meeting.description && (
                                  <p className="text-xs mt-1">{meeting.description}</p>
                                )}
                              </div>
                            </div>
                            <div className="flex items-center gap-1">
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() => {
                                  setEditingMeetingId(meeting.id)
                                  setIsScheduleModalOpen(true)
                                }}
                                title="Editar agendamento"
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={async () => {
                                  if (!confirm(`Tem certeza que deseja excluir o agendamento "${meeting.title}"?`)) {
                                    return
                                  }

                                  try {
                                    const response = await fetch(`/api/tasks/${meeting.id}`, {
                                      method: 'DELETE',
                                      headers: {
                                        'Content-Type': 'application/json'
                                      }
                                    })

                                    if (!response.ok) {
                                      const error = await response.json()
                                      throw new Error(error.error || 'Erro ao excluir agendamento')
                                    }

                                    toast.success('Agendamento excluído com sucesso!')
                                    
                                    // Recarregar agendamentos
                                    const { data: { user } } = await supabase.auth.getUser()
                                    if (user) {
                                      const { data: tasks } = await supabase
                                        .from('tasks')
                                        .select('id, title, type, due_date, description, status, metadata')
                                        .eq('lead_id', lead.id)
                                        .order('due_date', { ascending: true })

                                      if (tasks) {
                                        const formattedTasks = tasks.map(task => ({
                                          id: task.id,
                                          title: task.title,
                                          type: task.type,
                                          due_date: task.due_date,
                                          duration: task.metadata?.event_duration || null,
                                          location: task.metadata?.location || null,
                                          description: task.description,
                                          status: task.status
                                        }))
                                        setScheduledMeetings(formattedTasks)
                                      }

                                      const { data: events } = await supabase
                                        .from('calendar_events')
                                        .select('id, title, event_type, start_time, end_time, location, description, status')
                                        .eq('lead_id', lead.id)
                                        .order('start_time', { ascending: true })

                                      if (events) {
                                        // ✅ Aplicar filtro de duplicação também aqui
                                        const eventsWithoutTask = events.filter(event => {
                                          const eventStart = new Date(event.start_time).getTime()
                                          return !tasks?.some(task => {
                                            const taskDate = new Date(task.due_date).getTime()
                                            const timeDiff = Math.abs(eventStart - taskDate)
                                            const titleSimilar = task.title.toLowerCase().includes(event.title.toLowerCase()) ||
                                                                 event.title.toLowerCase().includes(task.title.toLowerCase())
                                            return titleSimilar && timeDiff < 5 * 60 * 1000
                                          })
                                        })
                                        setCalendarEvents(eventsWithoutTask)
                                        
                                        // ✅ CRÍTICO: Se não há mais agendamentos, mover lead de volta para "qualified"
                                        const remainingTasks = tasks || []
                                        const remainingEvents = eventsWithoutTask || []
                                        
                                        if (remainingTasks.length === 0 && remainingEvents.length === 0) {
                                          // Lead está sem agendamentos - mover de volta para "qualified"
                                          if (lead.pipeline_stage === 'meeting' || lead.status?.toLowerCase() === 'meeting') {
                                            console.log('🔄 [LeadModal] Lead sem agendamentos - movendo de volta para "qualified"')
                                            try {
                                              const { error: updateError } = await supabase
                                                .from('leads')
                                                .update({
                                                  pipeline_stage: 'qualified',
                                                  status: 'QUALIFIED',
                                                  updated_at: new Date().toISOString()
                                                })
                                                .eq('id', lead.id)

                                              if (updateError) {
                                                console.error('❌ [LeadModal] Erro ao mover lead para qualified:', updateError)
                                              } else {
                                                console.log('✅ [LeadModal] Lead movido para "qualified" (sem agendamentos)')
                                                toast.success('Lead movido para "Qualificados"', 'Não há mais agendamentos para este lead')
                                                // Atualizar lead local
                                                if (lead) {
                                                  lead.pipeline_stage = 'qualified'
                                                  lead.status = 'QUALIFIED'
                                                }
                                              }
                                            } catch (updateError: any) {
                                              console.error('❌ [LeadModal] Erro ao mover lead para qualified:', updateError)
                                            }
                                          }
                                        }
                                      } else {
                                        // Se não há eventos, verificar apenas tasks
                                        const remainingTasks = tasks || []
                                        if (remainingTasks.length === 0) {
                                          if (lead.pipeline_stage === 'meeting' || lead.status?.toLowerCase() === 'meeting') {
                                            console.log('🔄 [LeadModal] Lead sem agendamentos - movendo de volta para "qualified"')
                                            try {
                                              const { error: updateError } = await supabase
                                                .from('leads')
                                                .update({
                                                  pipeline_stage: 'qualified',
                                                  status: 'QUALIFIED',
                                                  updated_at: new Date().toISOString()
                                                })
                                                .eq('id', lead.id)

                                              if (updateError) {
                                                console.error('❌ [LeadModal] Erro ao mover lead para qualified:', updateError)
                                              } else {
                                                console.log('✅ [LeadModal] Lead movido para "qualified" (sem agendamentos)')
                                                toast.success('Lead movido para "Qualificados"', 'Não há mais agendamentos para este lead')
                                                if (lead) {
                                                  lead.pipeline_stage = 'qualified'
                                                  lead.status = 'QUALIFIED'
                                                }
                                              }
                                            } catch (updateError: any) {
                                              console.error('❌ [LeadModal] Erro ao mover lead para qualified:', updateError)
                                            }
                                          }
                                        }
                                      }
                                    }

                                    // Notificar CRM para recarregar
                                    if (onLeadsUpdated) {
                                      onLeadsUpdated()
                                    }
                                  } catch (error: any) {
                                    console.error('Erro ao excluir agendamento:', error)
                                    toast.error(error.message || 'Erro ao excluir agendamento')
                                  }
                                }}
                                title="Excluir agendamento"
                                className="text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    )
                  })}

                  {/* Calendar Events */}
                  {calendarEvents.map((event) => {
                    const startDate = new Date(event.start_time)
                    const endDate = new Date(event.end_time)
                    const getEventTypeIcon = () => {
                      switch (event.event_type) {
                        case 'call': return <Phone className="h-4 w-4" />
                        case 'meeting': return <Users className="h-4 w-4" />
                        case 'visit': return <MapPin className="h-4 w-4" />
                        default: return <Calendar className="h-4 w-4" />
                      }
                    }

                    return (
                      <Card key={`event-${event.id}`} className="border-l-4 border-l-green-500">
                        <CardContent className="p-4">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                {getEventTypeIcon()}
                                <h4 className="font-medium">{event.title}</h4>
                                {event.status && (
                                  <Badge variant="outline" className="text-xs">
                                    {event.status}
                                  </Badge>
                                )}
                              </div>
                              <div className="space-y-1 text-sm text-gray-600 dark:text-gray-400">
                                <p className="flex items-center gap-2">
                                  <Clock className="h-3 w-3" />
                                  {startDate.toLocaleDateString('pt-BR', {
                                    day: '2-digit',
                                    month: '2-digit',
                                    year: 'numeric',
                                    hour: '2-digit',
                                    minute: '2-digit'
                                  })} - {endDate.toLocaleTimeString('pt-BR', {
                                    hour: '2-digit',
                                    minute: '2-digit'
                                  })}
                                </p>
                                {event.location && (
                                  <p className="flex items-center gap-2">
                                    <MapPin className="h-3 w-3" />
                                    {event.location}
                                  </p>
                                )}
                                {event.description && (
                                  <p className="text-xs mt-1">{event.description}</p>
                                )}
                              </div>
                            </div>
                            <div className="flex items-center gap-1">
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() => {
                                  // TODO: Implementar edição de calendar event
                                  toast.info('Edição de eventos do calendário em breve')
                                }}
                                title="Editar evento"
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={async () => {
                                  if (!confirm(`Tem certeza que deseja excluir o evento "${event.title}"?`)) {
                                    return
                                  }

                                  try {
                                    const { data: { user } } = await supabase.auth.getUser()
                                    if (!user) {
                                      throw new Error('Usuário não autenticado')
                                    }

                                    // Usar calendarService para deletar
                                    const { error: deleteError } = await supabase
                                      .from('calendar_events')
                                      .delete()
                                      .eq('id', event.id)
                                      .eq('user_id', user.id)

                                    if (deleteError) {
                                      throw new Error(deleteError.message || 'Erro ao excluir evento')
                                    }

                                    toast.success('Evento excluído com sucesso!')
                                    
                                    // Recarregar agendamentos
                                    const { data: tasks } = await supabase
                                      .from('tasks')
                                      .select('id, title, type, due_date, description, status, metadata')
                                      .eq('lead_id', lead.id)
                                      .order('due_date', { ascending: true })

                                    if (tasks) {
                                      const formattedTasks = tasks.map(task => ({
                                        id: task.id,
                                        title: task.title,
                                        type: task.type,
                                        due_date: task.due_date,
                                        duration: task.metadata?.event_duration || null,
                                        location: task.metadata?.location || null,
                                        description: task.description,
                                        status: task.status
                                      }))
                                      setScheduledMeetings(formattedTasks)
                                    }

                                    const { data: events } = await supabase
                                      .from('calendar_events')
                                      .select('id, title, event_type, start_time, end_time, location, description, status')
                                      .eq('lead_id', lead.id)
                                      .order('start_time', { ascending: true })

                                    if (events) {
                                      // Filtrar novamente para remover duplicados
                                      const eventsWithoutTask = events.filter(evt => {
                                        const eventStart = new Date(evt.start_time).getTime()
                                        return !tasks?.some(task => {
                                          const taskDate = new Date(task.due_date).getTime()
                                          const timeDiff = Math.abs(eventStart - taskDate)
                                          const titleSimilar = task.title.toLowerCase().includes(evt.title.toLowerCase()) ||
                                                               evt.title.toLowerCase().includes(task.title.toLowerCase())
                                          return titleSimilar && timeDiff < 5 * 60 * 1000
                                        })
                                      })
                                      setCalendarEvents(eventsWithoutTask)
                                      
                                      // ✅ CRÍTICO: Se não há mais agendamentos, mover lead de volta para "qualified"
                                      const remainingTasks = tasks || []
                                      const remainingEvents = eventsWithoutTask || []
                                      
                                      if (remainingTasks.length === 0 && remainingEvents.length === 0) {
                                        // Lead está sem agendamentos - mover de volta para "qualified"
                                        if (lead.pipeline_stage === 'meeting' || lead.status?.toLowerCase() === 'meeting') {
                                          console.log('🔄 [LeadModal] Lead sem agendamentos - movendo de volta para "qualified"')
                                          try {
                                            const { error: updateError } = await supabase
                                              .from('leads')
                                              .update({
                                                pipeline_stage: 'qualified',
                                                status: 'QUALIFIED',
                                                updated_at: new Date().toISOString()
                                              })
                                              .eq('id', lead.id)

                                            if (updateError) {
                                              console.error('❌ [LeadModal] Erro ao mover lead para qualified:', updateError)
                                            } else {
                                              console.log('✅ [LeadModal] Lead movido para "qualified" (sem agendamentos)')
                                              toast.success('Lead movido para "Qualificados"', 'Não há mais agendamentos para este lead')
                                              if (lead) {
                                                lead.pipeline_stage = 'qualified'
                                                lead.status = 'QUALIFIED'
                                              }
                                            }
                                          } catch (updateError: any) {
                                            console.error('❌ [LeadModal] Erro ao mover lead para qualified:', updateError)
                                          }
                                        }
                                      }
                                    } else {
                                      // Se não há eventos, verificar apenas tasks
                                      const remainingTasks = tasks || []
                                      if (remainingTasks.length === 0) {
                                        if (lead.pipeline_stage === 'meeting' || lead.status?.toLowerCase() === 'meeting') {
                                          console.log('🔄 [LeadModal] Lead sem agendamentos - movendo de volta para "qualified"')
                                          try {
                                            const { error: updateError } = await supabase
                                              .from('leads')
                                              .update({
                                                pipeline_stage: 'qualified',
                                                status: 'QUALIFIED',
                                                updated_at: new Date().toISOString()
                                              })
                                              .eq('id', lead.id)

                                            if (updateError) {
                                              console.error('❌ [LeadModal] Erro ao mover lead para qualified:', updateError)
                                            } else {
                                              console.log('✅ [LeadModal] Lead movido para "qualified" (sem agendamentos)')
                                              toast.success('Lead movido para "Qualificados"', 'Não há mais agendamentos para este lead')
                                              if (lead) {
                                                lead.pipeline_stage = 'qualified'
                                                lead.status = 'QUALIFIED'
                                              }
                                            }
                                          } catch (updateError: any) {
                                            console.error('❌ [LeadModal] Erro ao mover lead para qualified:', updateError)
                                          }
                                        }
                                      }
                                    }

                                    // Notificar CRM para recarregar
                                    if (onLeadsUpdated) {
                                      onLeadsUpdated()
                                    }
                                  } catch (error: any) {
                                    console.error('Erro ao excluir evento:', error)
                                    toast.error(error.message || 'Erro ao excluir evento')
                                  }
                                }}
                                title="Excluir evento"
                                className="text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    )
                  })}
                </div>
              )}
            </div>
          )}

          {/* Botões de Ação */}
          <div className="flex justify-end gap-3 pt-4 border-t">
            <Button variant="outline" onClick={onClose}>
              Cancelar
            </Button>
            <Button onClick={handleSave}>
              <Save className="h-4 w-4 mr-2" />
              Salvar Alterações
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Modal de Agendamento */}
      {lead && (
        <ScheduleMeetingModal
          isOpen={isScheduleModalOpen}
          onClose={() => {
            setIsScheduleModalOpen(false)
            setEditingMeetingId(null)
          }}
          onSchedule={async (taskData: TaskScheduleData) => {
            try {
              // TODO: Se editingMeetingId existir, atualizar ao invés de criar
              // Por enquanto, sempre cria novo
              const response = await fetch('/api/tasks/create-with-calendar', {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                  ...taskData,
                  leadId: lead.id
                })
              })

              if (!response.ok) {
                const error = await response.json()
                throw new Error(error.error || 'Erro ao criar agendamento')
              }

              // ✅ CRÍTICO: Garantir que o lead permaneça no estágio "meeting" após criar/editar agendamento
              // SEMPRE garantir que está em "meeting" quando um agendamento é criado ou editado
              try {
                const { error: updateError } = await supabase
                  .from('leads')
                  .update({
                    pipeline_stage: 'meeting',
                    status: 'QUALIFIED', // Status deve ser QUALIFIED mas stage é "meeting"
                    updated_at: new Date().toISOString()
                  })
                  .eq('id', lead.id)

                if (updateError) {
                  console.error('❌ [LeadModal] Erro ao atualizar estágio do lead para "meeting":', updateError)
                } else {
                  console.log(`✅ [LeadModal] Lead garantido no estágio "meeting" após ${editingMeetingId ? 'editar' : 'criar'} agendamento`)
                  // Atualizar o lead local também para refletir a mudança
                  if (lead) {
                    lead.pipeline_stage = 'meeting'
                    lead.status = 'QUALIFIED'
                  }
                }
              } catch (updateError: any) {
                console.error('❌ [LeadModal] Erro ao atualizar estágio do lead:', updateError)
              }

              toast.success(editingMeetingId ? 'Agendamento atualizado com sucesso!' : 'Agendamento criado com sucesso!')
              
              // Recarregar agendamentos
              const { data: user } = await supabase.auth.getUser()
              if (user) {
                const { data: tasks } = await supabase
                  .from('tasks')
                  .select('id, title, type, due_date, description, status, metadata')
                  .eq('lead_id', lead.id)
                  .order('due_date', { ascending: true })

                if (tasks) {
                  const formattedTasks = tasks.map(task => ({
                    id: task.id,
                    title: task.title,
                    type: task.type,
                    due_date: task.due_date,
                    duration: task.metadata?.event_duration || null,
                    location: task.metadata?.location || null,
                    description: task.description,
                    status: task.status
                  }))
                  setScheduledMeetings(formattedTasks)
                }

                const { data: events } = await supabase
                  .from('calendar_events')
                  .select('id, title, event_type, start_time, end_time, location, description, status')
                  .eq('lead_id', lead.id)
                  .order('start_time', { ascending: true })

                if (events) {
                  setCalendarEvents(events)
                }
              }

              setIsScheduleModalOpen(false)
              setEditingMeetingId(null)
              
              // ✅ CRÍTICO: Notificar o componente pai para recarregar os leads
              // Isso garante que o pipeline seja atualizado no CRM e o lead apareça no estágio correto
              if (onLeadsUpdated) {
                console.log('🔄 [LeadModal] Notificando CRM para recarregar leads após criar agendamento')
                onLeadsUpdated()
              }
            } catch (error: any) {
              console.error('Erro ao criar agendamento:', error)
              toast.error(error.message || 'Erro ao criar agendamento')
              throw error
            }
          }}
          leadId={lead.id}
          leadName={lead.contact?.name || lead.full_name || 'Lead'}
        />
      )}
    </div>
  )
}

