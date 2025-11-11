'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'

export interface Reminder {
  id: string
  lead_id: string
  lead_name: string
  type: 'call' | 'email' | 'meeting' | 'follow_up' | 'proposal'
  title: string
  description: string
  due_date: string
  completed: boolean
  priority: 'low' | 'medium' | 'high'
  created_at: string
  updated_at: string
}

export function useReminders() {
  const [reminders, setReminders] = useState<Reminder[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchReminders = async () => {
    try {
      setLoading(true)
      setError(null)

      // ✅ Criar instância do cliente
      const supabase = createClient()

      // Buscar lembretes dos próximos 30 dias
      const thirtyDaysFromNow = new Date()
      thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30)

      const { data, error: fetchError } = await supabase
        .from('reminders')
        .select(`
          *,
          lead:leads(
            id,
            contact:contacts(name)
          )
        `)
        .lte('due_date', thirtyDaysFromNow.toISOString())
        .order('due_date', { ascending: true })

      if (fetchError) throw fetchError

      const formattedReminders = data?.map(reminder => ({
        ...reminder,
        lead_name: reminder.lead?.contact?.name || 'Lead desconhecido'
      })) || []

      setReminders(formattedReminders)
    } catch (err) {
      console.error('Erro ao buscar lembretes:', err)
      setError(err instanceof Error ? err.message : 'Erro desconhecido')
    } finally {
      setLoading(false)
    }
  }

  const createReminder = async (reminderData: {
    lead_id: string
    type: string
    title: string
    description: string
    due_date: string
    priority: string
  }) => {
    try {
      const supabase = createClient()
      const { data, error } = await supabase
        .from('reminders')
        .insert({
          lead_id: reminderData.lead_id,
          type: reminderData.type,
          title: reminderData.title,
          description: reminderData.description,
          due_date: reminderData.due_date,
          priority: reminderData.priority,
          completed: false
        })
        .select()
        .single()

      if (error) throw error

      await fetchReminders()
      return data
    } catch (err) {
      console.error('Erro ao criar lembrete:', err)
      throw err
    }
  }

  const updateReminder = async (reminderId: string, updates: Partial<Reminder>) => {
    try {
      const supabase = createClient()
      const { error } = await supabase
        .from('reminders')
        .update({
          ...updates,
          updated_at: new Date().toISOString()
        })
        .eq('id', reminderId)

      if (error) throw error

      await fetchReminders()
    } catch (err) {
      console.error('Erro ao atualizar lembrete:', err)
      throw err
    }
  }

  const deleteReminder = async (reminderId: string) => {
    try {
      const supabase = createClient()
      const { error } = await supabase
        .from('reminders')
        .delete()
        .eq('id', reminderId)

      if (error) throw error

      await fetchReminders()
    } catch (err) {
      console.error('Erro ao deletar lembrete:', err)
      throw err
    }
  }

  const markAsCompleted = async (reminderId: string) => {
    await updateReminder(reminderId, { completed: true })
  }

  const getUpcomingReminders = () => {
    const now = new Date()
    const tomorrow = new Date(now)
    tomorrow.setDate(tomorrow.getDate() + 1)

    return reminders.filter(reminder => {
      const dueDate = new Date(reminder.due_date)
      return dueDate <= tomorrow && !reminder.completed
    })
  }

  const getOverdueReminders = () => {
    const now = new Date()
    return reminders.filter(reminder => {
      const dueDate = new Date(reminder.due_date)
      return dueDate < now && !reminder.completed
    })
  }

  const getTodaysReminders = () => {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)

    return reminders.filter(reminder => {
      const dueDate = new Date(reminder.due_date)
      return dueDate >= today && dueDate < tomorrow && !reminder.completed
    })
  }

  useEffect(() => {
    fetchReminders()
  }, [])

  return {
    reminders,
    loading,
    error,
    createReminder,
    updateReminder,
    deleteReminder,
    markAsCompleted,
    getUpcomingReminders,
    getOverdueReminders,
    getTodaysReminders,
    refetch: fetchReminders
  }
}
