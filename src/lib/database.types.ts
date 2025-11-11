export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  graphql_public: {
    Tables: {
      [_ in never]: never
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      graphql: {
        Args: {
          extensions?: Json
          operationName?: string
          query?: string
          variables?: Json
        }
        Returns: Json
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
  public: {
    Tables: {
      ai_agent_channels: {
        Row: {
          agent_id: string
          channel_type: Database["public"]["Enums"]["channel_type"]
          config: Json | null
          created_at: string | null
          created_by: string
          credentials: Json | null
          id: string
          is_active: boolean | null
          is_processing: boolean | null
          last_activity: string | null
          processing_stats: Json | null
          updated_at: string | null
          updated_by: string
        }
        Insert: {
          agent_id: string
          channel_type: Database["public"]["Enums"]["channel_type"]
          config?: Json | null
          created_at?: string | null
          created_by: string
          credentials?: Json | null
          id?: string
          is_active?: boolean | null
          is_processing?: boolean | null
          last_activity?: string | null
          processing_stats?: Json | null
          updated_at?: string | null
          updated_by: string
        }
        Update: {
          agent_id?: string
          channel_type?: Database["public"]["Enums"]["channel_type"]
          config?: Json | null
          created_at?: string | null
          created_by?: string
          credentials?: Json | null
          id?: string
          is_active?: boolean | null
          is_processing?: boolean | null
          last_activity?: string | null
          processing_stats?: Json | null
          updated_at?: string | null
          updated_by?: string
        }
        Relationships: [
          {
            foreignKeyName: "ai_agent_channels_agent_id_fkey"
            columns: ["agent_id"]
            isOneToOne: false
            referencedRelation: "ai_agents"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_agent_integrations: {
        Row: {
          agent_id: string
          config: Json | null
          created_at: string | null
          created_by: string
          credentials: Json | null
          id: string
          integration_type: Database["public"]["Enums"]["integration_type"]
          is_active: boolean | null
          updated_at: string | null
        }
        Insert: {
          agent_id: string
          config?: Json | null
          created_at?: string | null
          created_by: string
          credentials?: Json | null
          id?: string
          integration_type: Database["public"]["Enums"]["integration_type"]
          is_active?: boolean | null
          updated_at?: string | null
        }
        Update: {
          agent_id?: string
          config?: Json | null
          created_at?: string | null
          created_by?: string
          credentials?: Json | null
          id?: string
          integration_type?: Database["public"]["Enums"]["integration_type"]
          is_active?: boolean | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ai_agent_integrations_agent_id_fkey"
            columns: ["agent_id"]
            isOneToOne: false
            referencedRelation: "ai_agents"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_agent_intentions: {
        Row: {
          action_config: Json | null
          agent_id: string
          created_at: string | null
          created_by: string
          description: string | null
          id: string
          is_active: boolean | null
          name: string
          trigger_keywords: string[] | null
          updated_at: string | null
        }
        Insert: {
          action_config?: Json | null
          agent_id: string
          created_at?: string | null
          created_by: string
          description?: string | null
          id?: string
          is_active?: boolean | null
          name: string
          trigger_keywords?: string[] | null
          updated_at?: string | null
        }
        Update: {
          action_config?: Json | null
          agent_id?: string
          created_at?: string | null
          created_by?: string
          description?: string | null
          id?: string
          is_active?: boolean | null
          name?: string
          trigger_keywords?: string[] | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ai_agent_intentions_agent_id_fkey"
            columns: ["agent_id"]
            isOneToOne: false
            referencedRelation: "ai_agents"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_agent_mcp_servers: {
        Row: {
          agent_id: string
          api_key: string | null
          created_at: string | null
          created_by: string
          description: string | null
          id: string
          is_active: boolean | null
          name: string
          server_url: string
          updated_at: string | null
        }
        Insert: {
          agent_id: string
          api_key?: string | null
          created_at?: string | null
          created_by: string
          description?: string | null
          id?: string
          is_active?: boolean | null
          name: string
          server_url: string
          updated_at?: string | null
        }
        Update: {
          agent_id?: string
          api_key?: string | null
          created_at?: string | null
          created_by?: string
          description?: string | null
          id?: string
          is_active?: boolean | null
          name?: string
          server_url?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ai_agent_mcp_servers_agent_id_fkey"
            columns: ["agent_id"]
            isOneToOne: false
            referencedRelation: "ai_agents"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_agent_trainings: {
        Row: {
          agent_id: string
          content: string | null
          created_at: string | null
          created_by: string
          file_url: string | null
          id: string
          metadata: Json | null
          title: string
          type: Database["public"]["Enums"]["training_type"]
          updated_at: string | null
          url: string | null
        }
        Insert: {
          agent_id: string
          content?: string | null
          created_at?: string | null
          created_by: string
          file_url?: string | null
          id?: string
          metadata?: Json | null
          title: string
          type: Database["public"]["Enums"]["training_type"]
          updated_at?: string | null
          url?: string | null
        }
        Update: {
          agent_id?: string
          content?: string | null
          created_at?: string | null
          created_by?: string
          file_url?: string | null
          id?: string
          metadata?: Json | null
          title?: string
          type?: Database["public"]["Enums"]["training_type"]
          updated_at?: string | null
          url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ai_agent_trainings_agent_id_fkey"
            columns: ["agent_id"]
            isOneToOne: false
            referencedRelation: "ai_agents"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_agents: {
        Row: {
          ai_model: string | null
          allow_reminders: boolean | null
          auto_qualify: boolean | null
          auto_respond: boolean | null
          avatar_url: string | null
          communication_style:
            | Database["public"]["Enums"]["agent_communication_style"]
            | null
          created_at: string | null
          created_by: string
          id: string
          identity: string | null
          interaction_limit: number | null
          is_active: boolean | null
          name: string
          official_website: string | null
          opening_message: string | null
          organization_id: string
          product_description: string | null
          product_name: string | null
          purpose: Database["public"]["Enums"]["agent_purpose"] | null
          response_time: number | null
          restrict_topics: boolean | null
          role: string | null
          sign_responses: boolean | null
          smart_training_search: boolean | null
          split_responses: boolean | null
          system_prompt: string | null
          timezone: string | null
          updated_at: string | null
          updated_by: string
          use_emojis: boolean | null
          user_id: string
        }
        Insert: {
          ai_model?: string | null
          allow_reminders?: boolean | null
          auto_qualify?: boolean | null
          auto_respond?: boolean | null
          avatar_url?: string | null
          communication_style?:
            | Database["public"]["Enums"]["agent_communication_style"]
            | null
          created_at?: string | null
          created_by: string
          id?: string
          identity?: string | null
          interaction_limit?: number | null
          is_active?: boolean | null
          name: string
          official_website?: string | null
          opening_message?: string | null
          organization_id: string
          product_description?: string | null
          product_name?: string | null
          purpose?: Database["public"]["Enums"]["agent_purpose"] | null
          response_time?: number | null
          restrict_topics?: boolean | null
          role?: string | null
          sign_responses?: boolean | null
          smart_training_search?: boolean | null
          split_responses?: boolean | null
          system_prompt?: string | null
          timezone?: string | null
          updated_at?: string | null
          updated_by: string
          use_emojis?: boolean | null
          user_id: string
        }
        Update: {
          ai_model?: string | null
          allow_reminders?: boolean | null
          auto_qualify?: boolean | null
          auto_respond?: boolean | null
          avatar_url?: string | null
          communication_style?:
            | Database["public"]["Enums"]["agent_communication_style"]
            | null
          created_at?: string | null
          created_by?: string
          id?: string
          identity?: string | null
          interaction_limit?: number | null
          is_active?: boolean | null
          name?: string
          official_website?: string | null
          opening_message?: string | null
          organization_id?: string
          product_description?: string | null
          product_name?: string | null
          purpose?: Database["public"]["Enums"]["agent_purpose"] | null
          response_time?: number | null
          restrict_topics?: boolean | null
          role?: string | null
          sign_responses?: boolean | null
          smart_training_search?: boolean | null
          split_responses?: boolean | null
          system_prompt?: string | null
          timezone?: string | null
          updated_at?: string | null
          updated_by?: string
          use_emojis?: boolean | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ai_agents_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_credit_transactions: {
        Row: {
          created_at: string | null
          created_by: string | null
          credit_change: number
          credit_type: "purchase" | "bonus" | "usage" | "adjustment"
          description: string | null
          id: string
          metadata: Json | null
          organization_id: string
          user_id: string | null
        }
        Insert: {
          created_at?: string | null
          created_by?: string | null
          credit_change: number
          credit_type: "purchase" | "bonus" | "usage" | "adjustment"
          description?: string | null
          id?: string
          metadata?: Json | null
          organization_id: string
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          created_by?: string | null
          credit_change?: number
          credit_type?: "purchase" | "bonus" | "usage" | "adjustment"
          description?: string | null
          id?: string
          metadata?: Json | null
          organization_id?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ai_credit_transactions_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ai_credit_transactions_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ai_credit_transactions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_usage_costs: {
        Row: {
          cost: number
          created_at: string | null
          date: string | null
          id: string
          metadata: Json | null
          model: string | null
          operation_type: string
          organization_id: string | null
          provider: string | null
          tokens_used: number | null
        }
        Insert: {
          cost: number
          created_at?: string | null
          date?: string | null
          id?: string
          metadata?: Json | null
          model?: string | null
          operation_type: string
          organization_id?: string | null
          provider?: string | null
          tokens_used?: number | null
        }
        Update: {
          cost?: number
          created_at?: string | null
          date?: string | null
          id?: string
          metadata?: Json | null
          model?: string | null
          operation_type?: string
          organization_id?: string | null
          provider?: string | null
          tokens_used?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "ai_usage_costs_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_logs: {
        Row: {
          action: Database["public"]["Enums"]["audit_action"]
          created_at: string | null
          created_by: string
          id: string
          ip_address: unknown
          new_values: Json | null
          old_values: Json | null
          organization_id: string | null
          record_id: string
          table_name: string
          user_agent: string | null
        }
        Insert: {
          action: Database["public"]["Enums"]["audit_action"]
          created_at?: string | null
          created_by: string
          id?: string
          ip_address?: unknown
          new_values?: Json | null
          old_values?: Json | null
          organization_id?: string | null
          record_id: string
          table_name: string
          user_agent?: string | null
        }
        Update: {
          action?: Database["public"]["Enums"]["audit_action"]
          created_at?: string | null
          created_by?: string
          id?: string
          ip_address?: unknown
          new_values?: Json | null
          old_values?: Json | null
          organization_id?: string | null
          record_id?: string
          table_name?: string
          user_agent?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "audit_logs_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      broker_organizations: {
        Row: {
          billing_address: Json | null
          billing_email: string | null
          billing_phone: string | null
          broker_id: string
          created_at: string | null
          created_by: string
          id: string
          is_active: boolean | null
          organization_id: string
          subscription_ends_at: string | null
          subscription_features: Json
          subscription_limits: Json
          subscription_status:
            | Database["public"]["Enums"]["subscription_status"]
            | null
          subscription_type_id: string
          trial_ends_at: string | null
          updated_at: string | null
          updated_by: string
        }
        Insert: {
          billing_address?: Json | null
          billing_email?: string | null
          billing_phone?: string | null
          broker_id: string
          created_at?: string | null
          created_by: string
          id?: string
          is_active?: boolean | null
          organization_id: string
          subscription_ends_at?: string | null
          subscription_features?: Json
          subscription_limits?: Json
          subscription_status?:
            | Database["public"]["Enums"]["subscription_status"]
            | null
          subscription_type_id: string
          trial_ends_at?: string | null
          updated_at?: string | null
          updated_by: string
        }
        Update: {
          billing_address?: Json | null
          billing_email?: string | null
          billing_phone?: string | null
          broker_id?: string
          created_at?: string | null
          created_by?: string
          id?: string
          is_active?: boolean | null
          organization_id?: string
          subscription_ends_at?: string | null
          subscription_features?: Json
          subscription_limits?: Json
          subscription_status?:
            | Database["public"]["Enums"]["subscription_status"]
            | null
          subscription_type_id?: string
          trial_ends_at?: string | null
          updated_at?: string | null
          updated_by?: string
        }
        Relationships: [
          {
            foreignKeyName: "broker_organizations_broker_id_fkey"
            columns: ["broker_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "broker_organizations_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "broker_organizations_subscription_type_id_fkey"
            columns: ["subscription_type_id"]
            isOneToOne: false
            referencedRelation: "subscription_types"
            referencedColumns: ["id"]
          },
        ]
      }
      campaigns: {
        Row: {
          budget: number | null
          campaign_id_external: string | null
          clicks: number | null
          conversions_count: number | null
          created_at: string | null
          created_by: string
          daily_budget: number | null
          end_date: string | null
          id: string
          impressions: number | null
          leads_count: number | null
          metadata: Json | null
          name: string
          objective: string | null
          organization_id: string
          platform: string
          qualified_leads_count: number | null
          spend: number | null
          start_date: string | null
          status: string | null
          updated_at: string | null
          updated_by: string
          utm_campaign: string | null
          utm_content: string | null
          utm_medium: string | null
          utm_source: string | null
          utm_term: string | null
        }
        Insert: {
          budget?: number | null
          campaign_id_external?: string | null
          clicks?: number | null
          conversions_count?: number | null
          created_at?: string | null
          created_by: string
          daily_budget?: number | null
          end_date?: string | null
          id?: string
          impressions?: number | null
          leads_count?: number | null
          metadata?: Json | null
          name: string
          objective?: string | null
          organization_id: string
          platform: string
          qualified_leads_count?: number | null
          spend?: number | null
          start_date?: string | null
          status?: string | null
          updated_at?: string | null
          updated_by: string
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          utm_term?: string | null
        }
        Update: {
          budget?: number | null
          campaign_id_external?: string | null
          clicks?: number | null
          conversions_count?: number | null
          created_at?: string | null
          created_by?: string
          daily_budget?: number | null
          end_date?: string | null
          id?: string
          impressions?: number | null
          leads_count?: number | null
          metadata?: Json | null
          name?: string
          objective?: string | null
          organization_id?: string
          platform?: string
          qualified_leads_count?: number | null
          spend?: number | null
          start_date?: string | null
          status?: string | null
          updated_at?: string | null
          updated_by?: string
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          utm_term?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "campaigns_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      chatbot_configs: {
        Row: {
          api_key: string
          created_at: string | null
          id: string
          is_active: boolean
          llm_model: string
          llm_provider: string
          max_attempts: number
          max_tokens: number
          name: string
          system_prompt: string
          temperature: number
          updated_at: string | null
        }
        Insert: {
          api_key: string
          created_at?: string | null
          id?: string
          is_active?: boolean
          llm_model: string
          llm_provider: string
          max_attempts?: number
          max_tokens?: number
          name: string
          system_prompt: string
          temperature?: number
          updated_at?: string | null
        }
        Update: {
          api_key?: string
          created_at?: string | null
          id?: string
          is_active?: boolean
          llm_model?: string
          llm_provider?: string
          max_attempts?: number
          max_tokens?: number
          name?: string
          system_prompt?: string
          temperature?: number
          updated_at?: string | null
        }
        Relationships: []
      }
      chatbot_messages: {
        Row: {
          created_at: string | null
          id: string
          is_from_chatbot: boolean
          message: string
          metadata: Json | null
          response: string
          session_id: string
          user_id: string
          version: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          is_from_chatbot?: boolean
          message: string
          metadata?: Json | null
          response: string
          session_id: string
          user_id: string
          version: string
        }
        Update: {
          created_at?: string | null
          id?: string
          is_from_chatbot?: boolean
          message?: string
          metadata?: Json | null
          response?: string
          session_id?: string
          user_id?: string
          version?: string
        }
        Relationships: []
      }
      contact_channels: {
        Row: {
          channel_identifier: string
          channel_metadata: Json | null
          channel_name: string | null
          channel_type: string
          contact_id: string
          created_at: string | null
          first_interaction_at: string | null
          id: string
          is_primary: boolean | null
          is_verified: boolean | null
          last_interaction_at: string | null
          message_count: number | null
          updated_at: string | null
        }
        Insert: {
          channel_identifier: string
          channel_metadata?: Json | null
          channel_name?: string | null
          channel_type: string
          contact_id: string
          created_at?: string | null
          first_interaction_at?: string | null
          id?: string
          is_primary?: boolean | null
          is_verified?: boolean | null
          last_interaction_at?: string | null
          message_count?: number | null
          updated_at?: string | null
        }
        Update: {
          channel_identifier?: string
          channel_metadata?: Json | null
          channel_name?: string | null
          channel_type?: string
          contact_id?: string
          created_at?: string | null
          first_interaction_at?: string | null
          id?: string
          is_primary?: boolean | null
          is_verified?: boolean | null
          last_interaction_at?: string | null
          message_count?: number | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "contact_channels_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
        ]
      }
      contacts: {
        Row: {
          avatar_url: string | null
          created_at: string | null
          created_by: string
          email: string | null
          first_interaction_channel: string | null
          first_touch_campaign_id: string | null
          id: string
          is_active: boolean | null
          landing_page_url: string | null
          last_contacted_at: string | null
          last_touch_campaign_id: string | null
          metadata: Json | null
          name: string
          organization_id: string
          phone: string | null
          preferred_channel: string | null
          preferred_channel_identifier: string | null
          referrer_url: string | null
          source: string | null
          tags: string[] | null
          updated_at: string | null
          updated_by: string
          utm_campaign: string | null
          utm_content: string | null
          utm_medium: string | null
          utm_source: string | null
          utm_term: string | null
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string | null
          created_by: string
          email?: string | null
          first_interaction_channel?: string | null
          first_touch_campaign_id?: string | null
          id?: string
          is_active?: boolean | null
          landing_page_url?: string | null
          last_contacted_at?: string | null
          last_touch_campaign_id?: string | null
          metadata?: Json | null
          name: string
          organization_id: string
          phone?: string | null
          preferred_channel?: string | null
          preferred_channel_identifier?: string | null
          referrer_url?: string | null
          source?: string | null
          tags?: string[] | null
          updated_at?: string | null
          updated_by: string
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          utm_term?: string | null
        }
        Update: {
          avatar_url?: string | null
          created_at?: string | null
          created_by?: string
          email?: string | null
          first_interaction_channel?: string | null
          first_touch_campaign_id?: string | null
          id?: string
          is_active?: boolean | null
          landing_page_url?: string | null
          last_contacted_at?: string | null
          last_touch_campaign_id?: string | null
          metadata?: Json | null
          name?: string
          organization_id?: string
          phone?: string | null
          preferred_channel?: string | null
          preferred_channel_identifier?: string | null
          referrer_url?: string | null
          source?: string | null
          tags?: string[] | null
          updated_at?: string | null
          updated_by?: string
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          utm_term?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "contacts_first_touch_campaign_id_fkey"
            columns: ["first_touch_campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contacts_last_touch_campaign_id_fkey"
            columns: ["last_touch_campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contacts_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      conversation_summaries: {
        Row: {
          ai_model: string | null
          ai_provider: string | null
          confidence_score: number | null
          conversation_id: string
          extracted_data: Json | null
          generated_at: string | null
          generated_by: string | null
          generation_method: string | null
          id: string
          is_current: boolean | null
          message_count: number | null
          summary_text: string
          summary_version: number | null
        }
        Insert: {
          ai_model?: string | null
          ai_provider?: string | null
          confidence_score?: number | null
          conversation_id: string
          extracted_data?: Json | null
          generated_at?: string | null
          generated_by?: string | null
          generation_method?: string | null
          id?: string
          is_current?: boolean | null
          message_count?: number | null
          summary_text: string
          summary_version?: number | null
        }
        Update: {
          ai_model?: string | null
          ai_provider?: string | null
          confidence_score?: number | null
          conversation_id?: string
          extracted_data?: Json | null
          generated_at?: string | null
          generated_by?: string | null
          generation_method?: string | null
          id?: string
          is_current?: boolean | null
          message_count?: number | null
          summary_text?: string
          summary_version?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "conversation_summaries_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      conversations: {
        Row: {
          agent_id: string | null
          campaign_id: string | null
          channel_identifier: string | null
          channel_type: string | null
          contact_id: string
          created_at: string | null
          created_by: string
          has_summary: boolean | null
          id: string
          last_activity: string | null
          organization_id: string | null
          priority: Database["public"]["Enums"]["priority_level"] | null
          status: Database["public"]["Enums"]["conversation_status"] | null
          summary_generated_at: string | null
          tags: string[] | null
          updated_at: string | null
          updated_by: string
          utm_params: Json | null
        }
        Insert: {
          agent_id?: string | null
          campaign_id?: string | null
          channel_identifier?: string | null
          channel_type?: string | null
          contact_id: string
          created_at?: string | null
          created_by: string
          has_summary?: boolean | null
          id?: string
          last_activity?: string | null
          organization_id?: string | null
          priority?: Database["public"]["Enums"]["priority_level"] | null
          status?: Database["public"]["Enums"]["conversation_status"] | null
          summary_generated_at?: string | null
          tags?: string[] | null
          updated_at?: string | null
          updated_by: string
          utm_params?: Json | null
        }
        Update: {
          agent_id?: string | null
          campaign_id?: string | null
          channel_identifier?: string | null
          channel_type?: string | null
          contact_id?: string
          created_at?: string | null
          created_by?: string
          has_summary?: boolean | null
          id?: string
          last_activity?: string | null
          organization_id?: string | null
          priority?: Database["public"]["Enums"]["priority_level"] | null
          status?: Database["public"]["Enums"]["conversation_status"] | null
          summary_generated_at?: string | null
          tags?: string[] | null
          updated_at?: string | null
          updated_by?: string
          utm_params?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "conversations_agent_id_fkey"
            columns: ["agent_id"]
            isOneToOne: false
            referencedRelation: "ai_agents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversations_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversations_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversations_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      conversion_events: {
        Row: {
          campaign_id: string | null
          contact_id: string
          conversation_id: string | null
          created_at: string | null
          error_message: string | null
          event_data: Json | null
          event_name: string
          event_type: string
          event_value: number | null
          fbc: string | null
          fbp: string | null
          gclid: string | null
          id: string
          ip_address: unknown
          lead_id: string | null
          max_retries: number | null
          next_retry_at: string | null
          organization_id: string
          platform_response: Json | null
          retry_count: number | null
          sent_at: string | null
          sent_to_platform: boolean | null
          user_agent: string | null
        }
        Insert: {
          campaign_id?: string | null
          contact_id: string
          conversation_id?: string | null
          created_at?: string | null
          error_message?: string | null
          event_data?: Json | null
          event_name: string
          event_type: string
          event_value?: number | null
          fbc?: string | null
          fbp?: string | null
          gclid?: string | null
          id?: string
          ip_address?: unknown
          lead_id?: string | null
          max_retries?: number | null
          next_retry_at?: string | null
          organization_id: string
          platform_response?: Json | null
          retry_count?: number | null
          sent_at?: string | null
          sent_to_platform?: boolean | null
          user_agent?: string | null
        }
        Update: {
          campaign_id?: string | null
          contact_id?: string
          conversation_id?: string | null
          created_at?: string | null
          error_message?: string | null
          event_data?: Json | null
          event_name?: string
          event_type?: string
          event_value?: number | null
          fbc?: string | null
          fbp?: string | null
          gclid?: string | null
          id?: string
          ip_address?: unknown
          lead_id?: string | null
          max_retries?: number | null
          next_retry_at?: string | null
          organization_id?: string
          platform_response?: Json | null
          retry_count?: number | null
          sent_at?: string | null
          sent_to_platform?: boolean | null
          user_agent?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "conversion_events_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversion_events_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversion_events_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversion_events_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversion_events_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      documents: {
        Row: {
          category: string
          contact_id: string | null
          created_by: string
          deleted_at: string | null
          description: string | null
          download_count: number | null
          file_path: string
          file_size: number
          file_url: string
          filename: string
          format: string | null
          id: string
          is_deleted: boolean | null
          is_public: boolean | null
          last_modified: string | null
          lead_id: string | null
          metadata: Json | null
          mime_type: string | null
          name: string
          organization_id: string
          property_id: string | null
          status: Database["public"]["Enums"]["document_status"] | null
          tags: string[] | null
          type: Database["public"]["Enums"]["document_type"]
          updated_by: string
          uploaded_at: string | null
          uploaded_by: string | null
          version: string | null
        }
        Insert: {
          category: string
          contact_id?: string | null
          created_by: string
          deleted_at?: string | null
          description?: string | null
          download_count?: number | null
          file_path: string
          file_size: number
          file_url: string
          filename: string
          format?: string | null
          id?: string
          is_deleted?: boolean | null
          is_public?: boolean | null
          last_modified?: string | null
          lead_id?: string | null
          metadata?: Json | null
          mime_type?: string | null
          name: string
          organization_id: string
          property_id?: string | null
          status?: Database["public"]["Enums"]["document_status"] | null
          tags?: string[] | null
          type?: Database["public"]["Enums"]["document_type"]
          updated_by: string
          uploaded_at?: string | null
          uploaded_by?: string | null
          version?: string | null
        }
        Update: {
          category?: string
          contact_id?: string | null
          created_by?: string
          deleted_at?: string | null
          description?: string | null
          download_count?: number | null
          file_path?: string
          file_size?: number
          file_url?: string
          filename?: string
          format?: string | null
          id?: string
          is_deleted?: boolean | null
          is_public?: boolean | null
          last_modified?: string | null
          lead_id?: string | null
          metadata?: Json | null
          mime_type?: string | null
          name?: string
          organization_id?: string
          property_id?: string | null
          status?: Database["public"]["Enums"]["document_status"] | null
          tags?: string[] | null
          type?: Database["public"]["Enums"]["document_type"]
          updated_by?: string
          uploaded_at?: string | null
          uploaded_by?: string | null
          version?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "documents_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "documents_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "documents_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "documents_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "documents_uploaded_by_fkey"
            columns: ["uploaded_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      knowledge_base: {
        Row: {
          category: string
          content: string
          created_at: string | null
          id: string
          is_active: boolean
          tags: string[] | null
          title: string
          updated_at: string | null
          version: string
        }
        Insert: {
          category: string
          content: string
          created_at?: string | null
          id?: string
          is_active?: boolean
          tags?: string[] | null
          title: string
          updated_at?: string | null
          version: string
        }
        Update: {
          category?: string
          content?: string
          created_at?: string | null
          id?: string
          is_active?: boolean
          tags?: string[] | null
          title?: string
          updated_at?: string | null
          version?: string
        }
        Relationships: []
      }
      lead_interactions: {
        Row: {
          created_at: string | null
          created_by: string | null
          description: string | null
          id: string
          interaction_date: string | null
          interaction_type: string
          lead_id: string | null
          sentiment: string | null
        }
        Insert: {
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          id?: string
          interaction_date?: string | null
          interaction_type: string
          lead_id?: string | null
          sentiment?: string | null
        }
        Update: {
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          id?: string
          interaction_date?: string | null
          interaction_type?: string
          lead_id?: string | null
          sentiment?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "lead_interactions_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
        ]
      }
      lead_status_history: {
        Row: {
          changed_at: string | null
          changed_by: string | null
          created_at: string | null
          from_stage: string | null
          from_status: Database["public"]["Enums"]["lead_status"] | null
          id: string
          lead_id: string
          notes: string | null
          organization_id: string
          to_stage: string
          to_status: Database["public"]["Enums"]["lead_status"] | null
        }
        Insert: {
          changed_at?: string | null
          changed_by?: string | null
          created_at?: string | null
          from_stage?: string | null
          from_status?: Database["public"]["Enums"]["lead_status"] | null
          id?: string
          lead_id: string
          notes?: string | null
          organization_id: string
          to_stage: string
          to_status?: Database["public"]["Enums"]["lead_status"] | null
        }
        Update: {
          changed_at?: string | null
          changed_by?: string | null
          created_at?: string | null
          from_stage?: string | null
          from_status?: Database["public"]["Enums"]["lead_status"] | null
          id?: string
          lead_id?: string
          notes?: string | null
          organization_id?: string
          to_stage?: string
          to_status?: Database["public"]["Enums"]["lead_status"] | null
        }
        Relationships: [
          {
            foreignKeyName: "lead_status_history_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lead_status_history_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      leadership_groups: {
        Row: {
          color: string | null
          created_at: string | null
          created_by: string
          description: string | null
          icon: string | null
          id: string
          is_active: boolean | null
          leader_id: string
          max_members: number | null
          name: string
          organization_id: string
          updated_at: string | null
          updated_by: string
        }
        Insert: {
          color?: string | null
          created_at?: string | null
          created_by: string
          description?: string | null
          icon?: string | null
          id?: string
          is_active?: boolean | null
          leader_id: string
          max_members?: number | null
          name: string
          organization_id: string
          updated_at?: string | null
          updated_by: string
        }
        Update: {
          color?: string | null
          created_at?: string | null
          created_by?: string
          description?: string | null
          icon?: string | null
          id?: string
          is_active?: boolean | null
          leader_id?: string
          max_members?: number | null
          name?: string
          organization_id?: string
          updated_at?: string | null
          updated_by?: string
        }
        Relationships: [
          {
            foreignKeyName: "leadership_groups_leader_id_fkey"
            columns: ["leader_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "leadership_groups_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      leads: {
        Row: {
          ai_action_count: number | null
          ai_action_history: Json | null
          ai_extracted_data: Json | null
          ai_insights: Json | null
          ai_summary: string | null
          assigned_agent: string | null
          buyer_status: string | null
          campaign_id: string | null
          contact_id: string
          conversation_summary: string | null
          conversion_probability: number | null
          conversion_sent: boolean | null
          conversion_value: number | null
          created_at: string | null
          created_by: string
          email: string | null
          follow_up_date: string | null
          full_name: string | null
          id: string
          intent: Database["public"]["Enums"]["lead_intent"] | null
          interaction_history: string | null
          last_ai_action: string | null
          last_ai_action_date: string | null
          last_summary_update: string | null
          lead_score: number | null
          lead_source: string | null
          location_interest: string[] | null
          lost_at: string | null
          lost_reason: string | null
          max_price: number | null
          min_price: number | null
          next_action: string | null
          organization_id: string
          payment_method: string | null
          phone_whatsapp: string | null
          pipeline_stage: string | null
          preferred_contact_channel: string | null
          preferred_contact_identifier: string | null
          property_id: string | null
          property_type: string | null
          purchase_timeline: string | null
          qualified_at: string | null
          quality_score: number | null
          score: number | null
          search_objective: string | null
          sentiment: Database["public"]["Enums"]["sentiment"] | null
          sentiment_analysis: string | null
          source: string
          specific_details: string | null
          status: Database["public"]["Enums"]["lead_status"] | null
          tags: string[] | null
          updated_at: string | null
          updated_by: string
          utm_campaign: string | null
          utm_medium: string | null
          utm_source: string | null
          won_at: string | null
        }
        Insert: {
          ai_action_count?: number | null
          ai_action_history?: Json | null
          ai_extracted_data?: Json | null
          ai_insights?: Json | null
          ai_summary?: string | null
          assigned_agent?: string | null
          buyer_status?: string | null
          campaign_id?: string | null
          contact_id: string
          conversation_summary?: string | null
          conversion_probability?: number | null
          conversion_sent?: boolean | null
          conversion_value?: number | null
          created_at?: string | null
          created_by: string
          email?: string | null
          follow_up_date?: string | null
          full_name?: string | null
          id?: string
          intent?: Database["public"]["Enums"]["lead_intent"] | null
          interaction_history?: string | null
          last_ai_action?: string | null
          last_ai_action_date?: string | null
          last_summary_update?: string | null
          lead_score?: number | null
          lead_source?: string | null
          location_interest?: string[] | null
          lost_at?: string | null
          lost_reason?: string | null
          max_price?: number | null
          min_price?: number | null
          next_action?: string | null
          organization_id: string
          payment_method?: string | null
          phone_whatsapp?: string | null
          pipeline_stage?: string | null
          preferred_contact_channel?: string | null
          preferred_contact_identifier?: string | null
          property_id?: string | null
          property_type?: string | null
          purchase_timeline?: string | null
          qualified_at?: string | null
          quality_score?: number | null
          score?: number | null
          search_objective?: string | null
          sentiment?: Database["public"]["Enums"]["sentiment"] | null
          sentiment_analysis?: string | null
          source: string
          specific_details?: string | null
          status?: Database["public"]["Enums"]["lead_status"] | null
          tags?: string[] | null
          updated_at?: string | null
          updated_by: string
          utm_campaign?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          won_at?: string | null
        }
        Update: {
          ai_action_count?: number | null
          ai_action_history?: Json | null
          ai_extracted_data?: Json | null
          ai_insights?: Json | null
          ai_summary?: string | null
          assigned_agent?: string | null
          buyer_status?: string | null
          campaign_id?: string | null
          contact_id?: string
          conversation_summary?: string | null
          conversion_probability?: number | null
          conversion_sent?: boolean | null
          conversion_value?: number | null
          created_at?: string | null
          created_by?: string
          email?: string | null
          follow_up_date?: string | null
          full_name?: string | null
          id?: string
          intent?: Database["public"]["Enums"]["lead_intent"] | null
          interaction_history?: string | null
          last_ai_action?: string | null
          last_ai_action_date?: string | null
          last_summary_update?: string | null
          lead_score?: number | null
          lead_source?: string | null
          location_interest?: string[] | null
          lost_at?: string | null
          lost_reason?: string | null
          max_price?: number | null
          min_price?: number | null
          next_action?: string | null
          organization_id?: string
          payment_method?: string | null
          phone_whatsapp?: string | null
          pipeline_stage?: string | null
          preferred_contact_channel?: string | null
          preferred_contact_identifier?: string | null
          property_id?: string | null
          property_type?: string | null
          purchase_timeline?: string | null
          qualified_at?: string | null
          quality_score?: number | null
          score?: number | null
          search_objective?: string | null
          sentiment?: Database["public"]["Enums"]["sentiment"] | null
          sentiment_analysis?: string | null
          source?: string
          specific_details?: string | null
          status?: Database["public"]["Enums"]["lead_status"] | null
          tags?: string[] | null
          updated_at?: string | null
          updated_by?: string
          utm_campaign?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          won_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "leads_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "leads_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "leads_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "leads_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      llm_providers: {
        Row: {
          api_key: string
          base_url: string
          cost_per_1k_tokens: number | null
          created_at: string | null
          created_by: string | null
          default_model: string | null
          id: string
          is_active: boolean | null
          last_used_at: string | null
          max_tokens: number | null
          models: string[] | null
          name: string
          organization_id: string
          provider_type: string
          temperature: number | null
          total_cost_usd: number | null
          total_tokens_used: number | null
          updated_at: string | null
          updated_by: string | null
          usage_count: number | null
        }
        Insert: {
          api_key: string
          base_url: string
          cost_per_1k_tokens?: number | null
          created_at?: string | null
          created_by?: string | null
          default_model?: string | null
          id?: string
          is_active?: boolean | null
          last_used_at?: string | null
          max_tokens?: number | null
          models?: string[] | null
          name: string
          organization_id: string
          provider_type: string
          temperature?: number | null
          total_cost_usd?: number | null
          total_tokens_used?: number | null
          updated_at?: string | null
          updated_by?: string | null
          usage_count?: number | null
        }
        Update: {
          api_key?: string
          base_url?: string
          cost_per_1k_tokens?: number | null
          created_at?: string | null
          created_by?: string | null
          default_model?: string | null
          id?: string
          is_active?: boolean | null
          last_used_at?: string | null
          max_tokens?: number | null
          models?: string[] | null
          name?: string
          organization_id?: string
          provider_type?: string
          temperature?: number | null
          total_cost_usd?: number | null
          total_tokens_used?: number | null
          updated_at?: string | null
          updated_by?: string | null
          usage_count?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "llm_providers_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "llm_providers_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "llm_providers_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      memberships: {
        Row: {
          created_at: string | null
          created_by: string
          id: string
          is_active: boolean | null
          organization_id: string
          permissions: Json | null
          role: Database["public"]["Enums"]["user_role"]
          updated_at: string | null
          updated_by: string
          user_id: string
        }
        Insert: {
          created_at?: string | null
          created_by: string
          id?: string
          is_active?: boolean | null
          organization_id: string
          permissions?: Json | null
          role: Database["public"]["Enums"]["user_role"]
          updated_at?: string | null
          updated_by: string
          user_id: string
        }
        Update: {
          created_at?: string | null
          created_by?: string
          id?: string
          is_active?: boolean | null
          organization_id?: string
          permissions?: Json | null
          role?: Database["public"]["Enums"]["user_role"]
          updated_at?: string | null
          updated_by?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "memberships_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "memberships_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      messages: {
        Row: {
          agent_id: string | null
          ai_insights: Json | null
          ai_processed: boolean | null
          channel: Database["public"]["Enums"]["message_channel"]
          contact_id: string
          content: string
          created_at: string | null
          created_by: string | null
          direction: Database["public"]["Enums"]["message_direction"]
          escalation_reason: string | null
          external_id: string | null
          id: string
          media_type: string | null
          media_url: string | null
          organization_id: string
          status: Database["public"]["Enums"]["message_status"] | null
          thread_id: string
          transfer_timestamp: string | null
          updated_at: string | null
          updated_by: string
        }
        Insert: {
          agent_id?: string | null
          ai_insights?: Json | null
          ai_processed?: boolean | null
          channel: Database["public"]["Enums"]["message_channel"]
          contact_id: string
          content: string
          created_at?: string | null
          // ✅ status NÃO deve ser incluído - usa DEFAULT do banco
          created_by?: string | null
          direction: Database["public"]["Enums"]["message_direction"]
          escalation_reason?: string | null
          external_id?: string | null
          id?: string
          media_type?: string | null
          media_url?: string | null
          organization_id: string
          status?: Database["public"]["Enums"]["message_status"] | null
          thread_id: string
          transfer_timestamp?: string | null
          updated_at?: string | null
          updated_by: string
        }
        Update: {
          agent_id?: string | null
          ai_insights?: Json | null
          ai_processed?: boolean | null
          channel?: Database["public"]["Enums"]["message_channel"]
          contact_id?: string
          content?: string
          created_at?: string | null
          created_by?: string | null
          direction?: Database["public"]["Enums"]["message_direction"]
          escalation_reason?: string | null
          external_id?: string | null
          id?: string
          media_type?: string | null
          media_url?: string | null
          organization_id?: string
          status?: Database["public"]["Enums"]["message_status"] | null
          thread_id?: string
          transfer_timestamp?: string | null
          updated_at?: string | null
          updated_by?: string
        }
        Relationships: [
          {
            foreignKeyName: "messages_agent_id_fkey"
            columns: ["agent_id"]
            isOneToOne: false
            referencedRelation: "ai_agents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      organization_settings: {
        Row: {
          ai_auto_qualify_leads: boolean | null
          ai_auto_respond: boolean | null
          ai_daily_limit_usd: number | null
          ai_features_enabled: boolean | null
          ai_monthly_limit_usd: number | null
          business_hours: Json | null
          created_at: string | null
          created_by: string | null
          currency: string | null
          custom_settings: Json | null
          date_format: string | null
          default_llm_provider_id: string | null
          features: Json | null
          id: string
          language: string | null
          notifications: Json | null
          organization_id: string
          timezone: string | null
          updated_at: string | null
          updated_by: string | null
        }
        Insert: {
          ai_auto_qualify_leads?: boolean | null
          ai_auto_respond?: boolean | null
          ai_daily_limit_usd?: number | null
          ai_features_enabled?: boolean | null
          ai_monthly_limit_usd?: number | null
          business_hours?: Json | null
          created_at?: string | null
          created_by?: string | null
          currency?: string | null
          custom_settings?: Json | null
          date_format?: string | null
          default_llm_provider_id?: string | null
          features?: Json | null
          id?: string
          language?: string | null
          notifications?: Json | null
          organization_id: string
          timezone?: string | null
          updated_at?: string | null
          updated_by?: string | null
        }
        Update: {
          ai_auto_qualify_leads?: boolean | null
          ai_auto_respond?: boolean | null
          ai_daily_limit_usd?: number | null
          ai_features_enabled?: boolean | null
          ai_monthly_limit_usd?: number | null
          business_hours?: Json | null
          created_at?: string | null
          created_by?: string | null
          currency?: string | null
          custom_settings?: Json | null
          date_format?: string | null
          default_llm_provider_id?: string | null
          features?: Json | null
          id?: string
          language?: string | null
          notifications?: Json | null
          organization_id?: string
          timezone?: string | null
          updated_at?: string | null
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "organization_settings_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "organization_settings_default_llm_provider_id_fkey"
            columns: ["default_llm_provider_id"]
            isOneToOne: false
            referencedRelation: "llm_providers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "organization_settings_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: true
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "organization_settings_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      organizations: {
        Row: {
          address: Json | null
          billing_email: string | null
          created_at: string | null
          created_by: string
          currency: string | null
          id: string
          is_active: boolean | null
          language: string | null
          logo_url: string | null
          name: string
          organization_type:
            | Database["public"]["Enums"]["organization_type"]
            | null
          parent_organization_id: string | null
          phone: string | null
          primary_color: string | null
          secondary_color: string | null
          settings: Json | null
          slug: string
          subscription_status:
            | Database["public"]["Enums"]["subscription_status"]
            | null
          subscription_type_id: string | null
          support_email: string | null
          timezone: string | null
          trial_ends_at: string | null
          updated_at: string | null
          updated_by: string
          website: string | null
        }
        Insert: {
          address?: Json | null
          billing_email?: string | null
          created_at?: string | null
          created_by: string
          currency?: string | null
          id?: string
          is_active?: boolean | null
          language?: string | null
          logo_url?: string | null
          name: string
          organization_type?:
            | Database["public"]["Enums"]["organization_type"]
            | null
          parent_organization_id?: string | null
          phone?: string | null
          primary_color?: string | null
          secondary_color?: string | null
          settings?: Json | null
          slug: string
          subscription_status?:
            | Database["public"]["Enums"]["subscription_status"]
            | null
          subscription_type_id?: string | null
          support_email?: string | null
          timezone?: string | null
          trial_ends_at?: string | null
          updated_at?: string | null
          updated_by: string
          website?: string | null
        }
        Update: {
          address?: Json | null
          billing_email?: string | null
          created_at?: string | null
          created_by?: string
          currency?: string | null
          id?: string
          is_active?: boolean | null
          language?: string | null
          logo_url?: string | null
          name?: string
          organization_type?:
            | Database["public"]["Enums"]["organization_type"]
            | null
          parent_organization_id?: string | null
          phone?: string | null
          primary_color?: string | null
          secondary_color?: string | null
          settings?: Json | null
          slug?: string
          subscription_status?:
            | Database["public"]["Enums"]["subscription_status"]
            | null
          subscription_type_id?: string | null
          support_email?: string | null
          timezone?: string | null
          trial_ends_at?: string | null
          updated_at?: string | null
          updated_by?: string
          website?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "organizations_parent_organization_id_fkey"
            columns: ["parent_organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "organizations_subscription_type_id_fkey"
            columns: ["subscription_type_id"]
            isOneToOne: false
            referencedRelation: "subscription_types"
            referencedColumns: ["id"]
          },
        ]
      }
      properties: {
        Row: {
          accepts_pets: boolean | null
          address: Json | null
          area: number | null
          availability_status: string | null
          available_from: string | null
          bathrooms: number | null
          bedrooms: number | null
          brokerage_fee_amount: number | null
          brokerage_fee_percent: number | null
          building_manager_name: string | null
          building_manager_phone: string | null
          building_name: string | null
          built_area: number | null
          complement: string | null
          condominium_fee: number | null
          contact_email: string | null
          contact_phone: string | null
          contract_expiry_date: string | null
          created_at: string | null
          created_by: string
          description: string | null
          documents: string[] | null
          features: string[] | null
          floor: number | null
          furnished: boolean | null
          has_barbecue: boolean | null
          has_concierge: boolean | null
          has_elevator: boolean | null
          has_garden: boolean | null
          has_gym: boolean | null
          has_party_room: boolean | null
          has_playground: boolean | null
          has_pool: boolean | null
          has_security_24h: boolean | null
          has_terrace: boolean | null
          highlights: string[] | null
          id: string
          images: string[] | null
          internal_notes: string | null
          iptu: number | null
          is_active: boolean | null
          land_area: number | null
          last_inspection_date: string | null
          latitude: number | null
          longitude: number | null
          neighborhood: string | null
          organization_id: string
          parking_spaces: number | null
          price: number | null
          price_type: Database["public"]["Enums"]["price_type"] | null
          property_code: string | null
          public_notes: string | null
          registration_number: string | null
          special_conditions: string | null
          status: Database["public"]["Enums"]["property_status"] | null
          street: string | null
          street_number: string | null
          suites: number | null
          title: string
          total_area: number | null
          total_floors: number | null
          type: Database["public"]["Enums"]["property_type"]
          unit_number: string | null
          updated_at: string | null
          updated_by: string
          videos: string[] | null
          virtual_tour_url: string | null
          year_built: number | null
          zip_code: string | null
        }
        Insert: {
          accepts_pets?: boolean | null
          address?: Json | null
          area?: number | null
          availability_status?: string | null
          available_from?: string | null
          bathrooms?: number | null
          bedrooms?: number | null
          brokerage_fee_amount?: number | null
          brokerage_fee_percent?: number | null
          building_manager_name?: string | null
          building_manager_phone?: string | null
          building_name?: string | null
          built_area?: number | null
          complement?: string | null
          condominium_fee?: number | null
          contact_email?: string | null
          contact_phone?: string | null
          contract_expiry_date?: string | null
          created_at?: string | null
          created_by: string
          description?: string | null
          documents?: string[] | null
          features?: string[] | null
          floor?: number | null
          furnished?: boolean | null
          has_barbecue?: boolean | null
          has_concierge?: boolean | null
          has_elevator?: boolean | null
          has_garden?: boolean | null
          has_gym?: boolean | null
          has_party_room?: boolean | null
          has_playground?: boolean | null
          has_pool?: boolean | null
          has_security_24h?: boolean | null
          has_terrace?: boolean | null
          highlights?: string[] | null
          id?: string
          images?: string[] | null
          internal_notes?: string | null
          iptu?: number | null
          is_active?: boolean | null
          land_area?: number | null
          last_inspection_date?: string | null
          latitude?: number | null
          longitude?: number | null
          neighborhood?: string | null
          organization_id: string
          parking_spaces?: number | null
          price?: number | null
          price_type?: Database["public"]["Enums"]["price_type"] | null
          property_code?: string | null
          public_notes?: string | null
          registration_number?: string | null
          special_conditions?: string | null
          status?: Database["public"]["Enums"]["property_status"] | null
          street?: string | null
          street_number?: string | null
          suites?: number | null
          title: string
          total_area?: number | null
          total_floors?: number | null
          type: Database["public"]["Enums"]["property_type"]
          unit_number?: string | null
          updated_at?: string | null
          updated_by: string
          videos?: string[] | null
          virtual_tour_url?: string | null
          year_built?: number | null
          zip_code?: string | null
        }
        Update: {
          accepts_pets?: boolean | null
          address?: Json | null
          area?: number | null
          availability_status?: string | null
          available_from?: string | null
          bathrooms?: number | null
          bedrooms?: number | null
          brokerage_fee_amount?: number | null
          brokerage_fee_percent?: number | null
          building_manager_name?: string | null
          building_manager_phone?: string | null
          building_name?: string | null
          built_area?: number | null
          complement?: string | null
          condominium_fee?: number | null
          contact_email?: string | null
          contact_phone?: string | null
          contract_expiry_date?: string | null
          created_at?: string | null
          created_by?: string
          description?: string | null
          documents?: string[] | null
          features?: string[] | null
          floor?: number | null
          furnished?: boolean | null
          has_barbecue?: boolean | null
          has_concierge?: boolean | null
          has_elevator?: boolean | null
          has_garden?: boolean | null
          has_gym?: boolean | null
          has_party_room?: boolean | null
          has_playground?: boolean | null
          has_pool?: boolean | null
          has_security_24h?: boolean | null
          has_terrace?: boolean | null
          highlights?: string[] | null
          id?: string
          images?: string[] | null
          internal_notes?: string | null
          iptu?: number | null
          is_active?: boolean | null
          land_area?: number | null
          last_inspection_date?: string | null
          latitude?: number | null
          longitude?: number | null
          neighborhood?: string | null
          organization_id?: string
          parking_spaces?: number | null
          price?: number | null
          price_type?: Database["public"]["Enums"]["price_type"] | null
          property_code?: string | null
          public_notes?: string | null
          registration_number?: string | null
          special_conditions?: string | null
          status?: Database["public"]["Enums"]["property_status"] | null
          street?: string | null
          street_number?: string | null
          suites?: number | null
          title?: string
          total_area?: number | null
          total_floors?: number | null
          type?: Database["public"]["Enums"]["property_type"]
          unit_number?: string | null
          updated_at?: string | null
          updated_by?: string
          videos?: string[] | null
          virtual_tour_url?: string | null
          year_built?: number | null
          zip_code?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "properties_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      reminders: {
        Row: {
          completed: boolean | null
          created_at: string | null
          created_by: string
          description: string | null
          due_date: string
          id: string
          lead_id: string
          organization_id: string
          priority: string | null
          title: string
          type: string
          updated_at: string | null
          updated_by: string
        }
        Insert: {
          completed?: boolean | null
          created_at?: string | null
          created_by: string
          description?: string | null
          due_date: string
          id?: string
          lead_id: string
          organization_id: string
          priority?: string | null
          title: string
          type: string
          updated_at?: string | null
          updated_by: string
        }
        Update: {
          completed?: boolean | null
          created_at?: string | null
          created_by?: string
          description?: string | null
          due_date?: string
          id?: string
          lead_id?: string
          organization_id?: string
          priority?: string | null
          title?: string
          type?: string
          updated_at?: string | null
          updated_by?: string
        }
        Relationships: [
          {
            foreignKeyName: "reminders_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reminders_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      subscription_limits: {
        Row: {
          created_at: string | null
          id: string
          is_unlimited: boolean | null
          limit_name: string
          limit_type: string
          limit_value: number | null
          subscription_type_id: string
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          is_unlimited?: boolean | null
          limit_name: string
          limit_type: string
          limit_value?: number | null
          subscription_type_id: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          is_unlimited?: boolean | null
          limit_name?: string
          limit_type?: string
          limit_value?: number | null
          subscription_type_id?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "subscription_limits_subscription_type_id_fkey"
            columns: ["subscription_type_id"]
            isOneToOne: false
            referencedRelation: "subscription_types"
            referencedColumns: ["id"]
          },
        ]
      }
      subscription_types: {
        Row: {
          created_at: string | null
          description: string | null
          features: Json
          id: string
          is_active: boolean | null
          limits: Json
          name: string
          pricing: Json
          type: Database["public"]["Enums"]["subscription_type"]
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          description?: string | null
          features?: Json
          id?: string
          is_active?: boolean | null
          limits?: Json
          name: string
          pricing?: Json
          type: Database["public"]["Enums"]["subscription_type"]
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          description?: string | null
          features?: Json
          id?: string
          is_active?: boolean | null
          limits?: Json
          name?: string
          pricing?: Json
          type?: Database["public"]["Enums"]["subscription_type"]
          updated_at?: string | null
        }
        Relationships: []
      }
      support_stats: {
        Row: {
          avg_resolution_time_hours: number | null
          chatbot_resolution_rate: number | null
          created_at: string | null
          date: string
          id: string
          open_tickets: number | null
          resolved_tickets: number | null
          total_tickets: number | null
          user_satisfaction: number | null
        }
        Insert: {
          avg_resolution_time_hours?: number | null
          chatbot_resolution_rate?: number | null
          created_at?: string | null
          date: string
          id?: string
          open_tickets?: number | null
          resolved_tickets?: number | null
          total_tickets?: number | null
          user_satisfaction?: number | null
        }
        Update: {
          avg_resolution_time_hours?: number | null
          chatbot_resolution_rate?: number | null
          created_at?: string | null
          date?: string
          id?: string
          open_tickets?: number | null
          resolved_tickets?: number | null
          total_tickets?: number | null
          user_satisfaction?: number | null
        }
        Relationships: []
      }
      support_tickets: {
        Row: {
          assigned_to: string | null
          category: string
          chatbot_attempts: number | null
          chatbot_responses: Json | null
          created_at: string | null
          description: string
          human_responses: Json | null
          id: string
          priority: string
          resolved_at: string | null
          status: string
          subject: string
          tags: string[] | null
          updated_at: string | null
          user_email: string
          user_id: string
          user_name: string
          version: string
        }
        Insert: {
          assigned_to?: string | null
          category?: string
          chatbot_attempts?: number | null
          chatbot_responses?: Json | null
          created_at?: string | null
          description: string
          human_responses?: Json | null
          id?: string
          priority?: string
          resolved_at?: string | null
          status?: string
          subject: string
          tags?: string[] | null
          updated_at?: string | null
          user_email: string
          user_id: string
          user_name: string
          version: string
        }
        Update: {
          assigned_to?: string | null
          category?: string
          chatbot_attempts?: number | null
          chatbot_responses?: Json | null
          created_at?: string | null
          description?: string
          human_responses?: Json | null
          id?: string
          priority?: string
          resolved_at?: string | null
          status?: string
          subject?: string
          tags?: string[] | null
          updated_at?: string | null
          user_email?: string
          user_id?: string
          user_name?: string
          version?: string
        }
        Relationships: []
      }
      tasks: {
        Row: {
          assigned_to: string | null
          completed_at: string | null
          contact_id: string | null
          created_at: string | null
          created_by: string
          description: string | null
          due_date: string | null
          id: string
          lead_id: string | null
          metadata: Json | null
          organization_id: string
          priority: Database["public"]["Enums"]["task_priority"] | null
          property_id: string | null
          status: Database["public"]["Enums"]["task_status"] | null
          title: string
          type: Database["public"]["Enums"]["task_type"]
          updated_at: string | null
          updated_by: string
        }
        Insert: {
          assigned_to?: string | null
          completed_at?: string | null
          contact_id?: string | null
          created_at?: string | null
          created_by: string
          description?: string | null
          due_date?: string | null
          id?: string
          lead_id?: string | null
          metadata?: Json | null
          organization_id: string
          priority?: Database["public"]["Enums"]["task_priority"] | null
          property_id?: string | null
          status?: Database["public"]["Enums"]["task_status"] | null
          title: string
          type: Database["public"]["Enums"]["task_type"]
          updated_at?: string | null
          updated_by: string
        }
        Update: {
          assigned_to?: string | null
          completed_at?: string | null
          contact_id?: string | null
          created_at?: string | null
          created_by?: string
          description?: string | null
          due_date?: string | null
          id?: string
          lead_id?: string | null
          metadata?: Json | null
          organization_id?: string
          priority?: Database["public"]["Enums"]["task_priority"] | null
          property_id?: string | null
          status?: Database["public"]["Enums"]["task_status"] | null
          title?: string
          type?: Database["public"]["Enums"]["task_type"]
          updated_at?: string | null
          updated_by?: string
        }
        Relationships: [
          {
            foreignKeyName: "tasks_assigned_to_fkey"
            columns: ["assigned_to"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tasks_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tasks_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tasks_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tasks_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      user_subscriptions: {
        Row: {
          broker_organization_id: string | null
          created_at: string | null
          created_by: string
          id: string
          is_active: boolean | null
          leadership_group_id: string | null
          organization_id: string | null
          permissions: Json
          role: Database["public"]["Enums"]["user_role"]
          subscription_ends_at: string | null
          subscription_features: Json
          subscription_limits: Json
          subscription_status:
            | Database["public"]["Enums"]["subscription_status"]
            | null
          subscription_type_id: string
          trial_ends_at: string | null
          updated_at: string | null
          updated_by: string
          user_id: string
        }
        Insert: {
          broker_organization_id?: string | null
          created_at?: string | null
          created_by: string
          id?: string
          is_active?: boolean | null
          leadership_group_id?: string | null
          organization_id?: string | null
          permissions?: Json
          role: Database["public"]["Enums"]["user_role"]
          subscription_ends_at?: string | null
          subscription_features?: Json
          subscription_limits?: Json
          subscription_status?:
            | Database["public"]["Enums"]["subscription_status"]
            | null
          subscription_type_id: string
          trial_ends_at?: string | null
          updated_at?: string | null
          updated_by: string
          user_id: string
        }
        Update: {
          broker_organization_id?: string | null
          created_at?: string | null
          created_by?: string
          id?: string
          is_active?: boolean | null
          leadership_group_id?: string | null
          organization_id?: string | null
          permissions?: Json
          role?: Database["public"]["Enums"]["user_role"]
          subscription_ends_at?: string | null
          subscription_features?: Json
          subscription_limits?: Json
          subscription_status?:
            | Database["public"]["Enums"]["subscription_status"]
            | null
          subscription_type_id?: string
          trial_ends_at?: string | null
          updated_at?: string | null
          updated_by?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_subscriptions_broker_organization_id_fkey"
            columns: ["broker_organization_id"]
            isOneToOne: false
            referencedRelation: "broker_organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_subscriptions_leadership_group_id_fkey"
            columns: ["leadership_group_id"]
            isOneToOne: false
            referencedRelation: "leadership_groups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_subscriptions_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_subscriptions_subscription_type_id_fkey"
            columns: ["subscription_type_id"]
            isOneToOne: false
            referencedRelation: "subscription_types"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_subscriptions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      users: {
        Row: {
          avatar_url: string | null
          created_at: string | null
          email: string
          full_name: string
          id: string
          is_active: boolean | null
          language: string | null
          last_sign_in_at: string | null
          metadata: Json | null
          phone: string | null
          primary_organization_id: string | null
          stripe_customer_id: string | null
          subscription_status:
            | Database["public"]["Enums"]["subscription_status"]
            | null
          subscription_type_id: string | null
          timezone: string | null
          updated_at: string | null
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string | null
          email: string
          full_name: string
          id?: string
          is_active?: boolean | null
          language?: string | null
          last_sign_in_at?: string | null
          metadata?: Json | null
          phone?: string | null
          primary_organization_id?: string | null
          stripe_customer_id?: string | null
          subscription_status?:
            | Database["public"]["Enums"]["subscription_status"]
            | null
          subscription_type_id?: string | null
          timezone?: string | null
          updated_at?: string | null
        }
        Update: {
          avatar_url?: string | null
          created_at?: string | null
          email?: string
          full_name?: string
          id?: string
          is_active?: boolean | null
          language?: string | null
          last_sign_in_at?: string | null
          metadata?: Json | null
          phone?: string | null
          primary_organization_id?: string | null
          stripe_customer_id?: string | null
          subscription_status?:
            | Database["public"]["Enums"]["subscription_status"]
            | null
          subscription_type_id?: string | null
          timezone?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "users_primary_organization_id_fkey"
            columns: ["primary_organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "users_subscription_type_id_fkey"
            columns: ["subscription_type_id"]
            isOneToOne: false
            referencedRelation: "subscription_types"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      ai_credit_balances: {
        Row: {
          credits_purchased: number
          credits_remaining: number
          credits_used: number
          last_purchase_at: string | null
          last_transaction_at: string | null
          last_usage_at: string | null
          organization_id: string
          organization_name: string
          total_transactions: number
        }
      }
      [_ in never]: never
    }
    Functions: {
      calculate_lead_score: {
        Args: { lead_data: Database["public"]["Tables"]["leads"]["Row"] }
        Returns: number
      }
      escalate_conversation_to_human: {
        Args: {
          p_conversation_id: string
          p_reason: string
          p_updated_by: string
        }
        Returns: undefined
      }
      extract_utm_params: { Args: { url: string }; Returns: Json }
      get_conversations_with_agent_context: {
        Args: {
          p_agent_id?: string
          p_limit?: number
          p_offset?: number
          p_organization_id?: string
          p_status?: Database["public"]["Enums"]["conversation_status"]
        }
        Returns: {
          agent_id: string
          agent_name: string
          contact_id: string
          contact_name: string
          contact_phone: string
          conversation_id: string
          last_message: string
          last_message_time: string
          priority: Database["public"]["Enums"]["priority_level"]
          status: Database["public"]["Enums"]["conversation_status"]
          tags: string[]
          unread_count: number
        }[]
      }
      get_organization_hierarchy: {
        Args: { org_id: string }
        Returns: {
          level: number
          organization_id: string
          organization_name: string
          organization_type: Database["public"]["Enums"]["organization_type"]
          parent_organization_id: string
        }[]
      }
      get_support_stats: {
        Args: never
        Returns: {
          avg_resolution_time: number
          chatbot_resolution_rate: number
          open_tickets: number
          resolved_tickets: number
          total_tickets: number
          user_satisfaction: number
        }[]
      }
      get_user_organization_ids: {
        Args: { user_id: string }
        Returns: {
          organization_id: string
        }[]
      }
      get_user_subscription_info: {
        Args: { user_id: string }
        Returns: {
          broker_organization_id: string
          features: Json
          leadership_group_id: string
          limits: Json
          organization_id: string
          permissions: Json
          role: Database["public"]["Enums"]["user_role"]
          subscription_type: Database["public"]["Enums"]["subscription_type"]
        }[]
      }
      search_knowledge_base: {
        Args: { search_query: string; target_version?: string }
        Returns: {
          category: string
          content: string
          id: string
          relevance_score: number
          tags: string[]
          title: string
          version: string
        }[]
      }
      user_has_permission: {
        Args: { permission_name: string; user_id: string }
        Returns: boolean
      }
      user_has_role_in_org: {
        Args: {
          org_id: string
          required_role: Database["public"]["Enums"]["user_role"]
          user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      agent_communication_style: "FORMAL" | "NORMAL" | "DESCONTRAIDA"
      agent_purpose: "SUPORTE" | "VENDAS" | "USO_PESSOAL"
      audit_action: "INSERT" | "UPDATE" | "DELETE"
      channel_type:
        | "WHATSAPP_META"
        | "WHATSAPP_WEB"
        | "INSTAGRAM"
        | "MESSENGER"
        | "TELEGRAM"
        | "MERCADO_LIVRE"
        | "WEB_CHAT"
        | "SMS"
      conversation_status:
        | "ai_handling"
        | "human_handling"
        | "closed"
        | "escalated"
      document_status: "approved" | "pending" | "rejected"
      document_type:
        | "contract"
        | "images"
        | "video"
        | "report"
        | "blueprint"
        | "other"
      integration_type:
        | "ELEVENLABS"
        | "GOOGLE_CALENDAR"
        | "PLUG_CHAT"
        | "E_VENDI"
        | "CANVA"
        | "SHOPIFY"
        | "ZAPIER"
        | "VAPI"
        | "NOTION"
        | "STRIPE"
      lead_intent: "BUY" | "RENT" | "INVEST" | "UNKNOWN"
      lead_status: "NEW" | "QUALIFIED" | "NEGOTIATION" | "WON" | "LOST"
      message_channel: "WHATSAPP" | "INSTAGRAM" | "MESSENGER" | "EMAIL" | "SMS"
      message_direction: "INBOUND" | "OUTBOUND"
      message_status: "SENT" | "DELIVERED" | "READ" | "FAILED"
      organization_type: "BROKER_ORG" | "IMOBILIARIA_ORG" | "CORRETOR_ORG"
      price_type: "SALE" | "RENT" | "BOTH"
      priority_level: "low" | "normal" | "high" | "urgent"
      property_status: "AVAILABLE" | "SOLD" | "RENTED" | "WITHDRAWN"
      property_type: "APARTMENT" | "HOUSE" | "COMMERCIAL" | "LAND" | "OTHER"
      sentiment: "POSITIVE" | "NEUTRAL" | "NEGATIVE"
      subscription_status:
        | "ACTIVE"
        | "INACTIVE"
        | "SUSPENDED"
        | "CANCELLED"
        | "TRIAL"
      subscription_type: "BROKER" | "IMOBILIARIA" | "CORRETOR"
      task_priority: "LOW" | "MEDIUM" | "HIGH" | "URGENT"
      task_status: "PENDING" | "IN_PROGRESS" | "COMPLETED" | "CANCELLED"
      task_type: "CALL" | "EMAIL" | "MEETING" | "FOLLOW_UP" | "OTHER"
      training_type: "TEXT" | "WEBSITE" | "VIDEO" | "DOCUMENT"
      user_role:
        | "OWNER"
        | "ADMIN"
        | "AGENT"
        | "ASSISTANT"
        | "VIEWER"
        | "BROKER"
        | "IMOBILIARIA_OWNER"
        | "LEADERSHIP_GROUP"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {
      agent_communication_style: ["FORMAL", "NORMAL", "DESCONTRAIDA"],
      agent_purpose: ["SUPORTE", "VENDAS", "USO_PESSOAL"],
      audit_action: ["INSERT", "UPDATE", "DELETE"],
      channel_type: [
        "WHATSAPP_META",
        "WHATSAPP_WEB",
        "INSTAGRAM",
        "MESSENGER",
        "TELEGRAM",
        "MERCADO_LIVRE",
        "WEB_CHAT",
        "SMS",
      ],
      conversation_status: [
        "ai_handling",
        "human_handling",
        "closed",
        "escalated",
      ],
      document_status: ["approved", "pending", "rejected"],
      document_type: [
        "contract",
        "images",
        "video",
        "report",
        "blueprint",
        "other",
      ],
      integration_type: [
        "ELEVENLABS",
        "GOOGLE_CALENDAR",
        "PLUG_CHAT",
        "E_VENDI",
        "CANVA",
        "SHOPIFY",
        "ZAPIER",
        "VAPI",
        "NOTION",
        "STRIPE",
      ],
      lead_intent: ["BUY", "RENT", "INVEST", "UNKNOWN"],
      lead_status: ["NEW", "QUALIFIED", "NEGOTIATION", "WON", "LOST"],
      message_channel: ["WHATSAPP", "INSTAGRAM", "MESSENGER", "EMAIL", "SMS"],
      message_direction: ["INBOUND", "OUTBOUND"],
      message_status: ["SENT", "DELIVERED", "READ", "FAILED"],
      organization_type: ["BROKER_ORG", "IMOBILIARIA_ORG", "CORRETOR_ORG"],
      price_type: ["SALE", "RENT", "BOTH"],
      priority_level: ["low", "normal", "high", "urgent"],
      property_status: ["AVAILABLE", "SOLD", "RENTED", "WITHDRAWN"],
      property_type: ["APARTMENT", "HOUSE", "COMMERCIAL", "LAND", "OTHER"],
      sentiment: ["POSITIVE", "NEUTRAL", "NEGATIVE"],
      subscription_status: [
        "ACTIVE",
        "INACTIVE",
        "SUSPENDED",
        "CANCELLED",
        "TRIAL",
      ],
      subscription_type: ["BROKER", "IMOBILIARIA", "CORRETOR"],
      task_priority: ["LOW", "MEDIUM", "HIGH", "URGENT"],
      task_status: ["PENDING", "IN_PROGRESS", "COMPLETED", "CANCELLED"],
      task_type: ["CALL", "EMAIL", "MEETING", "FOLLOW_UP", "OTHER"],
      training_type: ["TEXT", "WEBSITE", "VIDEO", "DOCUMENT"],
      user_role: [
        "OWNER",
        "ADMIN",
        "AGENT",
        "ASSISTANT",
        "VIEWER",
        "BROKER",
        "IMOBILIARIA_OWNER",
        "LEADERSHIP_GROUP",
      ],
    },
  },
} as const

