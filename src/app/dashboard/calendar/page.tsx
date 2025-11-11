'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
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
  Trash2
} from 'lucide-react'
import { cn } from '@/lib/utils'

// Mock data - em produção viria do banco de dados
const currentDate = new Date()
const currentMonth = currentDate.getMonth()
const currentYear = currentDate.getFullYear()

const events = [
  {
    id: '1',
    title: 'Reunião com João Silva',
    type: 'meeting',
    start: '2024-01-20T10:00:00',
    end: '2024-01-20T11:00:00',
    location: 'Escritório - Sala 1',
    attendees: ['Ana Silva', 'João Silva'],
    status: 'confirmed',
    priority: 'high',
    description: 'Apresentação do apartamento de 3 quartos',
    contact: {
      name: 'João Silva',
      phone: '+55 11 99999-9999',
      email: 'joao@email.com'
    }
  },
  {
    id: '2',
    title: 'Ligar para Maria Santos',
    type: 'call',
    start: '2024-01-20T14:00:00',
    end: '2024-01-20T14:30:00',
    location: 'Telefone',
    attendees: ['Ana Silva', 'Maria Santos'],
    status: 'pending',
    priority: 'medium',
    description: 'Follow-up sobre interesse no aluguel',
    contact: {
      name: 'Maria Santos',
      phone: '+55 11 88888-8888',
      email: 'maria@email.com'
    }
  },
  {
    id: '3',
    title: 'Visita ao apartamento',
    type: 'visit',
    start: '2024-01-20T16:00:00',
    end: '2024-01-20T17:00:00',
    location: 'Rua das Flores, 123 - Vila Madalena',
    attendees: ['Ana Silva', 'Carlos Costa'],
    status: 'confirmed',
    priority: 'high',
    description: 'Visita ao apartamento de 3 quartos',
    contact: {
      name: 'Carlos Costa',
      phone: '+55 11 77777-7777',
      email: 'carlos@email.com'
    }
  },
  {
    id: '4',
    title: 'Reunião de equipe',
    type: 'meeting',
    start: '2024-01-21T09:00:00',
    end: '2024-01-21T10:00:00',
    location: 'Escritório - Sala de reuniões',
    attendees: ['Ana Silva', 'Carlos Santos', 'Maria Costa'],
    status: 'confirmed',
    priority: 'low',
    description: 'Reunião semanal de alinhamento',
    contact: null
  },
  {
    id: '5',
    title: 'Chamada de vídeo com cliente',
    type: 'video',
    start: '2024-01-21T15:00:00',
    end: '2024-01-21T15:30:00',
    location: 'Google Meet',
    attendees: ['Ana Silva', 'Pedro Lima'],
    status: 'pending',
    priority: 'medium',
    description: 'Apresentação virtual do imóvel',
    contact: {
      name: 'Pedro Lima',
      phone: '+55 11 66666-6666',
      email: 'pedro@email.com'
    }
  }
]

const getEventTypeIcon = (type: string) => {
  switch (type) {
    case 'meeting':
      return <Users className="h-4 w-4" />
    case 'call':
      return <Phone className="h-4 w-4" />
    case 'video':
      return <Video className="h-4 w-4" />
    case 'visit':
      return <MapPin className="h-4 w-4" />
    default:
      return <Calendar className="h-4 w-4" />
  }
}

const getEventTypeColor = (type: string) => {
  switch (type) {
    case 'meeting':
      return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
    case 'call':
      return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
    case 'video':
      return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200'
    case 'visit':
      return 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200'
    default:
      return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200'
  }
}

const getStatusColor = (status: string) => {
  switch (status) {
    case 'confirmed':
      return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
    case 'pending':
      return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
    case 'cancelled':
      return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
    default:
      return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200'
  }
}

const getPriorityColor = (priority: string) => {
  switch (priority) {
    case 'high':
      return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
    case 'medium':
      return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
    case 'low':
      return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
    default:
      return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200'
  }
}

const formatTime = (dateString: string) => {
  const date = new Date(dateString)
  return date.toLocaleTimeString('pt-BR', { 
    hour: '2-digit', 
    minute: '2-digit' 
  })
}

const formatDate = (dateString: string) => {
  const date = new Date(dateString)
  return date.toLocaleDateString('pt-BR', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })
}

