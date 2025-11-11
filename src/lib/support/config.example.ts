// Exemplo de configuração do sistema de suporte
// Copie este arquivo para config.ts e ajuste conforme necessário

export const supportConfig = {
  // Configurações do Chatbot
  chatbot: {
    // Provedor LLM padrão
    defaultProvider: 'openai' as const,
    
    // Configurações por provedor
    providers: {
      openai: {
        model: 'gpt-4',
        temperature: 0.7,
        maxTokens: 1000,
        apiKey: process.env.OPENAI_API_KEY || '',
      },
      anthropic: {
        model: 'claude-3-sonnet-20240229',
        temperature: 0.7,
        maxTokens: 1000,
        apiKey: process.env.ANTHROPIC_API_KEY || '',
      },
      google: {
        model: 'gemini-pro',
        temperature: 0.7,
        maxTokens: 1000,
        apiKey: process.env.GOOGLE_AI_API_KEY || '',
      }
    },
    
    // Configurações gerais
    maxAttempts: 3,
    systemPrompt: `Você é um assistente de suporte especializado do sistema Fokus360. 
    Seu objetivo é ajudar usuários com dúvidas sobre o sistema, resolver problemas técnicos e fornecer orientações.
    Seja sempre prestativo, claro e objetivo. Se não conseguir resolver uma questão após algumas tentativas, 
    seja honesto e informe que criará um ticket para a equipe de suporte humano.`,
    
    // Configurações de UI
    widget: {
      position: 'bottom-right' as const,
      theme: 'light' as const,
      showVersion: true,
      showAttempts: true,
    }
  },
  
  // Configurações de Tickets
  tickets: {
    // Prioridades disponíveis
    priorities: ['low', 'medium', 'high', 'urgent'] as const,
    
    // Categorias disponíveis
    categories: ['technical', 'billing', 'feature_request', 'bug_report', 'general'] as const,
    
    // Status disponíveis
    statuses: ['open', 'in_progress', 'resolved', 'closed'] as const,
    
    // Configurações de notificação
    notifications: {
      email: {
        enabled: true,
        from: 'suporte@fokus360.com',
        template: 'support-ticket'
      },
      webhook: {
        enabled: false,
        url: process.env.SUPPORT_WEBHOOK_URL || '',
      }
    }
  },
  
  // Configurações da Base de Conhecimento
  knowledgeBase: {
    // Categorias disponíveis
    categories: [
      'authentication',
      'leads',
      'properties',
      'networking',
      'billing',
      'technical',
      'features',
      'general'
    ] as const,
    
    // Versões disponíveis
    versions: ['corretor', 'imobiliaria', 'broker', 'all'] as const,
    
    // Configurações de busca
    search: {
      minQueryLength: 2,
      maxResults: 10,
      fuzzySearch: true,
      highlightMatches: true,
    }
  },
  
  // Configurações de Analytics
  analytics: {
    // Métricas a serem coletadas
    metrics: [
      'total_tickets',
      'open_tickets',
      'resolved_tickets',
      'avg_resolution_time',
      'chatbot_resolution_rate',
      'user_satisfaction'
    ] as const,
    
    // Intervalo de coleta de dados
    collectionInterval: 'daily' as const,
    
    // Retenção de dados (em dias)
    dataRetention: 365,
  },
  
  // Configurações de Segurança
  security: {
    // Rate limiting
    rateLimit: {
      enabled: true,
      maxRequests: 100,
      windowMs: 15 * 60 * 1000, // 15 minutos
    },
    
    // Validação de entrada
    inputValidation: {
      maxMessageLength: 1000,
      maxTitleLength: 200,
      allowedHtmlTags: ['b', 'i', 'u', 'br'],
    },
    
    // Criptografia
    encryption: {
      enabled: true,
      algorithm: 'aes-256-gcm',
    }
  },
  
  // Configurações de UI/UX
  ui: {
    // Tema padrão
    theme: 'light' as const,
    
    // Cores personalizadas
    colors: {
      primary: '#3b82f6',
      secondary: '#64748b',
      success: '#10b981',
      warning: '#f59e0b',
      error: '#ef4444',
    },
    
    // Configurações de responsividade
    responsive: {
      mobile: {
        widgetWidth: '100%',
        widgetHeight: '400px',
      },
      desktop: {
        widgetWidth: '400px',
        widgetHeight: '500px',
      }
    }
  }
};

// Tipos para TypeScript
export type SupportConfig = typeof supportConfig;
export type ChatbotProvider = keyof typeof supportConfig.chatbot.providers;
export type TicketPriority = typeof supportConfig.tickets.priorities[number];
export type TicketCategory = typeof supportConfig.tickets.categories[number];
export type TicketStatus = typeof supportConfig.tickets.statuses[number];
export type KnowledgeCategory = typeof supportConfig.knowledgeBase.categories[number];
export type KnowledgeVersion = typeof supportConfig.knowledgeBase.versions[number];
