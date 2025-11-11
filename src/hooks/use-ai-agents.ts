'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { AIAgent, AIAgentTraining, AIAgentIntention, AIAgentIntegration, AIAgentChannel } from '@/types/ai-agent'

export function useAIAgents() {
  const [agents, setAgents] = useState<AIAgent[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const supabase = createClient()

  useEffect(() => {
    fetchAgents()
  }, [])

  const fetchAgents = async () => {
    try {
      setLoading(true)
      setError(null)

      const { data: { session } } = await supabase.auth.getSession()
      if (!session?.user) {
        setError('Usuário não autenticado')
        return
      }

      const { data, error } = await supabase
        .from('ai_agents')
        .select('*')
        .eq('user_id', session.user.id)
        .eq('is_active', true)
        .order('created_at', { ascending: false })

      if (error) {
        setError(error.message)
        return
      }

      setAgents(data || [])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro desconhecido')
    } finally {
      setLoading(false)
    }
  }

  const createAgent = async (agentData: Partial<AIAgent>) => {
    try {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session?.user) {
        throw new Error('Usuário não autenticado')
      }

      const { data, error } = await supabase
        .from('ai_agents')
        .insert({
          ...agentData,
          user_id: session.user.id,
          organization_id: session.user.id, // For now, using user_id as org_id
          created_by: session.user.id,
          updated_by: session.user.id,
        })
        .select()
        .single()

      if (error) {
        throw new Error(error.message)
      }

      setAgents(prev => [data, ...prev])
      return data
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao criar agente')
      throw err
    }
  }

  const updateAgent = async (agentId: string, updates: Partial<AIAgent>) => {
    try {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session?.user) {
        throw new Error('Usuário não autenticado')
      }

      const { data, error } = await supabase
        .from('ai_agents')
        .update({
          ...updates,
          updated_by: session.user.id,
        })
        .eq('id', agentId)
        .eq('user_id', session.user.id)
        .select()
        .single()

      if (error) {
        throw new Error(error.message)
      }

      setAgents(prev => prev.map(agent => agent.id === agentId ? data : agent))
      return data
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao atualizar agente')
      throw err
    }
  }

  const deleteAgent = async (agentId: string) => {
    try {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session?.user) {
        throw new Error('Usuário não autenticado')
      }
      const response = await fetch(`/api/ai-agents/${agentId}/teardown`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        }
      })

      const result = await response.json().catch(() => ({}))

      if (!response.ok || result?.ok === false) {
        throw new Error(result?.error || 'Erro ao desligar agente')
      }

      setAgents(prev => prev.filter(agent => agent.id !== agentId))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao deletar agente')
      throw err
    }
  }

  const getAgent = (agentId: string) => {
    return agents.find(agent => agent.id === agentId)
  }

  return {
    agents,
    loading,
    error,
    fetchAgents,
    createAgent,
    updateAgent,
    deleteAgent,
    getAgent,
  }
}

export function useAIAgent(agentId: string) {
  const [agent, setAgent] = useState<AIAgent | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const supabase = createClient()

  useEffect(() => {
    if (agentId) {
      fetchAgent(agentId)
    }
  }, [agentId])

  const fetchAgent = async (id: string) => {
    try {
      setLoading(true)
      setError(null)

      const { data: { session } } = await supabase.auth.getSession()
      if (!session?.user) {
        setError('Usuário não autenticado')
        return
      }

      const { data, error } = await supabase
        .from('ai_agents')
        .select('*')
        .eq('id', id)
        .eq('user_id', session.user.id)
        .single()

      if (error) {
        setError(error.message)
        return
      }

      setAgent(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro desconhecido')
    } finally {
      setLoading(false)
    }
  }

  const updateAgent = async (updates: Partial<AIAgent>) => {
    if (!agent) return

    try {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session?.user) {
        throw new Error('Usuário não autenticado')
      }

      const { data, error } = await supabase
        .from('ai_agents')
        .update({
          ...updates,
          updated_by: session.user.id,
        })
        .eq('id', agent.id)
        .eq('user_id', session.user.id)
        .select()
        .single()

      if (error) {
        throw new Error(error.message)
      }

      setAgent(data)
      return data
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao atualizar agente')
      throw err
    }
  }

  return {
    agent,
    loading,
    error,
    updateAgent,
    refetch: () => fetchAgent(agentId),
  }
}

