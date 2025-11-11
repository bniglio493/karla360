export type AgentCommunicationStyle = 'FORMAL' | 'NORMAL' | 'DESCONTRAIDA'
export type AgentPurpose = 'SUPORTE' | 'VENDAS' | 'USO_PESSOAL'
export type TrainingType = 'TEXT' | 'WEBSITE' | 'VIDEO' | 'DOCUMENT'
export type ChannelType = 'WHATSAPP_META' | 'WHATSAPP_WEB' | 'INSTAGRAM' | 'MESSENGER' | 'TELEGRAM' | 'MERCADO_LIVRE' | 'WEB_CHAT' | 'SMS'
export type IntegrationType = 'ELEVENLABS' | 'GOOGLE_CALENDAR' | 'PLUG_CHAT' | 'E_VENDI' | 'CANVA' | 'SHOPIFY' | 'ZAPIER' | 'VAPI' | 'NOTION' | 'STRIPE'

export interface AIAgent {
  id: string
  organization_id: string
  user_id: string
  
  // Profile information
  name: string
  avatar_url?: string | null
  role?: string | null
  ai_model: string | null
  
  // Work information
  purpose: AgentPurpose | null
  product_name?: string | null
  product_description?: string | null
  official_website?: string | null
  
  // Behavior configuration
  communication_style: AgentCommunicationStyle | null
  identity?: string | null
  opening_message?: string | null
  system_prompt?: string | null
  
  // AI Auto Features
  auto_respond?: boolean | null
  auto_qualify?: boolean | null
  
  // Settings
  use_emojis: boolean | null
  sign_responses: boolean | null
  restrict_topics: boolean | null
  split_responses: boolean | null
  allow_reminders: boolean | null
  smart_training_search: boolean | null
  timezone: string | null
  response_time: number | null
  interaction_limit?: number | null
  
  // Transfer settings
  transfer_to_human?: boolean | null
  
  // Inactivity settings
  inactivity_actions_enabled?: boolean | null
  inactivity_timeout?: number | null
  inactivity_message?: string | null
  transfer_on_inactivity?: boolean | null
  close_on_inactivity?: boolean | null
  
  // Webhook settings
  webhooks_enabled?: boolean | null
  webhook_url?: string | null
  webhook_secret?: string | null
  webhook_events?: string[] | null
  
  // Transfer rules
  transfer_rules_enabled?: boolean | null
  transfer_keywords?: string[] | null
  transfer_message?: string | null
  transfer_after_attempts?: number | null
  transfer_start_time?: string | null
  transfer_end_time?: string | null
  transfer_on_weekends?: boolean | null
  transfer_queue_message?: string | null
  
  // Status
  is_active: boolean | null
  created_at: string | null
  updated_at: string | null
  created_by: string
  updated_by: string
}

export interface AIAgentTraining {
  id: string
  agent_id: string
  type: TrainingType
  title: string
  content?: string
  url?: string
  file_url?: string
  metadata?: Record<string, any>
  created_at: string
  updated_at: string
  created_by: string
}

export interface AIAgentIntention {
  id: string
  agent_id: string
  name: string
  description?: string
  trigger_keywords: string[]
  action_config: Record<string, any>
  is_active: boolean
  created_at: string
  updated_at: string
  created_by: string
}

export interface AIAgentIntegration {
  id: string
  agent_id: string
  integration_type: IntegrationType
  is_active: boolean
  config?: Record<string, any>
  credentials?: Record<string, any>
  created_at: string
  updated_at: string
  created_by: string
}

export interface AIAgentChannel {
  id: string
  agent_id: string
  channel_type: ChannelType
  is_active: boolean
  config?: Record<string, any>
  credentials?: Record<string, any>
  created_at: string
  updated_at: string
  created_by: string
}

export interface AIAgentMCPServer {
  id: string
  agent_id: string
  name: string
  description?: string
  server_url: string
  api_key?: string
  is_active: boolean
  created_at: string
  updated_at: string
  created_by: string
}

// Channel configuration types
export interface ChannelConfig {
  whatsapp_meta?: {
    phone_number: string
    business_account_id: string
    access_token: string
  }
  whatsapp_web?: {
    phone_number: string
    api_key: string
    instance_id: string
  }
  instagram?: {
    page_id: string
    access_token: string
  }
  messenger?: {
    page_id: string
    access_token: string
  }
  telegram?: {
    bot_token: string
    webhook_url?: string
  }
  mercado_livre?: {
    client_id: string
    client_secret: string
    access_token: string
  }
  web_chat?: {
    widget_id: string
    domain: string
  }
  sms?: {
    provider: string
    api_key: string
    phone_number: string
  }
}

// Integration configuration types
export interface IntegrationConfig {
  elevenlabs?: {
    api_key: string
    voice_id: string
  }
  google_calendar?: {
    client_id: string
    client_secret: string
    refresh_token: string
  }
  plug_chat?: {
    api_key: string
    webhook_url: string
  }
  e_vendi?: {
    store_id: string
    api_key: string
  }
  canva?: {
    api_key: string
  }
  shopify?: {
    shop_domain: string
    access_token: string
  }
  zapier?: {
    webhook_url: string
  }
  vapi?: {
    api_key: string
    assistant_id: string
  }
  notion?: {
    integration_token: string
    database_id: string
  }
  stripe?: {
    secret_key: string
    webhook_secret: string
  }
}
