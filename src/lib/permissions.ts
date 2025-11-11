import { UserRole, SubscriptionType } from '@/types/subscription'

// Define all possible permissions in the system
export const PERMISSIONS = {
  // User Management
  USER_CREATE: 'user:create',
  USER_READ: 'user:read',
  USER_UPDATE: 'user:update',
  USER_DELETE: 'user:delete',
  USER_MANAGE: 'user:manage',
  
  // Organization Management
  ORG_CREATE: 'org:create',
  ORG_READ: 'org:read',
  ORG_UPDATE: 'org:update',
  ORG_DELETE: 'org:delete',
  ORG_MANAGE: 'org:manage',
  
  // Leadership Groups
  GROUP_CREATE: 'group:create',
  GROUP_READ: 'group:read',
  GROUP_UPDATE: 'group:update',
  GROUP_DELETE: 'group:delete',
  GROUP_MANAGE: 'group:manage',
  
  // Leads Management
  LEAD_CREATE: 'lead:create',
  LEAD_READ: 'lead:read',
  LEAD_UPDATE: 'lead:update',
  LEAD_DELETE: 'lead:delete',
  LEAD_MANAGE: 'lead:manage',
  
  // Properties Management
  PROPERTY_CREATE: 'property:create',
  PROPERTY_READ: 'property:read',
  PROPERTY_UPDATE: 'property:update',
  PROPERTY_DELETE: 'property:delete',
  PROPERTY_MANAGE: 'property:manage',
  
  // Analytics & Reports
  ANALYTICS_VIEW: 'analytics:view',
  REPORTS_VIEW: 'reports:view',
  REPORTS_CREATE: 'reports:create',
  REPORTS_EXPORT: 'reports:export',
  
  // Billing & Subscription
  BILLING_VIEW: 'billing:view',
  BILLING_MANAGE: 'billing:manage',
  SUBSCRIPTION_MANAGE: 'subscription:manage',
  
  // Settings
  SETTINGS_VIEW: 'settings:view',
  SETTINGS_UPDATE: 'settings:update',
  SETTINGS_MANAGE: 'settings:manage',
  
  // AI Features
  AI_USE: 'ai:use',
  AI_MANAGE: 'ai:manage',
  
  // Communication
  MESSAGES_SEND: 'messages:send',
  MESSAGES_READ: 'messages:read',
  MESSAGES_MANAGE: 'messages:manage',
} as const

export type Permission = typeof PERMISSIONS[keyof typeof PERMISSIONS]