export function useAIAgentTrainings(agentId: string) {
  const [trainings, setTrainings] = useState<AIAgentTraining[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const supabase = createClient()

  useEffect(() => {
    if (agentId) {
      fetchTrainings()
    }
  }, [agentId])

  const fetchTrainings = async () => {
    try {
      setLoading(true)
      setError(null)

      const { data, error } = await supabase
        .from('ai_agent_trainings')
        .select('*')
        .eq('agent_id', agentId)
        .order('created_at', { ascending: false })

      if (error) {
        setError(error.message)
        return
      }

      setTrainings(data || [])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro desconhecido')
    } finally {
      setLoading(false)
    }
  }

  const createTraining = async (trainingData: Partial<AIAgentTraining>) => {
    try {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session?.user) {
        throw new Error('Usuário não autenticado')
      }

      const { data, error } = await supabase
        .from('ai_agent_trainings')
        .insert({
          ...trainingData,
          agent_id: agentId,
          created_by: session.user.id,
        })
        .select()
        .single()

      if (error) {
        throw new Error(error.message)
      }

      setTrainings(prev => [data, ...prev])
      return data
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao criar treinamento')
      throw err
    }
  }

  const deleteTraining = async (trainingId: string) => {
    try {
      const { error } = await supabase
        .from('ai_agent_trainings')
        .delete()
        .eq('id', trainingId)

      if (error) {
        throw new Error(error.message)
      }

      setTrainings(prev => prev.filter(training => training.id !== trainingId))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao deletar treinamento')
      throw err
    }
  }

  return {
    trainings,
    loading,
    error,
    createTraining,
    deleteTraining,
    refetch: fetchTrainings,
  }
}

export function useAIAgentChannels(agentId: string) {
  const [channels, setChannels] = useState<AIAgentChannel[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const supabase = createClient()

  useEffect(() => {
    if (agentId) {
      fetchChannels()
    }
  }, [agentId])

  const fetchChannels = async () => {
    try {
      setLoading(true)
      setError(null)

      const { data, error } = await supabase
        .from('ai_agent_channels')
        .select('*')
        .eq('agent_id', agentId)

      if (error) {
        setError(error.message)
        return
      }

      setChannels(data || [])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro desconhecido')
    } finally {
      setLoading(false)
    }
  }

  const toggleChannel = async (channelType: string, isActive: boolean) => {
    try {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session?.user) {
        throw new Error('Usuário não autenticado')
      }

      if (isActive) {
        // Deactivate channel
        const { error } = await supabase
          .from('ai_agent_channels')
          .update({ is_active: false })
          .eq('agent_id', agentId)
          .eq('channel_type', channelType)

        if (error) {
          throw new Error(error.message)
        }
      } else {
        // Activate channel
        // First, check if channel already exists
        const { data: existingChannel, error: checkError } = await supabase
          .from('ai_agent_channels')
          .select('id')
          .eq('agent_id', agentId)
          .eq('channel_type', channelType)
          .single()

        if (checkError && checkError.code !== 'PGRST116') {
          throw new Error(checkError.message)
        }

        let error
        if (existingChannel) {
          // Update existing channel
          const { error: updateError } = await supabase
            .from('ai_agent_channels')
            .update({
              is_active: true,
              updated_by: session.user.id,
              updated_at: new Date().toISOString(),
            })
            .eq('id', existingChannel.id)
          error = updateError
        } else {
          // Insert new channel
          const { error: insertError } = await supabase
            .from('ai_agent_channels')
            .insert({
              agent_id: agentId,
              channel_type: channelType,
              is_active: true,
              created_by: session.user.id,
              updated_by: session.user.id,
            })
          error = insertError
        }

        if (error) {
          throw new Error(error.message)
        }
      }

      fetchChannels()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao alterar canal')
      throw err
    }
  }

  return {
    channels,
    loading,
    error,
    toggleChannel,
    refetch: fetchChannels,
  }
}
