import { createClient } from '@/lib/supabase/client'

export interface SupportTicket {
  id: string
  user_id: string
  user_email: string
  user_name: string
  subject: string
  description: string
  status: 'open' | 'in_progress' | 'resolved' | 'closed'
  priority: 'low' | 'medium' | 'high' | 'urgent'
  category: 'technical' | 'billing' | 'feature_request' | 'bug_report' | 'general'
  version: 'corretor' | 'imobiliaria' | 'broker' | 'admin'
  assigned_to?: string
  assigned_name?: string
  created_at: string
  updated_at: string
  resolved_at?: string
  chatbot_attempts: number
  chatbot_responses: string[]
  human_responses: string[]
  tags: string[]
  organization_id: string
  sla_deadline?: string
  satisfaction_rating?: number
  satisfaction_feedback?: string
}

export interface SupportStats {
  total_tickets: number
  open_tickets: number
  in_progress_tickets: number
  resolved_tickets: number
  closed_tickets: number
  average_resolution_time: number
  satisfaction_score: number
  chatbot_success_rate: number
}

export interface ChatbotConfig {
  id: string
  is_active: boolean
  welcome_message: string
  fallback_message: string
  max_attempts: number
  escalation_threshold: number
  knowledge_base_enabled: boolean
  ai_model: string
  response_templates: string[]
  created_at: string
  updated_at: string
}

export interface KnowledgeBase {
  id: string
  title: string
  content: string
  category: string
  tags: string[]
  is_published: boolean
  view_count: number
  helpful_count: number
  created_at: string
  updated_at: string
  author_id: string
  author_name: string
}

export class SupportService {
  private supabase = createClient()

  // === TICKETS ===

  // Buscar todos os tickets
  async getTickets(filters?: {
    status?: string
    priority?: string
    category?: string
    assigned_to?: string
    organization_id?: string
  }): Promise<SupportTicket[]> {
    try {
      let query = this.supabase
        .from('support_tickets')
        .select('*')
        .order('created_at', { ascending: false })

      if (filters?.status && filters.status !== 'all') {
        query = query.eq('status', filters.status)
      }
      if (filters?.priority && filters.priority !== 'all') {
        query = query.eq('priority', filters.priority)
      }
      if (filters?.category && filters.category !== 'all') {
        query = query.eq('category', filters.category)
      }
      if (filters?.assigned_to) {
        query = query.eq('assigned_to', filters.assigned_to)
      }
      if (filters?.organization_id) {
        query = query.eq('organization_id', filters.organization_id)
      }

      const { data, error } = await query

      if (error) throw error
      return data || []
    } catch (error) {
      console.error('Erro ao buscar tickets:', error)
      return []
    }
  }

  // Buscar um ticket específico
  async getTicket(ticketId: string): Promise<SupportTicket | null> {
    try {
      const { data, error } = await this.supabase
        .from('support_tickets')
        .select('*')
        .eq('id', ticketId)
        .single()

      if (error) throw error
      return data
    } catch (error) {
      console.error('Erro ao buscar ticket:', error)
      return null
    }
  }

  // Criar novo ticket
  async createTicket(ticketData: Omit<SupportTicket, 'id' | 'created_at' | 'updated_at'>): Promise<SupportTicket | null> {
    try {
      const { data, error } = await this.supabase
        .from('support_tickets')
        .insert([ticketData])
        .select()
        .single()

      if (error) throw error
      return data
    } catch (error) {
      console.error('Erro ao criar ticket:', error)
      return null
    }
  }

  // Atualizar ticket
  async updateTicket(ticketId: string, updates: Partial<SupportTicket>): Promise<SupportTicket | null> {
    try {
      const { data, error } = await this.supabase
        .from('support_tickets')
        .update(updates)
        .eq('id', ticketId)
        .select()
        .single()

      if (error) throw error
      return data
    } catch (error) {
      console.error('Erro ao atualizar ticket:', error)
      return null
    }
  }

  // Adicionar resposta humana
  async addHumanResponse(ticketId: string, response: string, responderId: string, responderName: string): Promise<boolean> {
    try {
      const ticket = await this.getTicket(ticketId)
      if (!ticket) return false

      const updatedResponses = [...ticket.human_responses, response]
      
      const { error } = await this.supabase
        .from('support_tickets')
        .update({ 
          human_responses: updatedResponses,
          status: 'in_progress'
        })
        .eq('id', ticketId)

      if (error) throw error
      return true
    } catch (error) {
      console.error('Erro ao adicionar resposta:', error)
      return false
    }
  }

  // Resolver ticket
  async resolveTicket(ticketId: string, resolution: string, resolverId: string, resolverName: string): Promise<boolean> {
    try {
      const ticket = await this.getTicket(ticketId)
      if (!ticket) return false

      const updatedResponses = [...ticket.human_responses, resolution]
      
      const { error } = await this.supabase
        .from('support_tickets')
        .update({ 
          human_responses: updatedResponses,
          status: 'resolved',
          resolved_at: new Date().toISOString()
        })
        .eq('id', ticketId)

      if (error) throw error
      return true
    } catch (error) {
      console.error('Erro ao resolver ticket:', error)
      return false
    }
  }

  // === ESTATÍSTICAS ===

