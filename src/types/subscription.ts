// Types for 3-tier subscription system (BROKER, IMOBILIARIA, CORRETOR)

export type SubscriptionType = 'BROKER' | 'IMOBILIARIA' | 'CORRETOR';
export type SubscriptionStatus = 'ACTIVE' | 'INACTIVE' | 'SUSPENDED' | 'CANCELLED' | 'TRIAL';
export type OrganizationType = 'BROKER_ORG' | 'IMOBILIARIA_ORG' | 'CORRETOR_ORG';

// Extended user roles for the new system
export type UserRole = 
  | 'BROKER' 
  | 'IMOBILIARIA_OWNER' 
  | 'LEADERSHIP_GROUP' 
  | 'CORRETOR'
  | 'OWNER' 
  | 'ADMIN' 
  | 'AGENT' 
  | 'ASSISTANT' 
  | 'VIEWER';

export interface SubscriptionTypeConfig {
  id: string;
  type: SubscriptionType;
  name: string;
  description: string;
  features: SubscriptionFeatures;
  limits: SubscriptionLimits;
  pricing: SubscriptionPricing;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface SubscriptionFeatures {
  // Core features
  crm: boolean;
  leads: boolean;
  properties: boolean;
  calendar: boolean;
  analytics: boolean;
  
  // Communication channels
  whatsapp: boolean;
  instagram: boolean;
  email: boolean;
  sms: boolean;
  
  // Advanced features
  leadership_groups: boolean;
  broker_management: boolean;
  multi_organization: boolean;
  consolidated_reports: boolean;
  user_management: boolean;
  ai_coach: boolean;
  gamification: boolean;
  
  // Analytics levels
  basic_analytics: boolean;
  advanced_analytics: boolean;
  custom_reports: boolean;
}

export interface SubscriptionLimits {
  users: number | null; // null = unlimited
  properties: number | null;
  leads: number | null;
  messages_per_month: number | null;
  leadership_groups: number | null;
  organizations: number | null; // for brokers
  storage_gb: number | null;
}

export interface SubscriptionPricing {
  monthly: number;
  yearly: number;
  currency: string;
}

export interface BrokerOrganization {
  id: string;
  broker_id: string;
  organization_id: string;
  subscription_type_id: string;
  subscription_status: SubscriptionStatus;
  subscription_limits: SubscriptionLimits;
  subscription_features: SubscriptionFeatures;
  billing_email: string | null;
  billing_phone: string | null;
  billing_address: Record<string, any> | null;
  trial_ends_at: string | null;
  subscription_ends_at: string | null;
  created_at: string;
  updated_at: string;
  created_by: string;
  updated_by: string;
  is_active: boolean;
}

export interface LeadershipGroup {
  id: string;
  organization_id: string;
  name: string;
  description: string | null;
  leader_id: string;
  color: string;
  icon: string;
  max_members: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  created_by: string;
  updated_by: string;
}

export interface UserSubscription {
  id: string;
  user_id: string;
  subscription_type_id: string;
  organization_id: string | null;
  broker_organization_id: string | null;
  leadership_group_id: string | null;
  subscription_status: SubscriptionStatus;
  role: UserRole;
  permissions: Record<string, any>;
  subscription_limits: SubscriptionLimits;
  subscription_features: SubscriptionFeatures;
  trial_ends_at: string | null;
  subscription_ends_at: string | null;
  created_at: string;
  updated_at: string;
  created_by: string;
  updated_by: string;
  is_active: boolean;
}

export interface SubscriptionLimit {
  id: string;
  subscription_type_id: string;
  limit_name: string;
  limit_value: number | null;
  limit_type: 'COUNT' | 'STORAGE' | 'TIME' | 'BANDWIDTH';
  is_unlimited: boolean;
  created_at: string;
  updated_at: string;
}

// Extended organization interface
export interface Organization {
  id: string;
  name: string;
  slug: string;
  logo_url: string | null;
  primary_color: string | null;
  secondary_color: string | null;
  timezone: string;
  currency: string;
  language: string;
  created_at: string;
  updated_at: string;
  created_by: string;
  updated_by: string;
  settings: Record<string, any> | null;
  billing_email: string | null;
  support_email: string | null;
  website: string | null;
  phone: string | null;
  address: Record<string, any> | null;
  is_active: boolean;
  trial_ends_at: string | null;
  
  // New fields for subscription system
  organization_type: OrganizationType;
  parent_organization_id: string | null;
  subscription_type_id: string | null;
  subscription_status: SubscriptionStatus;
}

// Extended user interface
export interface User {
  id: string;
  email: string;
  full_name: string;
  avatar_url: string | null;
  phone: string | null;
  timezone: string;
  language: string;
  created_at: string;
  updated_at: string;
  last_sign_in_at: string | null;
  is_active: boolean;
  metadata: Record<string, any> | null;
  
  // New fields for subscription system
  subscription_type_id: string | null;
  subscription_status: SubscriptionStatus;
  primary_organization_id: string | null;
}

// Hierarchy types
export interface OrganizationHierarchy {
  level: number;
  organization_id: string;
  organization_name: string;
  organization_type: OrganizationType;
  parent_organization_id: string | null;
}

// User subscription info for frontend
export interface UserSubscriptionInfo {
  subscription_type: SubscriptionType;
  organization_id: string | null;
  broker_organization_id: string | null;
  leadership_group_id: string | null;
  role: UserRole;
  permissions: Record<string, any>;
  limits: SubscriptionLimits;
  features: SubscriptionFeatures;
}

// Dashboard data by subscription type
export interface BrokerDashboardData {
  total_organizations: number;
  active_organizations: number;
  total_users: number;
  total_leads: number;
  total_properties: number;
  monthly_revenue: number;
  organizations_performance: Array<{
    organization_id: string;
    organization_name: string;
    users_count: number;
    leads_count: number;
    properties_count: number;
    revenue: number;
  }>;
}

export interface ImobiliariaDashboardData {
  total_leadership_groups: number;
  total_users: number;
  total_leads: number;
  total_properties: number;
  groups_performance: Array<{
    group_id: string;
    group_name: string;
    leader_name: string;
    users_count: number;
    leads_count: number;
    performance_score: number;
  }>;
}

export interface LeadershipGroupDashboardData {
  group_name: string;
  leader_name: string;
  total_users: number;
  total_leads: number;
  total_properties: number;
  users_performance: Array<{
    user_id: string;
    user_name: string;
    leads_count: number;
    properties_count: number;
    performance_score: number;
  }>;
}

export interface CorretorDashboardData {
  total_leads: number;
  total_properties: number;
  monthly_leads: number;
  conversion_rate: number;
  performance_score: number;
}
