import { useState, useEffect } from 'react'
import { leadershipGroupsService, LeadershipGroup, GroupAgent, GroupStats } from '@/lib/supabase/groups'
import { useAuthSimple } from '@/hooks/use-auth-simple'

export function useLeadershipGroups() {
  const { user } = useAuthSimple()
  const [groups, setGroups] = useState<LeadershipGroup[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchGroups = async () => {
    if (!user?.organization_id) return

    try {
      setLoading(true)
      setError(null)
      const data = await leadershipGroupsService.getGroups(user.organization_id)
      setGroups(data)
    } catch (err) {
      setError('Erro ao carregar grupos')
      console.error('Erro ao buscar grupos:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchGroups()
  }, [user?.organization_id])

  const createGroup = async (groupData: Omit<LeadershipGroup, 'id' | 'created_at' | 'updated_at'>) => {
    if (!user?.organization_id) return null

    try {
      const newGroup = await leadershipGroupsService.createGroup({
        ...groupData,
        organization_id: user.organization_id
      })
      
      if (newGroup) {
        setGroups(prev => [newGroup, ...prev])
      }
      
      return newGroup
    } catch (err) {
      setError('Erro ao criar grupo')
      console.error('Erro ao criar grupo:', err)
      return null
    }
  }

  const updateGroup = async (groupId: string, updates: Partial<LeadershipGroup>) => {
    try {
      const updatedGroup = await leadershipGroupsService.updateGroup(groupId, updates)
      
      if (updatedGroup) {
        setGroups(prev => prev.map(group => 
          group.id === groupId ? updatedGroup : group
        ))
      }
      
      return updatedGroup
    } catch (err) {
      setError('Erro ao atualizar grupo')
      console.error('Erro ao atualizar grupo:', err)
      return null
    }
  }

  const deleteGroup = async (groupId: string) => {
    try {
      const success = await leadershipGroupsService.deleteGroup(groupId)
      
      if (success) {
        setGroups(prev => prev.filter(group => group.id !== groupId))
      }
      
      return success
    } catch (err) {
      setError('Erro ao deletar grupo')
      console.error('Erro ao deletar grupo:', err)
      return false
    }
  }

  return {
    groups,
    loading,
    error,
    fetchGroups,
    createGroup,
    updateGroup,
    deleteGroup
  }
}

export function useGroupAgents(groupId: string) {
  const [agents, setAgents] = useState<GroupAgent[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchAgents = async () => {
    try {
      setLoading(true)
      setError(null)
      const data = await leadershipGroupsService.getGroupAgents(groupId)
      setAgents(data)
    } catch (err) {
      setError('Erro ao carregar agentes')
      console.error('Erro ao buscar agentes:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (groupId) {
      fetchAgents()
    }
  }, [groupId])

  const addAgent = async (userId: string, role: 'leader' | 'agent' = 'agent') => {
    try {
      const success = await leadershipGroupsService.addAgentToGroup(groupId, userId, role)
      
      if (success) {
        fetchAgents() // Recarregar agentes
      }
      
      return success
    } catch (err) {
      setError('Erro ao adicionar agente')
      console.error('Erro ao adicionar agente:', err)
      return false
    }
  }

  const removeAgent = async (userId: string) => {
    try {
      const success = await leadershipGroupsService.removeAgentFromGroup(groupId, userId)
      
      if (success) {
        fetchAgents() // Recarregar agentes
      }
      
      return success
    } catch (err) {
      setError('Erro ao remover agente')
      console.error('Erro ao remover agente:', err)
      return false
    }
  }

  return {
    agents,
    loading,
    error,
    fetchAgents,
    addAgent,
    removeAgent
  }
}

export function useGroupStats() {
  const { user } = useAuthSimple()
  const [stats, setStats] = useState<GroupStats>({
    total_groups: 0,
    active_groups: 0,
    total_agents: 0,
    average_performance: 0
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchStats = async () => {
    if (!user?.organization_id) return

    try {
      setLoading(true)
      setError(null)
      const data = await leadershipGroupsService.getGroupStats(user.organization_id)
      setStats(data)
    } catch (err) {
      setError('Erro ao carregar estatísticas')
      console.error('Erro ao buscar estatísticas:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchStats()
  }, [user?.organization_id])

  return {
    stats,
    loading,
    error,
    fetchStats
  }
}

export function useAvailableUsers(groupId?: string) {
  const { user } = useAuthSimple()
  const [users, setUsers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchUsers = async () => {
    if (!user?.organization_id) return

    try {
      setLoading(true)
      setError(null)
      const data = await leadershipGroupsService.getAvailableUsers(user.organization_id, groupId)
      setUsers(data)
    } catch (err) {
      setError('Erro ao carregar usuários')
      console.error('Erro ao buscar usuários:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchUsers()
  }, [user?.organization_id, groupId])

  return {
    users,
    loading,
    error,
    fetchUsers
  }
}