  // Buscar estatísticas de suporte
  async getSupportStats(organizationId?: string): Promise<SupportStats> {
    try {
      let query = this.supabase
        .from('support_tickets')
        .select('status, priority, created_at, resolved_at, satisfaction_rating, chatbot_attempts')

      if (organizationId) {
        query = query.eq('organization_id', organizationId)
      }

      const { data, error } = await query

      if (error) throw error

      const tickets = data || []
      const totalTickets = tickets.length
      const openTickets = tickets.filter(t => t.status === 'open').length
      const inProgressTickets = tickets.filter(t => t.status === 'in_progress').length
      const resolvedTickets = tickets.filter(t => t.status === 'resolved').length
      const closedTickets = tickets.filter(t => t.status === 'closed').length

      // Calcular tempo médio de resolução
      const resolvedTicketsWithTime = tickets.filter(t => t.status === 'resolved' && t.resolved_at)
      const averageResolutionTime = resolvedTicketsWithTime.length > 0 
        ? resolvedTicketsWithTime.reduce((sum, ticket) => {
            const created = new Date(ticket.created_at).getTime()
            const resolved = new Date(ticket.resolved_at!).getTime()
            return sum + (resolved - created)
          }, 0) / resolvedTicketsWithTime.length / (1000 * 60 * 60) // em horas
        : 0

      // Calcular score de satisfação
      const ratings = tickets.filter(t => t.satisfaction_rating).map(t => t.satisfaction_rating!)
      const satisfactionScore = ratings.length > 0 
        ? ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length 
        : 0

      // Calcular taxa de sucesso do chatbot
      const chatbotAttempts = tickets.reduce((sum, ticket) => sum + (ticket.chatbot_attempts || 0), 0)
      const chatbotSuccessRate = totalTickets > 0 ? (chatbotAttempts / totalTickets) * 100 : 0

      return {
        total_tickets: totalTickets,
        open_tickets: openTickets,
        in_progress_tickets: inProgressTickets,
        resolved_tickets: resolvedTickets,
        closed_tickets: closedTickets,
        average_resolution_time: Math.round(averageResolutionTime * 100) / 100,
        satisfaction_score: Math.round(satisfactionScore * 100) / 100,
        chatbot_success_rate: Math.round(chatbotSuccessRate * 100) / 100
      }
    } catch (error) {
      console.error('Erro ao buscar estatísticas:', error)
      return {
        total_tickets: 0,
        open_tickets: 0,
        in_progress_tickets: 0,
        resolved_tickets: 0,
        closed_tickets: 0,
        average_resolution_time: 0,
        satisfaction_score: 0,
        chatbot_success_rate: 0
      }
    }
  }

  // === CHATBOT ===

  // Buscar configuração do chatbot
  async getChatbotConfig(): Promise<ChatbotConfig | null> {
    try {
      const { data, error } = await this.supabase
        .from('chatbot_config')
        .select('*')
        .single()

      if (error) throw error
      return data
    } catch (error) {
      console.error('Erro ao buscar configuração do chatbot:', error)
      return null
    }
  }

  // Atualizar configuração do chatbot
  async updateChatbotConfig(config: Partial<ChatbotConfig>): Promise<ChatbotConfig | null> {
    try {
      const { data, error } = await this.supabase
        .from('chatbot_config')
        .upsert([config])
        .select()
        .single()

      if (error) throw error
      return data
    } catch (error) {
      console.error('Erro ao atualizar configuração do chatbot:', error)
      return null
    }
  }

  // === BASE DE CONHECIMENTO ===

  // Buscar artigos da base de conhecimento
  async getKnowledgeBase(filters?: {
    category?: string
    is_published?: boolean
    search?: string
  }): Promise<KnowledgeBase[]> {
    try {
      let query = this.supabase
        .from('knowledge_base')
        .select('*')
        .order('created_at', { ascending: false })

      if (filters?.category && filters.category !== 'all') {
        query = query.eq('category', filters.category)
      }
      if (filters?.is_published !== undefined) {
        query = query.eq('is_published', filters.is_published)
      }
      if (filters?.search) {
        query = query.or(`title.ilike.%${filters.search}%,content.ilike.%${filters.search}%`)
      }

      const { data, error } = await query

      if (error) throw error
      return data || []
    } catch (error) {
      console.error('Erro ao buscar base de conhecimento:', error)
      return []
    }
  }

  // Criar artigo na base de conhecimento
  async createKnowledgeArticle(article: Omit<KnowledgeBase, 'id' | 'created_at' | 'updated_at'>): Promise<KnowledgeBase | null> {
    try {
      const { data, error } = await this.supabase
        .from('knowledge_base')
        .insert([article])
        .select()
        .single()

      if (error) throw error
      return data
    } catch (error) {
      console.error('Erro ao criar artigo:', error)
      return null
    }
  }

  // Atualizar artigo
  async updateKnowledgeArticle(articleId: string, updates: Partial<KnowledgeBase>): Promise<KnowledgeBase | null> {
    try {
      const { data, error } = await this.supabase
        .from('knowledge_base')
        .update(updates)
        .eq('id', articleId)
        .select()
        .single()

      if (error) throw error
      return data
    } catch (error) {
      console.error('Erro ao atualizar artigo:', error)
      return null
    }
  }

  // Deletar artigo
  async deleteKnowledgeArticle(articleId: string): Promise<boolean> {
    try {
      const { error } = await this.supabase
        .from('knowledge_base')
        .delete()
        .eq('id', articleId)

      if (error) throw error
      return true
    } catch (error) {
      console.error('Erro ao deletar artigo:', error)
      return false
    }
  }
}

export const supportService = new SupportService()
