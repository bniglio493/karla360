/**
 * Calendar Service - Supabase Integration
 * 
 * Serviço para gerenciar eventos de calendário no Supabase
 */

import { createClient } from '@/lib/supabase/client'

export interface CalendarEvent {
  id: string
  title: string
  description?: string
  start_time: string
  end_time: string
  location?: string
  event_type: 'meeting' | 'call' | 'visit' | 'task' | 'reminder'
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed'
  priority: 'low' | 'medium' | 'high'
  attendees?: string[]
  contact_id?: string
  lead_id?: string
  google_event_id?: string
  created_at: string
  updated_at: string
  user_id: string
}

export interface CalendarEventCreate {
  title: string
  description?: string
  start_time: string
  end_time: string
  location?: string
  event_type: 'meeting' | 'call' | 'visit' | 'task' | 'reminder'
  status?: 'pending' | 'confirmed' | 'cancelled' | 'completed'
  priority?: 'low' | 'medium' | 'high'
  attendees?: string[]
  contact_id?: string
  lead_id?: string
  google_event_id?: string
}

export interface CalendarEventUpdate extends Partial<CalendarEventCreate> {
  id: string
}

export interface CalendarStats {
  total_events: number
  upcoming_events: number
  completed_events: number
  cancelled_events: number
  events_today: number
  events_this_week: number
  events_this_month: number
}

export const calendarService = {
  /**
   * Buscar eventos do usuário
   */
  async getEvents(userId: string, filters?: {
    start_date?: string
    end_date?: string
    event_type?: string
    status?: string
    priority?: string
  }): Promise<CalendarEvent[]> {
    const supabase = createClient()
    
    let query = supabase
      .from('calendar_events')
      .select('*')
      .eq('user_id', userId)
      .order('start_time', { ascending: true })

    if (filters?.start_date) {
      query = query.gte('start_time', filters.start_date)
    }
    
    if (filters?.end_date) {
      query = query.lte('start_time', filters.end_date)
    }
    
    if (filters?.event_type) {
      query = query.eq('event_type', filters.event_type)
    }
    
    if (filters?.status) {
      query = query.eq('status', filters.status)
    }
    
    if (filters?.priority) {
      query = query.eq('priority', filters.priority)
    }

    const { data, error } = await query

    if (error) {
      console.error('Error fetching calendar events:', error)
      throw new Error(`Failed to fetch events: ${error.message}`)
    }

    return data || []
  },

  /**
   * Buscar evento por ID
   */
  async getEventById(eventId: string, userId: string): Promise<CalendarEvent | null> {
    const supabase = createClient()
    
    const { data, error } = await supabase
      .from('calendar_events')
      .select('*')
      .eq('id', eventId)
      .eq('user_id', userId)
      .single()

    if (error) {
      console.error('Error fetching calendar event:', error)
      return null
    }

    return data
  },

  /**
   * Criar novo evento
   */
  async createEvent(userId: string, eventData: CalendarEventCreate): Promise<CalendarEvent> {
    const supabase = createClient()
    
    const { data, error } = await supabase
      .from('calendar_events')
      .insert({
        ...eventData,
        user_id: userId,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      })
      .select()
      .single()

    if (error) {
      console.error('Error creating calendar event:', error)
      throw new Error(`Failed to create event: ${error.message}`)
    }

    return data
  },

  /**
   * Atualizar evento
   */
  async updateEvent(eventId: string, userId: string, eventData: CalendarEventUpdate): Promise<CalendarEvent> {
    const supabase = createClient()
    
    const { data, error } = await supabase
      .from('calendar_events')
      .update({
        ...eventData,
        updated_at: new Date().toISOString()
      })
      .eq('id', eventId)
      .eq('user_id', userId)
      .select()
      .single()

    if (error) {
      console.error('Error updating calendar event:', error)
      throw new Error(`Failed to update event: ${error.message}`)
    }

    return data
  },

  /**
   * Deletar evento
   */
  async deleteEvent(eventId: string, userId: string): Promise<void> {
    const supabase = createClient()
    
    const { error } = await supabase
      .from('calendar_events')
      .delete()
      .eq('id', eventId)
      .eq('user_id', userId)

    if (error) {
      console.error('Error deleting calendar event:', error)
      throw new Error(`Failed to delete event: ${error.message}`)
    }
  },

  /**
   * Buscar estatísticas do calendário
   */
  async getCalendarStats(userId: string): Promise<CalendarStats> {
    const supabase = createClient()
    
    const now = new Date()
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    const weekStart = new Date(today)
    weekStart.setDate(today.getDate() - today.getDay())
    const weekEnd = new Date(weekStart)
    weekEnd.setDate(weekStart.getDate() + 7)
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1)
    const nextMonthStart = new Date(now.getFullYear(), now.getMonth() + 1, 1)
    const tomorrow = new Date(today)
    tomorrow.setDate(today.getDate() + 1)

    // Buscar todos os eventos do usuário
    const { data: allEvents, error: allError } = await supabase
      .from('calendar_events')
      .select('*')
      .eq('user_id', userId)

    if (allError) {
      console.error('Error fetching calendar stats:', allError)
      throw new Error(`Failed to fetch stats: ${allError.message}`)
    }

    const events = allEvents || []
    const toDate = (value: string) => new Date(value)

    const upcomingEvents = events.filter(event => {
      const eventDate = toDate(event.start_time)
      return eventDate > now && event.status !== 'cancelled'
    })

    const completedEvents = events.filter(event => event.status === 'completed')
    const cancelledEvents = events.filter(event => event.status === 'cancelled')

    const eventsToday = events.filter(event => {
      const eventDate = toDate(event.start_time)
      return eventDate >= today && eventDate < tomorrow
    })

    const eventsThisWeek = events.filter(event => {
      const eventDate = toDate(event.start_time)
      return eventDate >= weekStart && eventDate < weekEnd
    })

    const eventsThisMonth = events.filter(event => {
      const eventDate = toDate(event.start_time)
      return eventDate >= monthStart && eventDate < nextMonthStart
    })

    return {
      total_events: events.length,
      upcoming_events: upcomingEvents.length,
      completed_events: completedEvents.length,
      cancelled_events: cancelledEvents.length,
      events_today: eventsToday.length,
      events_this_week: eventsThisWeek.length,
      events_this_month: eventsThisMonth.length
    }
  },

  /**
   * Buscar eventos de hoje
   */
  async getTodayEvents(userId: string): Promise<CalendarEvent[]> {
    const today = new Date()
    const todayStr = today.toISOString().split('T')[0]
    
    return this.getEvents(userId, {
      start_date: `${todayStr}T00:00:00`,
      end_date: `${todayStr}T23:59:59`
    })
  },

  /**
   * Buscar eventos da semana
   */
  async getWeekEvents(userId: string): Promise<CalendarEvent[]> {
    const now = new Date()
    const weekStart = new Date(now)
    weekStart.setDate(now.getDate() - now.getDay())
    const weekEnd = new Date(weekStart)
    weekEnd.setDate(weekStart.getDate() + 6)
    
    return this.getEvents(userId, {
      start_date: weekStart.toISOString(),
      end_date: weekEnd.toISOString()
    })
  },

  /**
   * Buscar eventos do mês
   */
  async getMonthEvents(userId: string): Promise<CalendarEvent[]> {
    const now = new Date()
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1)
    const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0)
    
    return this.getEvents(userId, {
      start_date: monthStart.toISOString(),
      end_date: monthEnd.toISOString()
    })
  }
}
