'use client'

import { useState, useEffect, useMemo, useCallback, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useCalendar } from '@/hooks/use-calendar'
import { EventModal } from '@/components/calendar/EventModal'
import { CalendarStatsComponent } from '@/components/calendar/CalendarStats'
import { CalendarEvent } from '@/lib/supabase/calendar'
import { createClient } from '@/lib/supabase/client'
import { 
  Calendar, 
  Plus, 
  Filter, 
  Search,
  Clock,
  MapPin,
  Users,
  Phone,
  Video,
  MessageSquare,
  CheckCircle,
  XCircle,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  MoreVertical,
  Edit,
  Trash2,
  RefreshCw
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'

// Event type configurations
const EVENT_TYPES = {
  meeting: { icon: Users, color: 'bg-blue-500', label: 'Reunião' },
  call: { icon: Phone, color: 'bg-green-500', label: 'Ligação' },
  visit: { icon: MapPin, color: 'bg-purple-500', label: 'Visita' },
  task: { icon: CheckCircle, color: 'bg-orange-500', label: 'Tarefa' },
  reminder: { icon: Clock, color: 'bg-yellow-500', label: 'Lembrete' }
}

const VIEW_LABELS: Record<'day' | 'week' | 'month', string> = {
  day: 'Dia',
  week: 'Semana',
  month: 'Mês'
}

interface AgentOption {
  id: string
  name: string
  googleConnected: boolean
}

const PRIORITY_COLORS = {
  low: 'bg-gray-500',
  medium: 'bg-yellow-500',
  high: 'bg-red-500'
}

const STATUS_COLORS = {
  pending: 'bg-yellow-500',
  confirmed: 'bg-green-500',
  cancelled: 'bg-red-500',
  completed: 'bg-blue-500'
}

export default function CalendarPage() {
  const {
    events,
    stats,
    loading,
    error,
    fetchEvents,
    fetchStats,
    createEvent,
    updateEvent,
    deleteEvent
  } = useCalendar()

  const router = useRouter()
  const supabase = useMemo(() => createClient(), [])
  const [agents, setAgents] = useState<AgentOption[]>([])
  const [agentsLoading, setAgentsLoading] = useState(true)
  const [agentsError, setAgentsError] = useState<string | null>(null)
  const [selectedAgentId, setSelectedAgentId] = useState<string | null>(null)
  const selectedAgentRef = useRef<string | null>(null)
  const [googleStatus, setGoogleStatus] = useState({
    loading: true,
    connected: false,
    agentId: null as string | null,
    agentName: '',
    error: null as string | null
  })

  const loadGoogleStatus = useCallback(async (agentId: string | null, agentName = 'Agente IA') => {
    if (!agentId) {
      setGoogleStatus({
        loading: false,
        connected: false,
        agentId: null,
        agentName: '',
        error: null
      })
      return
    }

    setGoogleStatus(prev => ({
      loading: true,
      connected: prev.connected,
      agentId,
      agentName,
      error: null
    }))

    try {
      const { data, error } = await supabase
        .from('ai_agent_integrations')
        .select('is_active')
        .eq('agent_id', agentId)
        .eq('integration_type', 'GOOGLE_CALENDAR')
        .maybeSingle()

      if (error) {
        throw new Error(error.message)
      }

      const connected = data ? data.is_active === true : false

      setGoogleStatus({
        loading: false,
        connected,
        agentId,
        agentName,
        error: null
      })
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erro ao carregar status do Google Calendar.'
      setGoogleStatus({
        loading: false,
        connected: false,
        agentId,
        agentName,
        error: message
      })
    }
  }, [supabase])

  const fetchAgents = useCallback(async (preferredAgentId?: string | null) => {
    setAgentsLoading(true)
    setAgentsError(null)

    try {
      const { data: authData, error: authError } = await supabase.auth.getUser()
      if (authError) {
        throw new Error(authError.message)
      }

      const user = authData?.user

      if (!user) {
        setAgents([])
        setSelectedAgentId(null)
        selectedAgentRef.current = null
        setGoogleStatus({
          loading: false,
          connected: false,
          agentId: null,
          agentName: '',
          error: 'Usuário não autenticado.'
        })
        return
      }

      const { data: agentsData, error: agentsError } = await supabase
        .from('ai_agents')
        .select('id, name')
        .eq('user_id', user.id)
        .eq('is_active', true)
        .order('created_at', { ascending: true })

      if (agentsError) {
        throw new Error(agentsError.message)
      }

      const baseAgents: AgentOption[] = (agentsData ?? []).map(agent => ({
        id: agent.id,
        name: agent.name || 'Agente IA',
        googleConnected: false
      }))

      if (baseAgents.length === 0) {
        setAgents([])
        setSelectedAgentId(null)
        selectedAgentRef.current = null
        setGoogleStatus({
          loading: false,
          connected: false,
          agentId: null,
          agentName: '',
          error: null
        })
        return
      }

      const agentIds = baseAgents.map(agent => agent.id)
      let enrichedAgents = baseAgents

      if (agentIds.length > 0) {
        const { data: integrationsData, error: integrationsError } = await supabase
          .from('ai_agent_integrations')
          .select('agent_id, is_active')
          .eq('integration_type', 'GOOGLE_CALENDAR')
          .in('agent_id', agentIds)

        if (integrationsError) {
          throw new Error(integrationsError.message)
        }

        const integrationMap = new Map(
          (integrationsData ?? []).map(item => [item.agent_id, item.is_active === true])
        )

        enrichedAgents = baseAgents.map(agent => ({
          ...agent,
          googleConnected: integrationMap.get(agent.id) === true
        }))
      }

      setAgents(enrichedAgents)

      let nextSelected = preferredAgentId ?? selectedAgentRef.current

      if (!nextSelected && typeof window !== 'undefined') {
        const saved = window.localStorage.getItem('karla_calendar_selected_agent')
        if (saved && enrichedAgents.some(agent => agent.id === saved)) {
          nextSelected = saved
        }
      }

      if (!nextSelected || !enrichedAgents.some(agent => agent.id === nextSelected)) {
        nextSelected = enrichedAgents[0]?.id ?? null
      }

      setSelectedAgentId(nextSelected)
      selectedAgentRef.current = nextSelected

      if (nextSelected) {
        const agent = enrichedAgents.find(item => item.id === nextSelected)
        await loadGoogleStatus(nextSelected, agent?.name ?? 'Agente IA')
      } else {
        setGoogleStatus({
          loading: false,
          connected: false,
          agentId: null,
          agentName: '',
          error: null
        })
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erro ao carregar agentes IA.'
      setAgents([])
      setAgentsError(message)
      setSelectedAgentId(null)
      selectedAgentRef.current = null
      setGoogleStatus({
        loading: false,
        connected: false,
        agentId: null,
        agentName: '',
        error: message
      })
    } finally {
      setAgentsLoading(false)
    }
  }, [supabase, loadGoogleStatus])

  const selectedAgent = useMemo(() => {
    if (!selectedAgentId) return null
    return agents.find(agent => agent.id === selectedAgentId) ?? null
  }, [selectedAgentId, agents])

  const [selectedDate, setSelectedDate] = useState(new Date())
  const [view, setView] = useState<'day' | 'week' | 'month'>('week')
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null)
  const [showEventModal, setShowEventModal] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterType, setFilterType] = useState<string>('all')
  const [filterStatus, setFilterStatus] = useState<string>('all')
  const [filterPriority, setFilterPriority] = useState<string>('all')

  useEffect(() => {
    fetchAgents()
  }, [fetchAgents])

  useEffect(() => {
    if (selectedAgentId && typeof window !== 'undefined') {
      window.localStorage.setItem('karla_calendar_selected_agent', selectedAgentId)
    }
  }, [selectedAgentId])

  useEffect(() => {
    if (typeof window === 'undefined') return

    const params = new URLSearchParams(window.location.search)
    const status = params.get('google_auth')
    if (!status) {
      return
    }

    const message = params.get('message') ?? undefined

    switch (status) {
      case 'success':
        toast.success('Google Calendar conectado com sucesso.')
        fetchAgents(selectedAgentRef.current)
        break
      case 'denied':
        toast.warning('Conexão com o Google Calendar cancelada pelo usuário.')
        break
      case 'error':
        toast.error(message || 'Erro ao conectar com o Google Calendar.')
        fetchAgents(selectedAgentRef.current)
        break
      default:
        break
    }

    params.delete('google_auth')
    params.delete('message')
    params.delete('agent_id')

    const newSearch = params.toString()
    const newUrl = `${window.location.pathname}${newSearch ? `?${newSearch}` : ''}`
    window.history.replaceState({}, '', newUrl)
  }, [fetchAgents])

  const normalizeDate = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate())
  const formatDateKey = (date: Date) => normalizeDate(date).toISOString().split('T')[0]
  const startOfWeek = (date: Date) => {
    const start = normalizeDate(date)
    start.setDate(start.getDate() - start.getDay())
    return start
  }

  const getWeekDays = (date: Date) => {
    const start = startOfWeek(date)
    return Array.from({ length: 7 }, (_, index) => {
      const day = new Date(start)
      day.setDate(start.getDate() + index)
      return day
    })
  }

  const getMonthMatrix = (date: Date) => {
    const firstDayOfMonth = new Date(date.getFullYear(), date.getMonth(), 1)
    const start = startOfWeek(firstDayOfMonth)
    return Array.from({ length: 42 }, (_, index) => {
      const day = new Date(start)
      day.setDate(start.getDate() + index)
      return day
    })
  }

  // Filter events based on search and filters
  const filteredEvents = events.filter(event => {
    const matchesSearch = event.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         event.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         event.location?.toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesType = filterType === 'all' || event.event_type === filterType
    const matchesStatus = filterStatus === 'all' || event.status === filterStatus
    const matchesPriority = filterPriority === 'all' || event.priority === filterPriority

    return matchesSearch && matchesType && matchesStatus && matchesPriority
  })

  const eventsByDate = useMemo(() => {
    const map = new Map<string, CalendarEvent[]>()

    filteredEvents.forEach(event => {
      const key = event.start_time.split('T')[0]
      const list = map.get(key) ?? []
      list.push(event)
      map.set(key, list)
    })

    map.forEach((list, key) => {
      list.sort((a, b) => new Date(a.start_time).getTime() - new Date(b.start_time).getTime())
      map.set(key, list)
    })

    return map
  }, [filteredEvents])

  const today = normalizeDate(new Date())
  const selectedDateKey = formatDateKey(selectedDate)
  const dayEvents = eventsByDate.get(selectedDateKey) ?? []
  const weekDays = useMemo(() => getWeekDays(selectedDate), [selectedDate])
  const monthDays = useMemo(() => getMonthMatrix(selectedDate), [selectedDate])

  const changeSelectedDate = (direction: 'prev' | 'next') => {
    setSelectedDate(prev => {
      const nextDate = new Date(prev)

      if (view === 'day') {
        nextDate.setDate(prev.getDate() + (direction === 'next' ? 1 : -1))
      } else if (view === 'week') {
        nextDate.setDate(prev.getDate() + (direction === 'next' ? 7 : -7))
      } else {
        nextDate.setMonth(prev.getMonth() + (direction === 'next' ? 1 : -1))
      }

      return nextDate
    })
  }

  const handleAgentSelect = useCallback((agentId: string) => {
    setSelectedAgentId(agentId)
    selectedAgentRef.current = agentId
    const agent = agents.find(item => item.id === agentId)
    loadGoogleStatus(agentId, agent?.name ?? 'Agente IA')
  }, [agents, loadGoogleStatus])

  const handleConnectGoogle = () => {
    const agentId = selectedAgentId ?? googleStatus.agentId
    if (!agentId) {
      toast.error('Crie ou ative um agente IA antes de conectar o Google Calendar.')
      router.push('/dashboard/corretor/agentes-ia')
      return
    }

    const agentName = selectedAgent?.name || googleStatus.agentName || 'Agente IA'

    toast.info(`Redirecionando para o Google Calendar (${agentName})...`)
    const url = new URL(window.location.href)
    const returnTo = `${url.pathname}${url.search}`
    const authorizeUrl = `/api/integrations/google/authorize?agent_id=${agentId}&return_to=${encodeURIComponent(returnTo)}`
    window.location.href = authorizeUrl
  }

  const handleDisconnectGoogle = async () => {
    const agentId = selectedAgentId ?? googleStatus.agentId
    if (!agentId) {
      toast.error('Selecione um agente IA antes de desconectar.')
      return
    }

    const agentName = selectedAgent?.name || googleStatus.agentName || 'Agente IA'

    if (!confirm(`Deseja desconectar o Google Calendar do agente "${agentName}"? Você precisará autorizar novamente para sincronizar eventos.`)) {
      return
    }

    try {
      setGoogleStatus(prev => ({ ...prev, loading: true, error: null }))

      const response = await fetch('/api/integrations/google/revoke', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ agentId })
      })

      const result = await response.json().catch(() => ({}))

      if (!response.ok) {
        throw new Error(result.error || 'Não foi possível desconectar o Google Calendar.')
      }

      toast.success(`Google Calendar desconectado para ${agentName}.`)
      await fetchAgents(agentId)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Erro ao desconectar o Google Calendar.')
      setGoogleStatus(prev => ({ ...prev, loading: false }))
    }
  }

  const handleManageAgents = () => {
    router.push('/dashboard/corretor/agentes-ia')
  }

  const formatWeekLabel = () => {
    const start = startOfWeek(selectedDate)
    const end = new Date(start)
    end.setDate(start.getDate() + 6)
    return `${formatDate(start.toISOString())} - ${formatDate(end.toISOString())}`
  }

  const formatMonthLabel = () => {
    return selectedDate.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })
  }

  const renderDayView = () => {
    if (dayEvents.length === 0) {
      return (
        <p className="text-sm text-gray-500">Nenhum evento para este dia.</p>
      )
    }

    return (
      <div className="space-y-3">
        {dayEvents.map(event => {
          const EventIcon = getEventTypeIcon(event.event_type)
          const typeColor = getEventTypeColor(event.event_type)

          return (
            <div
              key={event.id}
              className="border rounded-lg p-4 flex items-start space-x-4 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
            >
              <div className={`p-2 rounded-lg ${typeColor} text-white`}> 
                <EventIcon className="h-4 w-4" />
              </div>
              <div className="flex-1 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-medium">{event.title}</h3>
                  <Badge className={`${STATUS_COLORS[event.status as keyof typeof STATUS_COLORS]} text-white`}>{event.status}</Badge>
                  <Badge className={`${PRIORITY_COLORS[event.priority as keyof typeof PRIORITY_COLORS]} text-white`}>{event.priority}</Badge>
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {formatTime(event.start_time)} - {formatTime(event.end_time)}
                </p>
                {event.location && (
                  <p className="text-sm text-gray-500 flex items-center">
                    <MapPin className="h-3 w-3 mr-1" />
                    {event.location}
                  </p>
                )}
              </div>
              <div className="flex items-center space-x-2">
                <Button variant="ghost" size="sm" onClick={() => handleEditEvent(event)}>
                  <Edit className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleDeleteEvent(event.id)}
                  className="text-red-600 hover:text-red-700"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )
        })}
      </div>
    )
  }

  const renderWeekView = () => {
    return (
      <div className="grid grid-cols-1 md:grid-cols-7 gap-4">
        {weekDays.map(day => {
          const key = formatDateKey(day)
          const eventsForDay = eventsByDate.get(key) ?? []
          const isToday = formatDateKey(today) === key

          const isSelected = formatDateKey(selectedDate) === key

          return (
            <div
              key={key}
              className={cn(
                'border rounded-lg p-3 bg-white dark:bg-gray-800 shadow-sm transition-colors',
                isSelected && 'border-green-600 ring-2 ring-green-500/20'
              )}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-500 capitalize">{day.toLocaleDateString('pt-BR', { weekday: 'short' })}</p>
                  <p className="text-lg font-semibold">{day.getDate()}</p>
                </div>
                {isToday && <Badge variant="secondary">Hoje</Badge>}
              </div>
              <div className="mt-3 space-y-2">
                {eventsForDay.length === 0 ? (
                  <p className="text-xs text-gray-400">Sem eventos</p>
                ) : (
                  eventsForDay.map(event => {
                    const typeColor = getEventTypeColor(event.event_type)
                    return (
                      <div key={event.id} className="border rounded-md p-2 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors cursor-pointer" onClick={() => handleEditEvent(event)}>
                        <div className="flex items-center justify-between text-xs text-gray-500">
                          <span>{formatTime(event.start_time)}</span>
                          <span className={`px-1.5 py-0.5 rounded ${typeColor} text-white`}>{EVENT_TYPES[event.event_type as keyof typeof EVENT_TYPES]?.label}</span>
                        </div>
                        <p className="text-sm font-medium truncate">{event.title}</p>
                      </div>
                    )
                  })
                )}
              </div>
            </div>
          )
        })}
      </div>
    )
  }

  const renderMonthView = () => {
    return (
      <div className="grid grid-cols-7 gap-2 text-sm">
        {['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'].map(day => (
          <div key={day} className="text-center font-medium text-gray-500">{day}</div>
        ))}
        {monthDays.map(day => {
          const key = formatDateKey(day)
          const eventsForDay = eventsByDate.get(key) ?? []
          const isCurrentMonth = day.getMonth() === selectedDate.getMonth()
          const isToday = formatDateKey(today) === key
          const isSelected = formatDateKey(selectedDate) === key

          return (
            <button
              key={`${key}-${isCurrentMonth}`}
              onClick={() => setSelectedDate(new Date(day))}
              className={cn(
                'min-h-[90px] border rounded-lg p-2 text-left transition-colors',
                !isCurrentMonth && 'bg-gray-50 text-gray-400 dark:bg-gray-900/40',
                isSelected && 'border-green-600 ring-2 ring-green-500/40',
                isToday && 'border-green-500'
              )}
              type="button"
            >
              <div className="flex items-center justify-between">
                <span className="font-semibold text-sm">{day.getDate()}</span>
                {isToday && <Badge variant="outline" className="text-green-600 border-green-500">Hoje</Badge>}
              </div>
              <div className="mt-2 space-y-1">
                {eventsForDay.slice(0, 2).map(event => (
                  <div
                    key={event.id}
                    className="text-xs truncate px-2 py-1 rounded bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 cursor-pointer"
                    onClick={(e) => {
                      e.stopPropagation()
                      handleEditEvent(event)
                    }}
                  >
                    {formatTime(event.start_time)} • {event.title}
                  </div>
                ))}
                {eventsForDay.length > 2 && (
                  <p className="text-xs text-gray-500">+{eventsForDay.length - 2} eventos</p>
                )}
              </div>
            </button>
          )
        })}
      </div>
    )
  }

  // Get events for selected date
  const getEventsForDate = (date: Date) => {
    const dateStr = date.toISOString().split('T')[0]
    return filteredEvents.filter(event => 
      event.start_time.startsWith(dateStr)
    )
  }

  // Get today's events
  const todayEvents = getEventsForDate(new Date())

  // Get upcoming events (next 7 days)
  const upcomingEvents = filteredEvents
    .filter(event => {
      const eventDate = new Date(event.start_time)
      const now = new Date()
      const weekFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000)
      return eventDate > now && eventDate <= weekFromNow
    })
    .slice(0, 5)

  const handleCreateEvent = async (eventData: any) => {
    try {
      await createEvent(eventData)
      setShowEventModal(false)
    } catch (error) {
      console.error('Error creating event:', error)
    }
  }

  const handleUpdateEvent = async (eventData: any) => {
    try {
      await updateEvent(selectedEvent!.id, eventData)
      setShowEventModal(false)
      setSelectedEvent(null)
    } catch (error) {
      console.error('Error updating event:', error)
    }
  }

  const handleDeleteEvent = async (eventId: string) => {
    if (confirm('Tem certeza que deseja excluir este evento?')) {
      try {
        await deleteEvent(eventId)
      } catch (error) {
        console.error('Error deleting event:', error)
      }
    }
  }

  const handleEditEvent = (event: CalendarEvent) => {
    setSelectedEvent(event)
    setShowEventModal(true)
}

