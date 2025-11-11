import { useState, useEffect } from 'react'
import { supportService, SupportTicket, SupportStats, ChatbotConfig, KnowledgeBase } from '@/lib/supabase/support'
import { useAuthSimple } from '@/hooks/use-auth-simple'

export function useSupportTickets(filters?: {
  status?: string
  priority?: string
  category?: string
  assigned_to?: string
}) {
  const { user } = useAuthSimple()
  const [tickets, setTickets] = useState<SupportTicket[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchTickets = async () => {
    try {
      setLoading(true)
      setError(null)
      const data = await supportService.getTickets({
        ...filters,
        organization_id: user?.organization_id
      })
      setTickets(data)
    } catch (err) {
      setError('Erro ao carregar tickets')
      console.error('Erro ao buscar tickets:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchTickets()
  }, [user?.organization_id, filters?.status, filters?.priority, filters?.category])

  const createTicket = async (ticketData: Omit<SupportTicket, 'id' | 'created_at' | 'updated_at'>) => {
    try {
      const newTicket = await supportService.createTicket({
        ...ticketData,
        organization_id: user?.organization_id || ''
      })
      
      if (newTicket) {
        setTickets(prev => [newTicket, ...prev])
      }
      
      return newTicket
    } catch (err) {
      setError('Erro ao criar ticket')
      console.error('Erro ao criar ticket:', err)
      return null
    }
  }

  const updateTicket = async (ticketId: string, updates: Partial<SupportTicket>) => {
    try {
      const updatedTicket = await supportService.updateTicket(ticketId, updates)
      
      if (updatedTicket) {
        setTickets(prev => prev.map(ticket => 
          ticket.id === ticketId ? updatedTicket : ticket
        ))
      }
      
      return updatedTicket
    } catch (err) {
      setError('Erro ao atualizar ticket')
      console.error('Erro ao atualizar ticket:', err)
      return null
    }
  }

  const addResponse = async (ticketId: string, response: string, responderId: string, responderName: string) => {
    try {
      const success = await supportService.addHumanResponse(ticketId, response, responderId, responderName)
      
      if (success) {
        fetchTickets() // Recarregar tickets
      }
      
      return success
    } catch (err) {
      setError('Erro ao adicionar resposta')
      console.error('Erro ao adicionar resposta:', err)
      return false
    }
  }

  const resolveTicket = async (ticketId: string, resolution: string, resolverId: string, resolverName: string) => {
    try {
      const success = await supportService.resolveTicket(ticketId, resolution, resolverId, resolverName)
      
      if (success) {
        fetchTickets() // Recarregar tickets
      }
      
      return success
    } catch (err) {
      setError('Erro ao resolver ticket')
      console.error('Erro ao resolver ticket:', err)
      return false
    }
  }

  return {
    tickets,
    loading,
    error,
    fetchTickets,
    createTicket,
    updateTicket,
    addResponse,
    resolveTicket
  }
}

export function useSupportStats() {
  const { user } = useAuthSimple()
  const [stats, setStats] = useState<SupportStats>({
    total_tickets: 0,
    open_tickets: 0,
    in_progress_tickets: 0,
    resolved_tickets: 0,
    closed_tickets: 0,
    average_resolution_time: 0,
    satisfaction_score: 0,
    chatbot_success_rate: 0
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchStats = async () => {
    try {
      setLoading(true)
      setError(null)
      const data = await supportService.getSupportStats(user?.organization_id)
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

export function useChatbotConfig() {
  const [config, setConfig] = useState<ChatbotConfig | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchConfig = async () => {
    try {
      setLoading(true)
      setError(null)
      const data = await supportService.getChatbotConfig()
      setConfig(data)
    } catch (err) {
      setError('Erro ao carregar configuração')
      console.error('Erro ao buscar configuração:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchConfig()
  }, [])

  const updateConfig = async (updates: Partial<ChatbotConfig>) => {
    try {
      const updatedConfig = await supportService.updateChatbotConfig(updates)
      
      if (updatedConfig) {
        setConfig(updatedConfig)
      }
      
      return updatedConfig
    } catch (err) {
      setError('Erro ao atualizar configuração')
      console.error('Erro ao atualizar configuração:', err)
      return null
    }
  }

  return {
    config,
    loading,
    error,
    fetchConfig,
    updateConfig
  }
}

export function useKnowledgeBase(filters?: {
  category?: string
  is_published?: boolean
  search?: string
}) {
  const [articles, setArticles] = useState<KnowledgeBase[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchArticles = async () => {
    try {
      setLoading(true)
      setError(null)
      const data = await supportService.getKnowledgeBase(filters)
      setArticles(data)
    } catch (err) {
      setError('Erro ao carregar artigos')
      console.error('Erro ao buscar artigos:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchArticles()
  }, [filters?.category, filters?.is_published, filters?.search])

  const createArticle = async (articleData: Omit<KnowledgeBase, 'id' | 'created_at' | 'updated_at'>) => {
    try {
      const newArticle = await supportService.createKnowledgeArticle(articleData)
      
      if (newArticle) {
        setArticles(prev => [newArticle, ...prev])
      }
      
      return newArticle
    } catch (err) {
      setError('Erro ao criar artigo')
      console.error('Erro ao criar artigo:', err)
      return null
    }
  }

  const updateArticle = async (articleId: string, updates: Partial<KnowledgeBase>) => {
    try {
      const updatedArticle = await supportService.updateKnowledgeArticle(articleId, updates)
      
      if (updatedArticle) {
        setArticles(prev => prev.map(article => 
          article.id === articleId ? updatedArticle : article
        ))
      }
      
      return updatedArticle
    } catch (err) {
      setError('Erro ao atualizar artigo')
      console.error('Erro ao atualizar artigo:', err)
      return null
    }
  }

  const deleteArticle = async (articleId: string) => {
    try {
      const success = await supportService.deleteKnowledgeArticle(articleId)
      
      if (success) {
        setArticles(prev => prev.filter(article => article.id !== articleId))
      }
      
      return success
    } catch (err) {
      setError('Erro ao deletar artigo')
      console.error('Erro ao deletar artigo:', err)
      return false
    }
  }

  return {
    articles,
    loading,
    error,
    fetchArticles,
    createArticle,
    updateArticle,
    deleteArticle
  }
}