// Define role-based permissions
export const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  BROKER: [
    // Full access to everything
    PERMISSIONS.USER_CREATE,
    PERMISSIONS.USER_READ,
    PERMISSIONS.USER_UPDATE,
    PERMISSIONS.USER_DELETE,
    PERMISSIONS.USER_MANAGE,
    PERMISSIONS.ORG_CREATE,
    PERMISSIONS.ORG_READ,
    PERMISSIONS.ORG_UPDATE,
    PERMISSIONS.ORG_DELETE,
    PERMISSIONS.ORG_MANAGE,
    PERMISSIONS.GROUP_CREATE,
    PERMISSIONS.GROUP_READ,
    PERMISSIONS.GROUP_UPDATE,
    PERMISSIONS.GROUP_DELETE,
    PERMISSIONS.GROUP_MANAGE,
    PERMISSIONS.LEAD_CREATE,
    PERMISSIONS.LEAD_READ,
    PERMISSIONS.LEAD_UPDATE,
    PERMISSIONS.LEAD_DELETE,
    PERMISSIONS.LEAD_MANAGE,
    PERMISSIONS.PROPERTY_CREATE,
    PERMISSIONS.PROPERTY_READ,
    PERMISSIONS.PROPERTY_UPDATE,
    PERMISSIONS.PROPERTY_DELETE,
    PERMISSIONS.PROPERTY_MANAGE,
    PERMISSIONS.ANALYTICS_VIEW,
    PERMISSIONS.REPORTS_VIEW,
    PERMISSIONS.REPORTS_CREATE,
    PERMISSIONS.REPORTS_EXPORT,
    PERMISSIONS.BILLING_VIEW,
    PERMISSIONS.BILLING_MANAGE,
    PERMISSIONS.SUBSCRIPTION_MANAGE,
    PERMISSIONS.SETTINGS_VIEW,
    PERMISSIONS.SETTINGS_UPDATE,
    PERMISSIONS.SETTINGS_MANAGE,
    PERMISSIONS.AI_USE,
    PERMISSIONS.AI_MANAGE,
    PERMISSIONS.MESSAGES_SEND,
    PERMISSIONS.MESSAGES_READ,
    PERMISSIONS.MESSAGES_MANAGE,
  ],
  
  IMOBILIARIA_OWNER: [
    // Can manage users and groups within their organization
    PERMISSIONS.USER_CREATE,
    PERMISSIONS.USER_READ,
    PERMISSIONS.USER_UPDATE,
    PERMISSIONS.USER_DELETE,
    PERMISSIONS.USER_MANAGE,
    PERMISSIONS.GROUP_CREATE,
    PERMISSIONS.GROUP_READ,
    PERMISSIONS.GROUP_UPDATE,
    PERMISSIONS.GROUP_DELETE,
    PERMISSIONS.GROUP_MANAGE,
    PERMISSIONS.LEAD_CREATE,
    PERMISSIONS.LEAD_READ,
    PERMISSIONS.LEAD_UPDATE,
    PERMISSIONS.LEAD_DELETE,
    PERMISSIONS.LEAD_MANAGE,
    PERMISSIONS.PROPERTY_CREATE,
    PERMISSIONS.PROPERTY_READ,
    PERMISSIONS.PROPERTY_UPDATE,
    PERMISSIONS.PROPERTY_DELETE,
    PERMISSIONS.PROPERTY_MANAGE,
    PERMISSIONS.ANALYTICS_VIEW,
    PERMISSIONS.REPORTS_VIEW,
    PERMISSIONS.REPORTS_CREATE,
    PERMISSIONS.REPORTS_EXPORT,
    PERMISSIONS.BILLING_VIEW,
    PERMISSIONS.SETTINGS_VIEW,
    PERMISSIONS.SETTINGS_UPDATE,
    PERMISSIONS.SETTINGS_MANAGE,
    PERMISSIONS.AI_USE,
    PERMISSIONS.MESSAGES_SEND,
    PERMISSIONS.MESSAGES_READ,
    PERMISSIONS.MESSAGES_MANAGE,
  ],
  
  LEADERSHIP_GROUP: [
    // Can manage users within their group
    PERMISSIONS.USER_CREATE,
    PERMISSIONS.USER_READ,
    PERMISSIONS.USER_UPDATE,
    PERMISSIONS.USER_DELETE,
    PERMISSIONS.LEAD_CREATE,
    PERMISSIONS.LEAD_READ,
    PERMISSIONS.LEAD_UPDATE,
    PERMISSIONS.LEAD_DELETE,
    PERMISSIONS.LEAD_MANAGE,
    PERMISSIONS.PROPERTY_CREATE,
    PERMISSIONS.PROPERTY_READ,
    PERMISSIONS.PROPERTY_UPDATE,
    PERMISSIONS.PROPERTY_DELETE,
    PERMISSIONS.PROPERTY_MANAGE,
    PERMISSIONS.ANALYTICS_VIEW,
    PERMISSIONS.REPORTS_VIEW,
    PERMISSIONS.REPORTS_CREATE,
    PERMISSIONS.SETTINGS_VIEW,
    PERMISSIONS.AI_USE,
    PERMISSIONS.MESSAGES_SEND,
    PERMISSIONS.MESSAGES_READ,
    PERMISSIONS.MESSAGES_MANAGE,
  ],
  
  CORRETOR: [
    // Basic permissions for individual work
    PERMISSIONS.LEAD_CREATE,
    PERMISSIONS.LEAD_READ,
    PERMISSIONS.LEAD_UPDATE,
    PERMISSIONS.LEAD_DELETE,
    PERMISSIONS.PROPERTY_CREATE,
    PERMISSIONS.PROPERTY_READ,
    PERMISSIONS.PROPERTY_UPDATE,
    PERMISSIONS.PROPERTY_DELETE,
    PERMISSIONS.ANALYTICS_VIEW,
    PERMISSIONS.REPORTS_VIEW,
    PERMISSIONS.SETTINGS_VIEW,
    PERMISSIONS.AI_USE,
    PERMISSIONS.MESSAGES_SEND,
    PERMISSIONS.MESSAGES_READ,
  ],
  
  // Legacy roles for backward compatibility
  OWNER: [
    PERMISSIONS.USER_CREATE,
    PERMISSIONS.USER_READ,
    PERMISSIONS.USER_UPDATE,
    PERMISSIONS.USER_DELETE,
    PERMISSIONS.USER_MANAGE,
    PERMISSIONS.ORG_CREATE,
    PERMISSIONS.ORG_READ,
    PERMISSIONS.ORG_UPDATE,
    PERMISSIONS.ORG_DELETE,
    PERMISSIONS.ORG_MANAGE,
    PERMISSIONS.LEAD_CREATE,
    PERMISSIONS.LEAD_READ,
    PERMISSIONS.LEAD_UPDATE,
    PERMISSIONS.LEAD_DELETE,
    PERMISSIONS.LEAD_MANAGE,
    PERMISSIONS.PROPERTY_CREATE,
    PERMISSIONS.PROPERTY_READ,
    PERMISSIONS.PROPERTY_UPDATE,
    PERMISSIONS.PROPERTY_DELETE,
    PERMISSIONS.PROPERTY_MANAGE,
    PERMISSIONS.ANALYTICS_VIEW,
    PERMISSIONS.REPORTS_VIEW,
    PERMISSIONS.REPORTS_CREATE,
    PERMISSIONS.REPORTS_EXPORT,
    PERMISSIONS.BILLING_VIEW,
    PERMISSIONS.BILLING_MANAGE,
    PERMISSIONS.SUBSCRIPTION_MANAGE,
    PERMISSIONS.SETTINGS_VIEW,
    PERMISSIONS.SETTINGS_UPDATE,
    PERMISSIONS.SETTINGS_MANAGE,
    PERMISSIONS.AI_USE,
    PERMISSIONS.AI_MANAGE,
    PERMISSIONS.MESSAGES_SEND,
    PERMISSIONS.MESSAGES_READ,
    PERMISSIONS.MESSAGES_MANAGE,
  ],
  
  ADMIN: [
    PERMISSIONS.USER_CREATE,
    PERMISSIONS.USER_READ,
    PERMISSIONS.USER_UPDATE,
    PERMISSIONS.USER_DELETE,
    PERMISSIONS.LEAD_CREATE,
    PERMISSIONS.LEAD_READ,
    PERMISSIONS.LEAD_UPDATE,
    PERMISSIONS.LEAD_DELETE,
    PERMISSIONS.LEAD_MANAGE,
    PERMISSIONS.PROPERTY_CREATE,
    PERMISSIONS.PROPERTY_READ,
    PERMISSIONS.PROPERTY_UPDATE,
    PERMISSIONS.PROPERTY_DELETE,
    PERMISSIONS.PROPERTY_MANAGE,
    PERMISSIONS.ANALYTICS_VIEW,
    PERMISSIONS.REPORTS_VIEW,
    PERMISSIONS.REPORTS_CREATE,
    PERMISSIONS.REPORTS_EXPORT,
    PERMISSIONS.SETTINGS_VIEW,
    PERMISSIONS.SETTINGS_UPDATE,
    PERMISSIONS.AI_USE,
    PERMISSIONS.MESSAGES_SEND,
    PERMISSIONS.MESSAGES_READ,
    PERMISSIONS.MESSAGES_MANAGE,
  ],
  
  AGENT: [
    PERMISSIONS.LEAD_CREATE,
    PERMISSIONS.LEAD_READ,
    PERMISSIONS.LEAD_UPDATE,
    PERMISSIONS.LEAD_DELETE,
    PERMISSIONS.PROPERTY_CREATE,
    PERMISSIONS.PROPERTY_READ,
    PERMISSIONS.PROPERTY_UPDATE,
    PERMISSIONS.PROPERTY_DELETE,
    PERMISSIONS.ANALYTICS_VIEW,
    PERMISSIONS.REPORTS_VIEW,
    PERMISSIONS.AI_USE,
    PERMISSIONS.MESSAGES_SEND,
    PERMISSIONS.MESSAGES_READ,
  ],
  
  ASSISTANT: [
    PERMISSIONS.LEAD_READ,
    PERMISSIONS.LEAD_UPDATE,
    PERMISSIONS.PROPERTY_READ,
    PERMISSIONS.ANALYTICS_VIEW,
    PERMISSIONS.MESSAGES_READ,
  ],
  
  VIEWER: [
    PERMISSIONS.LEAD_READ,
    PERMISSIONS.PROPERTY_READ,
    PERMISSIONS.ANALYTICS_VIEW,
    PERMISSIONS.MESSAGES_READ,
  ],
}