export default function CalendarPage() {
  const [selectedDate, setSelectedDate] = useState(new Date())
  const [view, setView] = useState<'day' | 'week' | 'month'>('week')
  const [selectedEvent, setSelectedEvent] = useState(events[0])
  const [showAddEvent, setShowAddEvent] = useState(false)

  const todayEvents = events.filter(event => {
    const eventDate = new Date(event.start)
    return eventDate.toDateString() === selectedDate.toDateString()
  })

  const upcomingEvents = events.filter(event => {
    const eventDate = new Date(event.start)
    return eventDate > new Date()
  }).slice(0, 5)

  const handleEventClick = (event: any) => {
    setSelectedEvent(event)
  }

  const handleAddEvent = () => {
    setShowAddEvent(true)
  }

  const handleEditEvent = (eventId: string) => {
    console.log('Editar evento:', eventId)
  }

  const handleDeleteEvent = (eventId: string) => {
    console.log('Deletar evento:', eventId)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Agenda
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Gerencie seus compromissos e reuniões
          </p>
        </div>
        <div className="flex space-x-3">
          <Button variant="outline">
            <Filter className="h-4 w-4 mr-2" />
            Filtros
          </Button>
          <Button onClick={handleAddEvent}>
            <Plus className="h-4 w-4 mr-2" />
            Novo Evento
          </Button>
        </div>
      </div>

      {/* View Controls */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="flex space-x-2">
                <Button
                  variant={view === 'day' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setView('day')}
                >
                  Dia
                </Button>
                <Button
                  variant={view === 'week' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setView('week')}
                >
                  Semana
                </Button>
                <Button
                  variant={view === 'month' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setView('month')}
                >
                  Mês
                </Button>
              </div>
              
              <div className="flex items-center space-x-2">
                <Button variant="outline" size="sm">
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <span className="text-sm font-medium min-w-[120px] text-center">
                  {selectedDate.toLocaleDateString('pt-BR', { 
                    month: 'long', 
                    year: 'numeric' 
                  })}
                </span>
                <Button variant="outline" size="sm">
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <Button variant="outline" size="sm">
                Hoje
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Calendar View */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Calendário</CardTitle>
              <CardDescription>
                {formatDate(selectedDate.toISOString())}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {view === 'day' && (
                <div className="space-y-4">
                  <div className="text-center py-8 text-gray-500">
                    Vista de dia - Em desenvolvimento
                  </div>
                </div>
              )}
              
              {view === 'week' && (
                <div className="space-y-4">
                  <div className="text-center py-8 text-gray-500">
                    Vista de semana - Em desenvolvimento
                  </div>
                </div>
              )}
              
              {view === 'month' && (
                <div className="space-y-4">
                  <div className="text-center py-8 text-gray-500">
                    Vista de mês - Em desenvolvimento
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Events List */}
        <div className="space-y-6">
          {/* Today's Events */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Clock className="h-5 w-5" />
                <span>Eventos de Hoje</span>
              </CardTitle>
              <CardDescription>
                {todayEvents.length} eventos agendados
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {todayEvents.length > 0 ? (
                  todayEvents.map((event) => (
                    <div
                      key={event.id}
                      className="p-3 border border-gray-200 dark:border-gray-700 rounded-lg cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                      onClick={() => handleEventClick(event)}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-start space-x-3">
                          <div className={cn(
                            "p-2 rounded-full",
                            event.type === 'meeting' ? "bg-blue-100 dark:bg-blue-900" :
                            event.type === 'call' ? "bg-green-100 dark:bg-green-900" :
                            event.type === 'video' ? "bg-purple-100 dark:bg-purple-900" :
                            "bg-orange-100 dark:bg-orange-900"
                          )}>
                            {getEventTypeIcon(event.type)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className="text-sm font-medium text-gray-900 dark:text-white truncate">
                              {event.title}
                            </h4>
                            <p className="text-xs text-gray-500 mt-1">
                              {formatTime(event.start)} - {formatTime(event.end)}
                            </p>
                            <p className="text-xs text-gray-500 truncate">
                              {event.location}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Badge 
                            variant="secondary" 
                            className={cn("text-xs", getStatusColor(event.status))}
                          >
                            {event.status}
                          </Badge>
                          <Button variant="ghost" size="sm">
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-4 text-gray-500">
                    Nenhum evento hoje
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Upcoming Events */}
          <Card>
            <CardHeader>
              <CardTitle>Próximos Eventos</CardTitle>
              <CardDescription>
                Próximos 5 eventos agendados
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {upcomingEvents.map((event) => (
                  <div
                    key={event.id}
                    className="p-3 border border-gray-200 dark:border-gray-700 rounded-lg cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                    onClick={() => handleEventClick(event)}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-start space-x-3">
                        <div className={cn(
                          "p-2 rounded-full",
                          event.type === 'meeting' ? "bg-blue-100 dark:bg-blue-900" :
                          event.type === 'call' ? "bg-green-100 dark:bg-green-900" :
                          event.type === 'video' ? "bg-purple-100 dark:bg-purple-900" :
                          "bg-orange-100 dark:bg-orange-900"
                        )}>
                          {getEventTypeIcon(event.type)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="text-sm font-medium text-gray-900 dark:text-white truncate">
                            {event.title}
                          </h4>
                          <p className="text-xs text-gray-500 mt-1">
                            {new Date(event.start).toLocaleDateString('pt-BR')} às {formatTime(event.start)}
                          </p>
                          <p className="text-xs text-gray-500 truncate">
                            {event.location}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Badge 
                          variant="secondary" 
                          className={cn("text-xs", getPriorityColor(event.priority))}
                        >
                          {event.priority}
                        </Badge>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Event Details Modal */}
      {selectedEvent && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className={cn(
                  "p-2 rounded-full",
                  selectedEvent.type === 'meeting' ? "bg-blue-100 dark:bg-blue-900" :
                  selectedEvent.type === 'call' ? "bg-green-100 dark:bg-green-900" :
                  selectedEvent.type === 'video' ? "bg-purple-100 dark:bg-purple-900" :
                  "bg-orange-100 dark:bg-orange-900"
                )}>
                  {getEventTypeIcon(selectedEvent.type)}
                </div>
                <div>
                  <CardTitle>{selectedEvent.title}</CardTitle>
                  <CardDescription>
                    {formatDate(selectedEvent.start)} • {formatTime(selectedEvent.start)} - {formatTime(selectedEvent.end)}
                  </CardDescription>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <Badge className={getStatusColor(selectedEvent.status)}>
                  {selectedEvent.status}
                </Badge>
                <Badge className={getPriorityColor(selectedEvent.priority)}>
                  {selectedEvent.priority}
                </Badge>
                <Button variant="ghost" size="sm" onClick={() => handleEditEvent(selectedEvent.id)}>
                  <Edit className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="sm" onClick={() => handleDeleteEvent(selectedEvent.id)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-2">
                  Descrição
                </h4>
                <p className="text-sm text-gray-600 dark:text-gray-300">
                  {selectedEvent.description}
                </p>
              </div>

              <div>
                <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-2">
                  Localização
                </h4>
                <p className="text-sm text-gray-600 dark:text-gray-300 flex items-center">
                  <MapPin className="h-4 w-4 mr-2" />
                  {selectedEvent.location}
                </p>
              </div>

              <div>
                <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-2">
                  Participantes
                </h4>
                <div className="flex flex-wrap gap-2">
                  {selectedEvent.attendees.map((attendee, index) => (
                    <Badge key={index} variant="secondary">
                      {attendee}
                    </Badge>
                  ))}
                </div>
              </div>

              {selectedEvent.contact && (
                <div>
                  <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-2">
                    Contato
                  </h4>
                  <div className="space-y-2">
                    <p className="text-sm text-gray-600 dark:text-gray-300">
                      {selectedEvent.contact.name}
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-300 flex items-center">
                      <Phone className="h-4 w-4 mr-2" />
                      {selectedEvent.contact.phone}
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-300 flex items-center">
                      <MessageSquare className="h-4 w-4 mr-2" />
                      {selectedEvent.contact.email}
                    </p>
                  </div>
                </div>
              )}

              <div className="flex space-x-2 pt-4">
                <Button className="flex-1">
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Confirmar
                </Button>
                <Button variant="outline" className="flex-1">
                  <XCircle className="h-4 w-4 mr-2" />
                  Cancelar
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

