// Theme configurations and utilities

export const themes = {
  light: {
    name: 'Light',
    colors: {
      primary: '#3B82F6',
      secondary: '#6B7280',
      success: '#10B981',
      warning: '#F59E0B',
      error: '#EF4444',
      info: '#3B82F6',
      background: '#FFFFFF',
      surface: '#F9FAFB',
      text: '#111827',
      textSecondary: '#6B7280',
      border: '#E5E7EB',
      shadow: 'rgba(0, 0, 0, 0.1)'
    }
  },
  
  dark: {
    name: 'Dark',
    colors: {
      primary: '#60A5FA',
      secondary: '#9CA3AF',
      success: '#34D399',
      warning: '#FBBF24',
      error: '#F87171',
      info: '#60A5FA',
      background: '#111827',
      surface: '#1F2937',
      text: '#F9FAFB',
      textSecondary: '#D1D5DB',
      border: '#374151',
      shadow: 'rgba(0, 0, 0, 0.3)'
    }
  },
  
  // Subscription-specific themes
  broker: {
    name: 'Broker',
    colors: {
      primary: '#3B82F6',
      secondary: '#1E40AF',
      accent: '#FBBF24',
      background: '#F8FAFC',
      surface: '#FFFFFF',
      text: '#1E293B',
      textSecondary: '#64748B'
    }
  },
  
  imobiliaria: {
    name: 'Imobiliária',
    colors: {
      primary: '#10B981',
      secondary: '#059669',
      accent: '#F59E0B',
      background: '#F0FDF4',
      surface: '#FFFFFF',
      text: '#064E3B',
      textSecondary: '#047857'
    }
  },
  
  corretor: {
    name: 'Corretor',
    colors: {
      primary: '#8B5CF6',
      secondary: '#7C3AED',
      accent: '#F59E0B',
      background: '#FAF5FF',
      surface: '#FFFFFF',
      text: '#581C87',
      textSecondary: '#7C3AED'
    }
  }
}

// Theme utilities
export const getThemeColors = (theme: keyof typeof themes) => {
  return themes[theme].colors
}

export const getSubscriptionTheme = (subscriptionType: string) => {
  switch (subscriptionType) {
    case 'BROKER':
      return themes.broker
    case 'IMOBILIARIA':
      return themes.imobiliaria
    case 'CORRETOR':
      return themes.corretor
    default:
      return themes.light
  }
}

// CSS custom properties generator
export const generateCSSVariables = (theme: keyof typeof themes) => {
  const colors = getThemeColors(theme)
  const variables: Record<string, string> = {}
  
  Object.entries(colors).forEach(([key, value]) => {
    variables[`--color-${key}`] = value
  })
  
  return variables
}

// Theme-aware color utilities
export const getColor = (color: string, theme: keyof typeof themes = 'light') => {
  const colors = getThemeColors(theme)
  return colors[color as keyof typeof colors] || color
}

// Dark mode detection
export const isDarkMode = () => {
  if (typeof window === 'undefined') return false
  return window.matchMedia('(prefers-color-scheme: dark)').matches
}

// Theme persistence
export const THEME_STORAGE_KEY = 'fokus360-theme'

export const saveTheme = (theme: string) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem(THEME_STORAGE_KEY, theme)
  }
}

export const loadTheme = (): string => {
  if (typeof window === 'undefined') return 'light'
  return localStorage.getItem(THEME_STORAGE_KEY) || 'light'
}