// Define subscription-based feature access
export const SUBSCRIPTION_FEATURES: Record<SubscriptionType, string[]> = {
  BROKER: [
    'broker_management',
    'multi_organization',
    'consolidated_reports',
    'user_management',
    'leadership_groups',
    'analytics',
    'advanced_analytics',
    'custom_reports',
    'ai_coach',
    'gamification',
    'crm',
    'leads',
    'properties',
    'calendar',
    'whatsapp',
    'instagram',
    'email',
    'sms'
  ],
  
  IMOBILIARIA: [
    'leadership_groups',
    'user_management',
    'analytics',
    'reports',
    'ai_coach',
    'gamification',
    'crm',
    'leads',
    'properties',
    'calendar',
    'whatsapp',
    'instagram',
    'email',
    'sms'
  ],
  
  CORRETOR: [
    'crm',
    'leads',
    'properties',
    'calendar',
    'basic_analytics',
    'whatsapp',
    'ai_coach'
  ],
}

// Permission checking utilities
export class PermissionChecker {
  private role: UserRole
  private subscriptionType: SubscriptionType
  private customPermissions: Permission[] = []

  constructor(role: UserRole, subscriptionType: SubscriptionType, customPermissions: Permission[] = []) {
    this.role = role
    this.subscriptionType = subscriptionType
    this.customPermissions = customPermissions
  }

