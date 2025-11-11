import { createClient } from '@/lib/supabase/client'

export interface LeadershipGroup {
  id: string
  name: string
  description: string
  leader_id: string
  leader_name: string
  leader_email: string
  max_agents: number
  color: string
  icon: string
  status: 'active' | 'inactive' | 'trial'
  created_at: string
  updated_at: string
  organization_id: string
}

export interface GroupAgent {
  id: string
  group_id: string
  user_id: string
  user_name: string
  user_email: string
  role: 'leader' | 'agent'
  joined_at: string
  performance: number
}

export interface GroupStats {
  total_groups: number
  active_groups: number
  total_agents: number
  average_performance: number
}

export class LeadershipGroupsService {
  private supabase = createClient()

  // Buscar todos os grupos de liderança
  async getGroups(organizationId: string): Promise<LeadershipGroup[]> {
    try {
      const { data, error } = await this.supabase
        .from('leadership_groups')
        .select(`
          id,
          name,
          description,
          leader_id,
          leader_name,
          leader_email,
          max_agents,
          color,
          icon,
          status,
          created_at,
          updated_at,
          organization_id
        `)
        .eq('organization_id', organizationId)
        .order('created_at', { ascending: false })

      if (error) throw error
      return data || []
    } catch (error) {
      console.error('Erro ao buscar grupos:', error)
      return []
    }
  }

  // Buscar um grupo específico
  async getGroup(groupId: string): Promise<LeadershipGroup | null> {
    try {
      const { data, error } = await this.supabase
        .from('leadership_groups')
        .select('*')
        .eq('id', groupId)
        .single()

      if (error) throw error
      return data
    } catch (error) {
      console.error('Erro ao buscar grupo:', error)
      return null
    }
  }

  // Criar novo grupo
  async createGroup(groupData: Omit<LeadershipGroup, 'id' | 'created_at' | 'updated_at'>): Promise<LeadershipGroup | null> {
    try {
      const { data, error } = await this.supabase
        .from('leadership_groups')
        .insert([groupData])
        .select()
        .single()

      if (error) throw error
      return data
    } catch (error) {
      console.error('Erro ao criar grupo:', error)
      return null
    }
  }

  // Atualizar grupo
  async updateGroup(groupId: string, updates: Partial<LeadershipGroup>): Promise<LeadershipGroup | null> {
    try {
      const { data, error } = await this.supabase
        .from('leadership_groups')
        .update(updates)
        .eq('id', groupId)
        .select()
        .single()

      if (error) throw error
      return data
    } catch (error) {
      console.error('Erro ao atualizar grupo:', error)
      return null
    }
  }

  // Deletar grupo
  async deleteGroup(groupId: string): Promise<boolean> {
    try {
      const { error } = await this.supabase
        .from('leadership_groups')
        .delete()
        .eq('id', groupId)

      if (error) throw error
      return true
    } catch (error) {
      console.error('Erro ao deletar grupo:', error)
      return false
    }
  }

  // Buscar agentes de um grupo
  async getGroupAgents(groupId: string): Promise<GroupAgent[]> {
    try {
      const { data, error } = await this.supabase
        .from('group_agents')
        .select(`
          id,
          group_id,
          user_id,
          user_name,
          user_email,
          role,
          joined_at,
          performance
        `)
        .eq('group_id', groupId)
        .order('joined_at', { ascending: false })

      if (error) throw error
      return data || []
    } catch (error) {
      console.error('Erro ao buscar agentes do grupo:', error)
      return []
    }
  }

  // Adicionar agente ao grupo
  async addAgentToGroup(groupId: string, userId: string, role: 'leader' | 'agent' = 'agent'): Promise<boolean> {
    try {
      // Buscar dados do usuário
      const { data: userData, error: userError } = await this.supabase
        .from('users')
        .select('name, email')
        .eq('id', userId)
        .single()

      if (userError) throw userError

      const { error } = await this.supabase
        .from('group_agents')
        .insert([{
          group_id: groupId,
          user_id: userId,
          user_name: userData.name,
          user_email: userData.email,
          role,
          performance: 0
        }])

      if (error) throw error
      return true
    } catch (error) {
      console.error('Erro ao adicionar agente ao grupo:', error)
      return false
    }
  }

  // Remover agente do grupo
  async removeAgentFromGroup(groupId: string, userId: string): Promise<boolean> {
    try {
      const { error } = await this.supabase
        .from('group_agents')
        .delete()
        .eq('group_id', groupId)
        .eq('user_id', userId)

      if (error) throw error
      return true
    } catch (error) {
      console.error('Erro ao remover agente do grupo:', error)
      return false
    }
  }

  // Buscar estatísticas dos grupos
  async getGroupStats(organizationId: string): Promise<GroupStats> {
    try {
      const { data: groups, error: groupsError } = await this.supabase
        .from('leadership_groups')
        .select('id, status')
        .eq('organization_id', organizationId)

      if (groupsError) throw groupsError

      const { data: agents, error: agentsError } = await this.supabase
        .from('group_agents')
        .select('performance')
        .in('group_id', groups?.map(g => g.id) || [])

      if (agentsError) throw agentsError

      const totalGroups = groups?.length || 0
      const activeGroups = groups?.filter(g => g.status === 'active').length || 0
      const totalAgents = agents?.length || 0
      const averagePerformance = agents?.length > 0 
        ? agents.reduce((sum, agent) => sum + (agent.performance || 0), 0) / agents.length 
        : 0

      return {
        total_groups: totalGroups,
        active_groups: activeGroups,
        total_agents: totalAgents,
        average_performance: Math.round(averagePerformance)
      }
    } catch (error) {
      console.error('Erro ao buscar estatísticas dos grupos:', error)
      return {
        total_groups: 0,
        active_groups: 0,
        total_agents: 0,
        average_performance: 0
      }
    }
  }

  // Buscar usuários disponíveis para adicionar ao grupo
  async getAvailableUsers(organizationId: string, groupId?: string): Promise<any[]> {
    try {
      let query = this.supabase
        .from('users')
        .select('id, name, email, role')
        .eq('organization_id', organizationId)
        .eq('role', 'CORRETOR')

      if (groupId) {
        // Excluir usuários que já estão no grupo
        const { data: existingAgents } = await this.supabase
          .from('group_agents')
          .select('user_id')
          .eq('group_id', groupId)

        if (existingAgents?.length > 0) {
          query = query.not('id', 'in', `(${existingAgents.map(a => a.user_id).join(',')})`)
        }
      }

      const { data, error } = await query

      if (error) throw error
      return data || []
    } catch (error) {
      console.error('Erro ao buscar usuários disponíveis:', error)
      return []
    }
  }
}

export const leadershipGroupsService = new LeadershipGroupsService()
