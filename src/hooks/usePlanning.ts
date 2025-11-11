import { useState, useEffect } from 'react'
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs'

export interface Sprint {
  id: string
  title: string
  description?: string
  start_date: string
  end_date: string
  status: 'pending' | 'active' | 'completed' | 'cancelled'
  progress: number
  goal_id?: string
  sprint_tasks?: SprintTask[]
  sprint_metrics?: SprintMetric[]
  created_at: string
  updated_at: string
}

export interface SprintTask {
  id: string
  sprint_id: string
  title: string
  description?: string
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled'
  priority: 'low' | 'medium' | 'high' | 'urgent'
  estimated_time?: string
  due_date?: string
  completed_at?: string
  sort_order: number
}

export interface DailyTask {
  id: string
  title: string
  description?: string
  category: 'sales' | 'marketing' | 'admin' | 'follow_up' | 'prospecting' | 'general'
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled'
  priority: 'low' | 'medium' | 'high' | 'urgent'
  estimated_time?: string
  due_date: string
  completed_at?: string
}

export interface AIRecommendation {
  id: string
  type: 'optimization' | 'strategy' | 'automation' | 'timing' | 'pricing' | 'follow_up'
  title: string
  description: string
  impact: 'low' | 'medium' | 'high'
  effort: 'low' | 'medium' | 'high'
  estimated_improvement?: string
  status: 'pending' | 'applied' | 'dismissed'
  applied_at?: string
  created_at: string
}

export interface SprintMetric {
  id: string
  sprint_id: string
  metric_name: string
  target_value: number
  current_value: number
  unit: string
}

export function useSprints() {
  const [sprints, setSprints] = useState<Sprint[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchSprints = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/planning/sprints')
      if (!response.ok) {
        throw new Error('Failed to fetch sprints')
      }
      const data = await response.json()
      setSprints(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setLoading(false)
    }
  }

  const createSprint = async (sprintData: Partial<Sprint>) => {
    try {
      const response = await fetch('/api/planning/sprints', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(sprintData)
      })

      if (!response.ok) {
        throw new Error('Failed to create sprint')
      }

      const newSprint = await response.json()
      setSprints([newSprint, ...sprints])
      return newSprint
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
      throw err
    }
  }

  const updateSprint = async (id: string, updates: Partial<Sprint>) => {
    try {
      const response = await fetch(`/api/planning/sprints/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates)
      })

      if (!response.ok) {
        throw new Error('Failed to update sprint')
      }

      const updatedSprint = await response.json()
      setSprints(sprints.map(s => s.id === id ? updatedSprint : s))
      return updatedSprint
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
      throw err
    }
  }

  const deleteSprint = async (id: string) => {
    try {
      const response = await fetch(`/api/planning/sprints/${id}`, {
        method: 'DELETE'
      })

      if (!response.ok) {
        throw new Error('Failed to delete sprint')
      }

      setSprints(sprints.filter(s => s.id !== id))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
      throw err
    }
  }

  useEffect(() => {
    fetchSprints()
  }, [])

  return {
    sprints,
    loading,
    error,
    fetchSprints,
    createSprint,
    updateSprint,
    deleteSprint
  }
}

export function useTasks(type: 'sprint' | 'daily', sprintId?: string) {
  const [tasks, setTasks] = useState<SprintTask[] | DailyTask[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchTasks = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams({ type })
      if (sprintId) params.append('sprint_id', sprintId)

      const response = await fetch(`/api/planning/tasks?${params}`)
      if (!response.ok) {
        throw new Error('Failed to fetch tasks')
      }
      const data = await response.json()
      setTasks(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setLoading(false)
    }
  }

  const createTask = async (taskData: Partial<SprintTask | DailyTask>) => {
    try {
      const response = await fetch('/api/planning/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type, ...taskData })
      })

      if (!response.ok) {
        throw new Error('Failed to create task')
      }

      const newTask = await response.json()
      setTasks([...tasks, newTask])
      return newTask
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
      throw err
    }
  }

  const updateTask = async (id: string, updates: Partial<SprintTask | DailyTask>) => {
    try {
      const response = await fetch(`/api/planning/tasks/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type, ...updates })
      })

      if (!response.ok) {
        throw new Error('Failed to update task')
      }

      const updatedTask = await response.json()
      setTasks(tasks.map((t: any) => t.id === id ? updatedTask : t))
      return updatedTask
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
      throw err
    }
  }

  const deleteTask = async (id: string) => {
    try {
      const response = await fetch(`/api/planning/tasks/${id}?type=${type}`, {
        method: 'DELETE'
      })

      if (!response.ok) {
        throw new Error('Failed to delete task')
      }

      setTasks(tasks.filter((t: any) => t.id !== id))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
      throw err
    }
  }

  useEffect(() => {
    fetchTasks()
  }, [type, sprintId])

  return {
    tasks,
    loading,
    error,
    fetchTasks,
    createTask,
    updateTask,
    deleteTask
  }
}

export function useRecommendations() {
  const [recommendations, setRecommendations] = useState<AIRecommendation[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchRecommendations = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/planning/recommendations')
      if (!response.ok) {
        throw new Error('Failed to fetch recommendations')
      }
      const data = await response.json()
      setRecommendations(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setLoading(false)
    }
  }

  const applyRecommendation = async (id: string) => {
    try {
      const response = await fetch(`/api/planning/recommendations/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'applied' })
      })

      if (!response.ok) {
        throw new Error('Failed to apply recommendation')
      }

      const updated = await response.json()
      setRecommendations(prev => prev.map(r => r.id === id ? updated : r))
      return updated
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
      throw err
    }
  }

  const dismissRecommendation = async (id: string) => {
    try {
      const response = await fetch(`/api/planning/recommendations/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'dismissed' })
      })

      if (!response.ok) {
        throw new Error('Failed to dismiss recommendation')
      }

      const updated = await response.json()
      setRecommendations(prev => prev.map(r => r.id === id ? updated : r))
      return updated
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
      throw err
    }
  }

  useEffect(() => {
    fetchRecommendations()
  }, [])

  return {
    recommendations,
    loading,
    error,
    fetchRecommendations,
    applyRecommendation,
    dismissRecommendation
  }
}

export function usePlanningReset() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const resetPlanning = async () => {
    try {
      setLoading(true)
      setError(null)

      const response = await fetch('/api/planning/reset', {
        method: 'POST'
      })

      if (!response.ok) {
        const payload = await response.json().catch(() => ({}))
        throw new Error(payload?.error || 'Failed to reset planning data')
      }

      return true
    } catch (err) {
      const message = err instanceof Error ? err.message : 'An error occurred'
      setError(message)
      throw err
    } finally {
      setLoading(false)
    }
  }

  return {
    loading,
    error,
    resetPlanning
  }
}

