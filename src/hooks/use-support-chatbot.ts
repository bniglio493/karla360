import { useState, useEffect, useCallback } from 'react';
import { ChatbotMessage, SupportTicket } from '@/types/support';

interface UseSupportChatbotProps {
  userId: string;
  version: 'corretor' | 'imobiliaria' | 'broker';
}

interface ChatbotState {
  messages: ChatbotMessage[];
  isLoading: boolean;
  error: string | null;
  sessionId: string;
  attempts: number;
  isEscalated: boolean;
}

export function useSupportChatbot({ userId, version }: UseSupportChatbotProps) {
  const [state, setState] = useState<ChatbotState>({
    messages: [],
    isLoading: false,
    error: null,
    sessionId: `session_${Date.now()}`,
    attempts: 0,
    isEscalated: false
  });

  const sendMessage = useCallback(async (message: string) => {
    if (!message.trim() || state.isLoading || state.isEscalated) return;

    setState(prev => ({
      ...prev,
      isLoading: true,
      error: null
    }));

    try {
      const response = await fetch('/api/support/chatbot', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message,
          userId,
          sessionId: state.sessionId,
          version
        }),
      });

      if (!response.ok) {
        throw new Error('Erro ao enviar mensagem');
      }

      const data = await response.json();

      // Adicionar mensagem do usuário
      const userMessage: ChatbotMessage = {
        id: `user_${Date.now()}`,
        user_id: userId,
        session_id: state.sessionId,
        message,
        response: '',
        is_from_chatbot: false,
        version,
        created_at: new Date().toISOString()
      };

      // Adicionar resposta do chatbot
      const botMessage: ChatbotMessage = {
        id: `bot_${Date.now()}`,
        user_id: userId,
        session_id: state.sessionId,
        message: '',
        response: data.response,
        is_from_chatbot: true,
        version,
        created_at: new Date().toISOString(),
        metadata: {
          attempts: data.attempts,
          escalated: data.shouldEscalate,
          ticket_id: data.ticketId
        }
      };

      setState(prev => ({
        ...prev,
        messages: [...prev.messages, userMessage, botMessage],
        attempts: data.attempts,
        isEscalated: data.shouldEscalate,
        isLoading: false
      }));

      return {
        response: data.response,
        shouldEscalate: data.shouldEscalate,
        ticketId: data.ticketId,
        attempts: data.attempts
      };

    } catch (error) {
      console.error('Erro ao enviar mensagem:', error);
      setState(prev => ({
        ...prev,
        error: error instanceof Error ? error.message : 'Erro desconhecido',
        isLoading: false
      }));
      return null;
    }
  }, [userId, version, state.sessionId, state.isLoading, state.isEscalated]);

  const resetChat = useCallback(() => {
    setState(prev => ({
      ...prev,
      messages: [],
      attempts: 0,
      isEscalated: false,
      error: null,
      sessionId: `session_${Date.now()}`
    }));
  }, []);

  const getTicketStatus = useCallback(async (ticketId: string) => {
    try {
      const response = await fetch(`/api/support/tickets?id=${ticketId}`);
      if (!response.ok) {
        throw new Error('Erro ao buscar status do ticket');
      }
      const data = await response.json();
      return data.ticket;
    } catch (error) {
      console.error('Erro ao buscar status do ticket:', error);
      return null;
    }
  }, []);

  const createTicket = useCallback(async (subject: string, description: string) => {
    try {
      const response = await fetch('/api/support/tickets', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          user_id: userId,
          user_email: 'user@example.com', // Em produção, buscar do perfil do usuário
          user_name: 'Usuário', // Em produção, buscar do perfil do usuário
          subject,
          description,
          priority: 'medium',
          category: 'general',
          version,
          tags: ['chatbot', 'escalated']
        }),
      });

      if (!response.ok) {
        throw new Error('Erro ao criar ticket');
      }

      const data = await response.json();
      return data.ticket;
    } catch (error) {
      console.error('Erro ao criar ticket:', error);
      return null;
    }
  }, [userId, version]);

  // Carregar mensagens anteriores da sessão (se existirem)
  useEffect(() => {
    const loadSessionMessages = async () => {
      try {
        // Em produção, buscar mensagens da sessão do banco de dados
        // Por enquanto, não carregamos mensagens anteriores
      } catch (error) {
        console.error('Erro ao carregar mensagens da sessão:', error);
      }
    };

    loadSessionMessages();
  }, [state.sessionId]);

  return {
    ...state,
    sendMessage,
    resetChat,
    getTicketStatus,
    createTicket
  };
}
