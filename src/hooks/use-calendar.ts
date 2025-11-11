/**
 * Calendar Hook
 * 
 * Hook para gerenciar eventos de calendário
 */

import { useState, useEffect } from 'react'
import { useAuthSimple } from './use-auth-simple'
import { calendarService, CalendarEvent, CalendarEventCreate, CalendarEventUpdate, CalendarStats } from '@/lib/supabase/calendar'

export function useCalendar() {
  const { user, loading: authLoading } = useAuthSimple()
  const [events, setEvents] = useState<CalendarEvent[]>([])
  const [stats, setStats] = useState<CalendarStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const sortEvents = (list: CalendarEvent[]) =>
    [...list].sort((a, b) => new Date(a.start_time).getTime() - new Date(b.start_time).getTime())

  // Buscar eventos
  const fetchEvents = async (filters?: {
    start_date?: string
    end_date?: string
    event_type?: string
    status?: string
    priority?: string
  }) => {
    if (!user?.id) return

    try {
      setLoading(true)
      setError(null)
      
      const eventsData = await calendarService.getEvents(user.id, filters)
      setEvents(sortEvents(eventsData))
    } catch (err: any) {
      console.error('Error fetching events:', err)
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  // Buscar estatísticas
  const fetchStats = async () => {
    if (!user?.id) return

    try {
      const statsData = await calendarService.getCalendarStats(user.id)
      setStats(statsData)
    } catch (err: any) {
      console.error('Error fetching stats:', err)
    }
  }

  // Criar evento
  const createEvent = async (eventData: CalendarEventCreate): Promise<CalendarEvent> => {
    if (!user?.id) throw new Error('User not authenticated')

    try {
      const newEvent = await calendarService.createEvent(user.id, eventData)
      setEvents(prev => sortEvents([...prev, newEvent]))
      await fetchStats() // Atualizar estatísticas
      setError(null)
      return newEvent
    } catch (err: any) {
      console.error('Error creating event:', err)
      setError(err.message)
      throw err
    }
  }

  // Atualizar evento
  const updateEvent = async (eventId: string, eventData: CalendarEventUpdate): Promise<CalendarEvent> => {
    if (!user?.id) throw new Error('User not authenticated')

    try {
      const updatedEvent = await calendarService.updateEvent(eventId, user.id, eventData)
      setEvents(prev => sortEvents(prev.map(event => 
        event.id === eventId ? updatedEvent : event
      )))
      await fetchStats() // Atualizar estatísticas
      setError(null)
      return updatedEvent
    } catch (err: any) {
      console.error('Error updating event:', err)
      setError(err.message)
      throw err
    }
  }

  // Deletar evento
  const deleteEvent = async (eventId: string): Promise<void> => {
    if (!user?.id) throw new Error('User not authenticated')

    try {
      await calendarService.deleteEvent(eventId, user.id)
      setEvents(prev => sortEvents(prev.filter(event => event.id !== eventId)))
      await fetchStats() // Atualizar estatísticas
      setError(null)
    } catch (err: any) {
      console.error('Error deleting event:', err)
      setError(err.message)
      throw err
    }
  }

  // Buscar eventos de hoje
  const fetchTodayEvents = async () => {
    if (!user?.id) return

    try {
      const todayEvents = await calendarService.getTodayEvents(user.id)
      return todayEvents
    } catch (err: any) {
      console.error('Error fetching today events:', err)
      setError(err.message)
      return []
    }
  }

  // Buscar eventos da semana
  const fetchWeekEvents = async () => {
    if (!user?.id) return

    try {
      const weekEvents = await calendarService.getWeekEvents(user.id)
      return weekEvents
    } catch (err: any) {
      console.error('Error fetching week events:', err)
      setError(err.message)
      return []
    }
  }

  // Buscar eventos do mês
  const fetchMonthEvents = async () => {
    if (!user?.id) return

    try {
      const monthEvents = await calendarService.getMonthEvents(user.id)
      return monthEvents
    } catch (err: any) {
      console.error('Error fetching month events:', err)
      setError(err.message)
      return []
    }
  }

  // Carregar dados iniciais
  useEffect(() => {
    if (!authLoading && user?.id) {
      fetchEvents()
      fetchStats()
    } else if (!authLoading && !user?.id) {
      setLoading(false)
    }
  }, [authLoading, user?.id])

  return {
    events,
    stats,
    loading,
    error,
    fetchEvents,
    fetchStats,
    createEvent,
    updateEvent,
    deleteEvent,
    fetchTodayEvents,
    fetchWeekEvents,
    fetchMonthEvents
  }
}