  hasPermission(permission: Permission): boolean {
    // Check custom permissions first
    if (this.customPermissions.includes(permission)) {
      return true
    }

    // Check role-based permissions
    const rolePermissions = ROLE_PERMISSIONS[this.role] || []
    return rolePermissions.includes(permission)
  }

  hasAnyPermission(permissions: Permission[]): boolean {
    return permissions.some(permission => this.hasPermission(permission))
  }

  hasAllPermissions(permissions: Permission[]): boolean {
    return permissions.every(permission => this.hasPermission(permission))
  }

  canAccessFeature(feature: string): boolean {
    const subscriptionFeatures = SUBSCRIPTION_FEATURES[this.subscriptionType] || []
    return subscriptionFeatures.includes(feature)
  }

  canManageUsers(): boolean {
    return this.hasPermission(PERMISSIONS.USER_MANAGE)
  }

  canManageOrganizations(): boolean {
    return this.hasPermission(PERMISSIONS.ORG_MANAGE)
  }

  canManageGroups(): boolean {
    return this.hasPermission(PERMISSIONS.GROUP_MANAGE)
  }

  canViewAnalytics(): boolean {
    return this.hasPermission(PERMISSIONS.ANALYTICS_VIEW)
  }

  canCreateReports(): boolean {
    return this.hasPermission(PERMISSIONS.REPORTS_CREATE)
  }

  canExportReports(): boolean {
    return this.hasPermission(PERMISSIONS.REPORTS_EXPORT)
  }

  canManageBilling(): boolean {
    return this.hasPermission(PERMISSIONS.BILLING_MANAGE)
  }

  canUseAI(): boolean {
    return this.hasPermission(PERMISSIONS.AI_USE)
  }

  canManageMessages(): boolean {
    return this.hasPermission(PERMISSIONS.MESSAGES_MANAGE)
  }

  getAccessibleFeatures(): string[] {
    return SUBSCRIPTION_FEATURES[this.subscriptionType] || []
  }

  getRolePermissions(): Permission[] {
    return ROLE_PERMISSIONS[this.role] || []
  }
}

// Helper function to create permission checker
export function createPermissionChecker(
  role: UserRole, 
  subscriptionType: SubscriptionType, 
  customPermissions: Permission[] = []
): PermissionChecker {
  return new PermissionChecker(role, subscriptionType, customPermissions)
}

// Helper function to check if user can access a specific route
export function canAccessRoute(
  route: string,
  role: UserRole,
  subscriptionType: SubscriptionType
): boolean {
  const checker = createPermissionChecker(role, subscriptionType)
  
  // Define route permissions
  const routePermissions: Record<string, Permission[]> = {
    '/dashboard/broker': [PERMISSIONS.ORG_MANAGE],
    '/dashboard/imobiliaria': [PERMISSIONS.GROUP_MANAGE],
    '/dashboard/leadership': [PERMISSIONS.USER_MANAGE],
    '/dashboard/corretor': [PERMISSIONS.LEAD_READ],
    '/dashboard/users': [PERMISSIONS.USER_READ],
    '/dashboard/organizations': [PERMISSIONS.ORG_READ],
    '/dashboard/groups': [PERMISSIONS.GROUP_READ],
    '/dashboard/analytics': [PERMISSIONS.ANALYTICS_VIEW],
    '/dashboard/reports': [PERMISSIONS.REPORTS_VIEW],
    '/dashboard/billing': [PERMISSIONS.BILLING_VIEW],
    '/dashboard/settings': [PERMISSIONS.SETTINGS_VIEW],
  }

  const requiredPermissions = routePermissions[route] || []
  return checker.hasAnyPermission(requiredPermissions)
}
