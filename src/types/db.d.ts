// Database Types for KARLA360
// Generated: 2025-01-24
// Description: TypeScript types for Supabase database tables

export interface Database {
  public: {
    Tables: {
      // Existing tables (referenced for foreign keys)
      organizations: {
        Row: {
          id: string
          name: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          created_at?: string
          updated_at?: string
        }
      }
      properties: {
        Row: {
          id: string
          organization_id: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          organization_id: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          organization_id?: string
          created_at?: string
          updated_at?: string
        }
      }
      user_organizations: {
        Row: {
          user_id: string
          organization_id: string
          role: string
          created_at: string
        }
        Insert: {
          user_id: string
          organization_id: string
          role: string
          created_at?: string
        }
        Update: {
          user_id?: string
          organization_id?: string
          role?: string
          created_at?: string
        }
      }
      
      // New IA Conversion Tables
      showcases: {
        Row: {
          id: string
          organization_id: string
          property_id: string | null
          created_by: string
          title: string
          slug: string
          description: string | null
          template_type: 'modern' | 'luxury' | 'minimalist'
          content: Record<string, any>
          custom_content: Record<string, any> | null
          meta_title: string | null
          meta_description: string | null
          meta_pixel_id: string | null
          google_tracking_id: string | null
          google_tag_manager_id: string | null
          is_active: boolean
          is_public: boolean
          view_count: number
          created_at: string
          updated_at: string
          published_at: string | null
        }
        Insert: {
          id?: string
          organization_id: string
          property_id?: string | null
          created_by: string
          title: string
          slug: string
          description?: string | null
          template_type?: 'modern' | 'luxury' | 'minimalist'
          content?: Record<string, any>
          custom_content?: Record<string, any> | null
          meta_title?: string | null
          meta_description?: string | null
          meta_pixel_id?: string | null
          google_tracking_id?: string | null
          google_tag_manager_id?: string | null
          is_active?: boolean
          is_public?: boolean
          view_count?: number
          created_at?: string
          updated_at?: string
          published_at?: string | null
        }
        Update: {
          id?: string
          organization_id?: string
          property_id?: string | null
          created_by?: string
          title?: string
          slug?: string
          description?: string | null
          template_type?: 'modern' | 'luxury' | 'minimalist'
          content?: Record<string, any>
          custom_content?: Record<string, any> | null
          meta_title?: string | null
          meta_description?: string | null
          meta_pixel_id?: string | null
          google_tracking_id?: string | null
          google_tag_manager_id?: string | null
          is_active?: boolean
          is_public?: boolean
          view_count?: number
          created_at?: string
          updated_at?: string
          published_at?: string | null
        }
      }
      
      integrations: {
        Row: {
          id: string
          organization_id: string
          created_by: string
          integration_type: 'meta_ads' | 'google_ads' | 'linkedin_ads'
          meta_access_token: string | null
          meta_ad_account_id: string | null
          meta_page_id: string | null
          meta_app_id: string | null
          meta_app_secret: string | null
          google_ads_customer_id: string | null
          google_ads_developer_token: string | null
          is_active: boolean
          expires_at: string | null
          last_sync_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          organization_id: string
          created_by: string
          integration_type: 'meta_ads' | 'google_ads' | 'linkedin_ads'
          meta_access_token?: string | null
          meta_ad_account_id?: string | null
          meta_page_id?: string | null
          meta_app_id?: string | null
          meta_app_secret?: string | null
          google_ads_customer_id?: string | null
          google_ads_developer_token?: string | null
          is_active?: boolean
          expires_at?: string | null
          last_sync_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          organization_id?: string
          created_by?: string
          integration_type?: 'meta_ads' | 'google_ads' | 'linkedin_ads'
          meta_access_token?: string | null
          meta_ad_account_id?: string | null
          meta_page_id?: string | null
          meta_app_id?: string | null
          meta_app_secret?: string | null
          google_ads_customer_id?: string | null
          google_ads_developer_token?: string | null
          is_active?: boolean
          expires_at?: string | null
          last_sync_at?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      
      ad_campaigns: {
        Row: {
          id: string
          organization_id: string
          integration_id: string
          property_id: string | null
          created_by: string
          name: string
          description: string | null
          meta_campaign_id: string | null
          meta_adset_id: string | null
          meta_ad_id: string | null
          budget_daily: number | null
          budget_total: number | null
          currency: string
          status: 'draft' | 'active' | 'paused' | 'completed' | 'archived'
          target_audience: Record<string, any>
          target_locations: Record<string, any>
          target_interests: Record<string, any>
          ad_creative: Record<string, any>
          ad_copy: string | null
          ad_headline: string | null
          ad_description: string | null
          ad_image_url: string | null
          ad_video_url: string | null
          impressions: number
          clicks: number
          conversions: number
          spend: number
          ctr: number
          cpc: number
          cpm: number
          roas: number
          created_at: string
          updated_at: string
          started_at: string | null
          ended_at: string | null
        }
        Insert: {
          id?: string
          organization_id: string
          integration_id: string
          property_id?: string | null
          created_by: string
          name: string
          description?: string | null
          meta_campaign_id?: string | null
          meta_adset_id?: string | null
          meta_ad_id?: string | null
          budget_daily?: number | null
          budget_total?: number | null
          currency?: string
          status?: 'draft' | 'active' | 'paused' | 'completed' | 'archived'
          target_audience?: Record<string, any>
          target_locations?: Record<string, any>
          target_interests?: Record<string, any>
          ad_creative?: Record<string, any>
          ad_copy?: string | null
          ad_headline?: string | null
          ad_description?: string | null
          ad_image_url?: string | null
          ad_video_url?: string | null
          impressions?: number
          clicks?: number
          conversions?: number
          spend?: number
          ctr?: number
          cpc?: number
          cpm?: number
          roas?: number
          created_at?: string
          updated_at?: string
          started_at?: string | null
          ended_at?: string | null
        }
        Update: {
          id?: string
          organization_id?: string
          integration_id?: string
          property_id?: string | null
          created_by?: string
          name?: string
          description?: string | null
          meta_campaign_id?: string | null
          meta_adset_id?: string | null
          meta_ad_id?: string | null
          budget_daily?: number | null
          budget_total?: number | null
          currency?: string
          status?: 'draft' | 'active' | 'paused' | 'completed' | 'archived'
          target_audience?: Record<string, any>
          target_locations?: Record<string, any>
          target_interests?: Record<string, any>
          ad_creative?: Record<string, any>
          ad_copy?: string | null
          ad_headline?: string | null
          ad_description?: string | null
          ad_image_url?: string | null
          ad_video_url?: string | null
          impressions?: number
          clicks?: number
          conversions?: number
          spend?: number
          ctr?: number
          cpc?: number
          cpm?: number
          roas?: number
          created_at?: string
          updated_at?: string
          started_at?: string | null
          ended_at?: string | null
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
  }
}

// Convenience types for easier usage
export type Showcase = Database['public']['Tables']['showcases']['Row']
export type ShowcaseInsert = Database['public']['Tables']['showcases']['Insert']
export type ShowcaseUpdate = Database['public']['Tables']['showcases']['Update']

export type Integration = Database['public']['Tables']['integrations']['Row']
export type IntegrationInsert = Database['public']['Tables']['integrations']['Insert']
export type IntegrationUpdate = Database['public']['Tables']['integrations']['Update']

export type AdCampaign = Database['public']['Tables']['ad_campaigns']['Row']
export type AdCampaignInsert = Database['public']['Tables']['ad_campaigns']['Insert']
export type AdCampaignUpdate = Database['public']['Tables']['ad_campaigns']['Update']

// Extended types with relationships
export interface ShowcaseWithProperty extends Showcase {
  property?: {
    id: string
    title: string
    address: string
    price: number
    images: string[]
  }
}

export interface AdCampaignWithIntegration extends AdCampaign {
  integration?: Integration
  property?: {
    id: string
    title: string
    address: string
    price: number
  }
}

// Template types for Showcase
export type ShowcaseTemplate = 'modern' | 'luxury' | 'minimalist'

// Integration types
export type IntegrationType = 'meta_ads' | 'google_ads' | 'linkedin_ads'

// Ad Campaign status
export type AdCampaignStatus = 'draft' | 'active' | 'paused' | 'completed' | 'archived'

// AI Content Generation types
export interface AIContentRequest {
  propertyData: {
    title: string
    description: string
    price: number
    address: string
    bedrooms: number
    bathrooms: number
    area: number
    features: string[]
  }
  templateType?: ShowcaseTemplate
  budget?: number
  targetAudience?: string
}

export interface AIContentResponse {
  success: boolean
  content: {
    headline: string
    subheadline: string
    description: string
    features: string[]
    cta: string
    adCopy?: string
    adHeadline?: string
    adDescription?: string
  }
  error?: string
}

// Meta Ads API types
export interface MetaAdsConfig {
  accessToken: string
  adAccountId: string
  pageId: string
  appId: string
}

export interface MetaCampaignData {
  name: string
  objective: 'CONVERSIONS' | 'TRAFFIC' | 'REACH' | 'BRAND_AWARENESS'
  status: 'ACTIVE' | 'PAUSED'
  dailyBudget: number
  targetAudience: {
    ageMin: number
    ageMax: number
    genders: number[]
    geoLocations: {
      countries: string[]
      cities?: string[]
    }
    interests: string[]
  }
  creative: {
    headline: string
    description: string
    imageUrl: string
    callToAction: string
  }
}
