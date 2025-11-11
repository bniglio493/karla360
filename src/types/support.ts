export interface SupportTicket {
  id: string;
  user_id: string;
  user_email: string;
  user_name: string;
  subject: string;
  description: string;
  status: 'open' | 'in_progress' | 'resolved' | 'closed';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  category: 'technical' | 'billing' | 'feature_request' | 'bug_report' | 'general';
  version: 'corretor' | 'imobiliaria' | 'broker';
  created_at: string;
  updated_at: string;
  resolved_at?: string;
  assigned_to?: string;
  chatbot_attempts: number;
  chatbot_responses: string[];
  human_responses: string[];
  tags: string[];
}

export interface ChatbotConfig {
  id: string;
  name: string;
  llm_provider: 'openai' | 'anthropic' | 'google' | 'custom';
  llm_model: string;
  api_key: string;
  max_attempts: number;
  temperature: number;
  max_tokens: number;
  system_prompt: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface ChatbotMessage {
  id: string;
  user_id: string;
  session_id: string;
  message: string;
  response: string;
  is_from_chatbot: boolean;
  version: 'corretor' | 'imobiliaria' | 'broker';
  created_at: string;
  metadata?: {
    attempts?: number;
    escalated?: boolean;
    ticket_id?: string;
  };
}

export interface KnowledgeBase {
  id: string;
  title: string;
  content: string;
  category: string;
  version: 'corretor' | 'imobiliaria' | 'broker' | 'all';
  tags: string[];
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface SupportStats {
  total_tickets: number;
  open_tickets: number;
  resolved_tickets: number;
  avg_resolution_time: number;
  chatbot_resolution_rate: number;
  user_satisfaction: number;
}