const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })
}

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const getEventTypeIcon = (type: string) => {
    const config = EVENT_TYPES[type as keyof typeof EVENT_TYPES]
    return config ? config.icon : Calendar
  }

  const getEventTypeColor = (type: string) => {
    const config = EVENT_TYPES[type as keyof typeof EVENT_TYPES]
    return config ? config.color : 'bg-gray-500'
  }

  if (loading && events.length === 0) {
    return (
      <div className="px-6 py-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Agenda</h1>
            <p className="text-gray-600">Gerencie seus eventos e compromissos</p>
          </div>
        </div>
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-4 text-green-600" />
            <p className="text-gray-600">Carregando agenda...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="px-6 py-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Agenda</h1>
          <p className="text-gray-600">Gerencie seus eventos e compromissos</p>
        </div>
        <div className="flex items-center space-x-3">
          <Button
            onClick={() => {
              setSelectedEvent(null)
              setShowEventModal(true)
            }}
            className="bg-green-600 hover:bg-green-700"
          >
            <Plus className="h-4 w-4 mr-2" />
            Novo Evento
          </Button>
          <Button
            variant="outline"
            onClick={() => {
              fetchEvents()
              fetchStats()
            }}
            disabled={loading}
          >
            <RefreshCw className={cn("h-4 w-4 mr-2", loading && "animate-spin")} />
            Atualizar
          </Button>
        </div>
      </div>

      {/* Error state */}
      {error && (
        <Alert variant="destructive">
          <AlertTitle>Não foi possível carregar a agenda</AlertTitle>
          <AlertDescription>
            {error}
          </AlertDescription>
        </Alert>
      )}

      {/* Stats */}
      <CalendarStatsComponent stats={stats} loading={loading} />

      {/* Google Calendar integration status */}
      <Card>
        <CardHeader>
          <CardTitle>Integração Google Calendar</CardTitle>
          <CardDescription>
            Sincronize eventos com sua conta Google para gerar convites automáticos e links do Google Meet.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {agentsError && (
            <Alert variant="destructive">
              <AlertTitle>Não foi possível carregar os agentes</AlertTitle>
              <AlertDescription>{agentsError}</AlertDescription>
            </Alert>
          )}

          {agentsLoading || googleStatus.loading ? (
            <div className="flex items-center space-x-3 text-gray-500">
              <RefreshCw className="h-4 w-4 animate-spin" />
              <span>Verificando status da integração...</span>
            </div>
          ) : agents.length === 0 ? (
            <div className="p-4 border rounded-lg bg-blue-50 dark:bg-blue-900/10">
              <p className="text-sm text-blue-800 dark:text-blue-200">
                Para sincronizar com o Google Calendar, crie ou ative um Agente IA. Ele será usado para gerir as credenciais da integração.
              </p>
              <div className="mt-3">
                <Button onClick={handleManageAgents}>Gerenciar Agentes IA</Button>
              </div>
            </div>
          ) : selectedAgent ? (
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="space-y-3 w-full">
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
                  <div className="space-y-2 w-full lg:w-auto">
                    <p className="text-sm text-gray-500">Agente responsável</p>
                    {agents.length > 1 ? (
                      <div className="w-full lg:w-72">
                        <Select value={selectedAgentId ?? undefined} onValueChange={handleAgentSelect}>
                          <SelectTrigger>
                            <SelectValue placeholder="Selecione um agente" />
                          </SelectTrigger>
                          <SelectContent>
                            {agents.map(agent => (
                              <SelectItem key={agent.id} value={agent.id}>
                                {agent.name}{agent.googleConnected ? ' • Google conectado' : ''}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    ) : (
                      <p className="text-lg font-semibold">{selectedAgent.name}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={googleStatus.connected ? 'default' : 'outline'} className={googleStatus.connected ? 'bg-green-600 hover:bg-green-700' : ''}>
                      {googleStatus.connected ? 'Conectado ao Google Calendar' : 'Não conectado'}
                    </Badge>
                  </div>
                </div>

                {googleStatus.error && (
                  <Alert variant="destructive">
                    <AlertTitle>Não foi possível verificar a integração</AlertTitle>
                    <AlertDescription>{googleStatus.error}</AlertDescription>
                  </Alert>
                )}

                <p className="text-xs text-gray-500">
                  {googleStatus.connected
                    ? 'Eventos criados via agenda serão sincronizados automaticamente com o Google Calendar conectado.'
                    : 'Conecte o Google Calendar para gerar convites e sincronizar eventos automaticamente.'}
                </p>
              </div>
              <div className="flex flex-wrap gap-2 items-center justify-end min-w-[220px]">
                <Button
                  variant="outline"
                  onClick={() => fetchAgents(selectedAgentId)}
                  disabled={agentsLoading || googleStatus.loading}
                >
                  Atualizar status
                </Button>
                {googleStatus.connected ? (
                  <Button variant="destructive" onClick={handleDisconnectGoogle} disabled={googleStatus.loading}>
                    Desconectar
                  </Button>
                ) : (
                  <Button onClick={handleConnectGoogle} disabled={googleStatus.loading}>
                    Conectar Google Calendar
                  </Button>
                )}
              </div>
            </div>
          ) : (
            <div className="p-4 border rounded-lg bg-blue-50 dark:bg-blue-900/10">
              <p className="text-sm text-blue-800 dark:text-blue-200">
                Selecione um agente IA para configurar a integração com o Google Calendar.
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Filter className="h-5 w-5" />
            <span>Filtros</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Buscar</label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Buscar eventos..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Tipo</label>
              <Select value={filterType} onValueChange={setFilterType}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos os tipos</SelectItem>
                  <SelectItem value="meeting">Reunião</SelectItem>
                  <SelectItem value="call">Ligação</SelectItem>
                  <SelectItem value="visit">Visita</SelectItem>
                  <SelectItem value="task">Tarefa</SelectItem>
                  <SelectItem value="reminder">Lembrete</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Status</label>
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos os status</SelectItem>
                  <SelectItem value="pending">Pendente</SelectItem>
                  <SelectItem value="confirmed">Confirmado</SelectItem>
                  <SelectItem value="cancelled">Cancelado</SelectItem>
                  <SelectItem value="completed">Concluído</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Prioridade</label>
              <Select value={filterPriority} onValueChange={setFilterPriority}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todas as prioridades</SelectItem>
                  <SelectItem value="low">Baixa</SelectItem>
                  <SelectItem value="medium">Média</SelectItem>
                  <SelectItem value="high">Alta</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Grid View */}
      <Card>
        <CardHeader>
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <CardTitle>Visualização em Grade</CardTitle>
              <CardDescription>
                {view === 'day' && formatDate(selectedDate.toISOString())}
                {view === 'week' && formatWeekLabel()}
                {view === 'month' && formatMonthLabel()}
              </CardDescription>
            </div>
            <div className="flex flex-wrap gap-2 items-center justify-end">
              <div className="flex items-center gap-2">
                <Button variant="outline" size="icon" onClick={() => changeSelectedDate('prev')}>
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button variant="outline" onClick={() => setSelectedDate(new Date())}>
                  Hoje
                </Button>
                <Button variant="outline" size="icon" onClick={() => changeSelectedDate('next')}>
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
              <div className="flex items-center gap-2">
                {(['day', 'week', 'month'] as const).map(option => (
                  <Button
                    key={option}
                    variant={view === option ? 'default' : 'outline'}
                    onClick={() => setView(option)}
                  >
                    {VIEW_LABELS[option]}
                  </Button>
                ))}
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {view === 'day' && renderDayView()}
          {view === 'week' && renderWeekView()}
          {view === 'month' && renderMonthView()}
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Today's Events */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Eventos de Hoje</CardTitle>
              <CardDescription>
                {formatDate(new Date().toISOString())}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {todayEvents.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                  <Calendar className="h-8 w-8 mx-auto mb-2" />
                  <p>Nenhum evento para hoje</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {todayEvents.map((event) => {
                    const EventIcon = getEventTypeIcon(event.event_type)
                    const typeColor = getEventTypeColor(event.event_type)
                    
                    return (
                    <div
                      key={event.id}
                        className="flex items-center space-x-4 p-4 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                      >
                        <div className={`p-2 rounded-lg ${typeColor} text-white`}>
                          <EventIcon className="h-4 w-4" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center space-x-2">
                            <h3 className="font-medium truncate">{event.title}</h3>
                            <Badge 
                              variant="outline" 
                              className={`${STATUS_COLORS[event.status as keyof typeof STATUS_COLORS]} text-white`}
                            >
                              {event.status}
                            </Badge>
                            <Badge 
                              variant="outline" 
                              className={`${PRIORITY_COLORS[event.priority as keyof typeof PRIORITY_COLORS]} text-white`}
                            >
                              {event.priority}
                            </Badge>
                          </div>
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            {formatTime(event.start_time)} - {formatTime(event.end_time)}
                          </p>
                          {event.location && (
                            <p className="text-sm text-gray-500 flex items-center">
                              <MapPin className="h-3 w-3 mr-1" />
                              {event.location}
                            </p>
                          )}
                        </div>
                        <div className="flex items-center space-x-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleEditEvent(event)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDeleteEvent(event.id)}
                            className="text-red-600 hover:text-red-700"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    )
                  })}
                  </div>
                )}
            </CardContent>
          </Card>
        </div>

          {/* Upcoming Events */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Próximos Eventos</CardTitle>
              <CardDescription>Próximos 7 dias</CardDescription>
            </CardHeader>
            <CardContent>
              {upcomingEvents.length === 0 ? (
                <div className="text-center py-4 text-gray-500">
                  <Clock className="h-6 w-6 mx-auto mb-2" />
                  <p className="text-sm">Nenhum evento próximo</p>
                </div>
              ) : (
              <div className="space-y-3">
                  {upcomingEvents.map((event) => {
                    const EventIcon = getEventTypeIcon(event.event_type)
                    const typeColor = getEventTypeColor(event.event_type)
                    
                    return (
                  <div
                    key={event.id}
                        className="flex items-center space-x-3 p-3 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors cursor-pointer"
                        onClick={() => handleEditEvent(event)}
                      >
                        <div className={`p-2 rounded-lg ${typeColor} text-white`}>
                          <EventIcon className="h-3 w-3" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-sm truncate">{event.title}</p>
                          <p className="text-xs text-gray-500">
                            {formatDate(event.start_time)} às {formatTime(event.start_time)}
                          </p>
                        </div>
                        <Badge 
                          variant="outline" 
                          className={`${STATUS_COLORS[event.status as keyof typeof STATUS_COLORS]} text-white text-xs`}
                        >
                          {event.status}
                        </Badge>
                      </div>
                    )
                  })}
                    </div>
              )}
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Ações Rápidas</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button
                variant="outline"
                className="w-full justify-start"
                onClick={() => {
                  setSelectedEvent(null)
                  setShowEventModal(true)
                }}
              >
                <Plus className="h-4 w-4 mr-2" />
                Novo Evento
              </Button>
              <Button
                variant="outline"
                className="w-full justify-start"
                onClick={() => {
                  const now = new Date()
                  const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000)
                  setSelectedDate(tomorrow)
                  setView('day')
                }}
              >
                <Calendar className="h-4 w-4 mr-2" />
                Ver Amanhã
              </Button>
              <Button
                variant="outline"
                className="w-full justify-start"
                onClick={() => {
                  fetchEvents()
                  fetchStats()
                }}
                disabled={loading}
              >
                <RefreshCw className={cn("h-4 w-4 mr-2", loading && "animate-spin")} />
                Atualizar
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Event Modal */}
      <EventModal
        isOpen={showEventModal}
        onClose={() => {
          setShowEventModal(false)
          setSelectedEvent(null)
        }}
        onSave={selectedEvent ? handleUpdateEvent : handleCreateEvent}
        event={selectedEvent}
        loading={loading}
      />
    </div>
  )
}