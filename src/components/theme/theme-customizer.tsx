'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { 
  Palette, 
  Sun, 
  Moon, 
  Monitor, 
  Save, 
  RotateCcw, 
  Download, 
  Upload,
  Eye,
  EyeOff,
  Check,
  X,
  Settings,
  Brush,
  Sparkles,
  Zap
} from 'lucide-react'
import { cn } from '@/lib/utils'

export interface ThemeColor {
  name: string
  value: string
  description: string
  category: 'primary' | 'secondary' | 'accent' | 'neutral' | 'semantic'
}

export interface ThemeConfig {
  name: string
  description: string
  colors: Record<string, string>
  typography: {
    fontFamily: string
    fontSize: {
      base: string
      sm: string
      lg: string
      xl: string
    }
    fontWeight: {
      normal: string
      medium: string
      semibold: string
      bold: string
    }
  }
  spacing: {
    base: string
    sm: string
    md: string
    lg: string
    xl: string
  }
  borderRadius: {
    sm: string
    md: string
    lg: string
    xl: string
  }
  shadows: {
    sm: string
    md: string
    lg: string
    xl: string
  }
  animations: {
    duration: {
      fast: string
      normal: string
      slow: string
    }
    easing: {
      linear: string
      ease: string
      easeIn: string
      easeOut: string
      easeInOut: string
    }
  }
}

const defaultTheme: ThemeConfig = {
  name: 'Karla360 Default',
  description: 'Tema padrão do Karla360',
  colors: {
    primary: '#3B82F6',
    primaryForeground: '#FFFFFF',
    secondary: '#6B7280',
    secondaryForeground: '#FFFFFF',
    accent: '#10B981',
    accentForeground: '#FFFFFF',
    background: '#FFFFFF',
    foreground: '#0F172A',
    card: '#FFFFFF',
    cardForeground: '#0F172A',
    popover: '#FFFFFF',
    popoverForeground: '#0F172A',
    muted: '#F1F5F9',
    mutedForeground: '#64748B',
    border: '#E2E8F0',
    input: '#E2E8F0',
    ring: '#3B82F6',
    success: '#10B981',
    warning: '#F59E0B',
    error: '#EF4444',
    info: '#3B82F6'
  },
  typography: {
    fontFamily: 'Inter, system-ui, sans-serif',
    fontSize: {
      base: '14px',
      sm: '12px',
      lg: '16px',
      xl: '18px'
    },
    fontWeight: {
      normal: '400',
      medium: '500',
      semibold: '600',
      bold: '700'
    }
  },
  spacing: {
    base: '16px',
    sm: '8px',
    md: '24px',
    lg: '32px',
    xl: '48px'
  },
  borderRadius: {
    sm: '4px',
    md: '8px',
    lg: '12px',
    xl: '16px'
  },
  shadows: {
    sm: '0 1px 2px 0 rgb(0 0 0 / 0.05)',
    md: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
    lg: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
    xl: '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)'
  },
  animations: {
    duration: {
      fast: '150ms',
      normal: '300ms',
      slow: '500ms'
    },
    easing: {
      linear: 'linear',
      ease: 'ease',
      easeIn: 'ease-in',
      easeOut: 'ease-out',
      easeInOut: 'ease-in-out'
    }
  }
}

const predefinedThemes: ThemeConfig[] = [
  defaultTheme,
  {
    ...defaultTheme,
    name: 'Dark Mode',
    description: 'Tema escuro para uso noturno',
    colors: {
      ...defaultTheme.colors,
      background: '#0F172A',
      foreground: '#F8FAFC',
      card: '#1E293B',
      cardForeground: '#F8FAFC',
      popover: '#1E293B',
      popoverForeground: '#F8FAFC',
      muted: '#334155',
      mutedForeground: '#94A3B8',
      border: '#334155',
      input: '#334155'
    }
  },
  {
    ...defaultTheme,
    name: 'Ocean Blue',
    description: 'Tema inspirado no oceano',
    colors: {
      ...defaultTheme.colors,
      primary: '#0EA5E9',
      secondary: '#06B6D4',
      accent: '#14B8A6',
      success: '#059669',
      warning: '#D97706',
      error: '#DC2626'
    }
  },
  {
    ...defaultTheme,
    name: 'Forest Green',
    description: 'Tema inspirado na natureza',
    colors: {
      ...defaultTheme.colors,
      primary: '#059669',
      secondary: '#10B981',
      accent: '#34D399',
      success: '#047857',
      warning: '#D97706',
      error: '#DC2626'
    }
  },
  {
    ...defaultTheme,
    name: 'Sunset Orange',
    description: 'Tema inspirado no pôr do sol',
    colors: {
      ...defaultTheme.colors,
      primary: '#EA580C',
      secondary: '#F97316',
      accent: '#FB923C',
      success: '#059669',
      warning: '#D97706',
      error: '#DC2626'
    }
  }
]

const colorCategories: ThemeColor[] = [
  { name: 'primary', value: '#3B82F6', description: 'Cor principal', category: 'primary' },
  { name: 'secondary', value: '#6B7280', description: 'Cor secundária', category: 'secondary' },
  { name: 'accent', value: '#10B981', description: 'Cor de destaque', category: 'accent' },
  { name: 'success', value: '#10B981', description: 'Sucesso', category: 'semantic' },
  { name: 'warning', value: '#F59E0B', description: 'Aviso', category: 'semantic' },
  { name: 'error', value: '#EF4444', description: 'Erro', category: 'semantic' },
  { name: 'info', value: '#3B82F6', description: 'Informação', category: 'semantic' },
  { name: 'background', value: '#FFFFFF', description: 'Fundo', category: 'neutral' },
  { name: 'foreground', value: '#0F172A', description: 'Texto principal', category: 'neutral' },
  { name: 'muted', value: '#F1F5F9', description: 'Fundo suave', category: 'neutral' },
  { name: 'border', value: '#E2E8F0', description: 'Bordas', category: 'neutral' }
]

interface ThemeCustomizerProps {
  onThemeChange: (theme: ThemeConfig) => void
  currentTheme?: ThemeConfig
  className?: string
}

export function ThemeCustomizer({
  onThemeChange,
  currentTheme = defaultTheme,
  className
}: ThemeCustomizerProps) {
  const [theme, setTheme] = useState<ThemeConfig>(currentTheme)
  const [activeTab, setActiveTab] = useState<'colors' | 'typography' | 'spacing' | 'effects'>('colors')
  const [previewMode, setPreviewMode] = useState(false)
  const [showAdvanced, setShowAdvanced] = useState(false)

  useEffect(() => {
    setTheme(currentTheme)
  }, [currentTheme])

  const handleColorChange = (colorName: string, value: string) => {
    const newTheme = {
      ...theme,
      colors: {
        ...theme.colors,
        [colorName]: value
      }
    }
    setTheme(newTheme)
    onThemeChange(newTheme)
  }

  const handleTypographyChange = (property: string, value: string) => {
    const newTheme = {
      ...theme,
      typography: {
        ...theme.typography,
        [property]: value
      }
    }
    setTheme(newTheme)
    onThemeChange(newTheme)
  }

  const handleSpacingChange = (property: string, value: string) => {
    const newTheme = {
      ...theme,
      spacing: {
        ...theme.spacing,
        [property]: value
      }
    }
    setTheme(newTheme)
    onThemeChange(newTheme)
  }

  const handlePredefinedTheme = (predefinedTheme: ThemeConfig) => {
    setTheme(predefinedTheme)
    onThemeChange(predefinedTheme)
  }

  const handleReset = () => {
    setTheme(defaultTheme)
    onThemeChange(defaultTheme)
  }

  const handleSave = () => {
    // Save theme to localStorage or send to server
    localStorage.setItem('fokus360-theme', JSON.stringify(theme))
    console.log('Theme saved:', theme)
  }

  const handleExport = () => {
    const dataStr = JSON.stringify(theme, null, 2)
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr)
    const exportFileDefaultName = `fokus360-theme-${theme.name.toLowerCase().replace(/\s+/g, '-')}.json`
    
    const linkElement = document.createElement('a')
    linkElement.setAttribute('href', dataUri)
    linkElement.setAttribute('download', exportFileDefaultName)
    linkElement.click()
  }

  const handleImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (e) => {
        try {
          const importedTheme = JSON.parse(e.target?.result as string)
          setTheme(importedTheme)
          onThemeChange(importedTheme)
        } catch (error) {
          console.error('Error importing theme:', error)
        }
      }
      reader.readAsText(file)
    }
  }

  const applyThemeToDocument = (theme: ThemeConfig) => {
    const root = document.documentElement
    
    // Apply colors
    Object.entries(theme.colors).forEach(([key, value]) => {
      root.style.setProperty(`--${key}`, value)
    })
    
    // Apply typography
    root.style.setProperty('--font-family', theme.typography.fontFamily)
    Object.entries(theme.typography.fontSize).forEach(([key, value]) => {
      root.style.setProperty(`--font-size-${key}`, value)
    })
    
    // Apply spacing
    Object.entries(theme.spacing).forEach(([key, value]) => {
      root.style.setProperty(`--spacing-${key}`, value)
    })
    
    // Apply border radius
    Object.entries(theme.borderRadius).forEach(([key, value]) => {
      root.style.setProperty(`--border-radius-${key}`, value)
    })
  }

  useEffect(() => {
    if (previewMode) {
      applyThemeToDocument(theme)
    }
  }, [theme, previewMode])

  const tabs = [
    { id: 'colors', label: 'Cores', icon: Palette },
    { id: 'typography', label: 'Tipografia', icon: Brush },
    { id: 'spacing', label: 'Espaçamento', icon: Settings },
    { id: 'effects', label: 'Efeitos', icon: Sparkles }
  ]

  return (
    <div className={cn("space-y-6", className)}>
      {/* Header */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center space-x-2">
                <Palette className="h-5 w-5" />
                <span>Personalizador de Tema</span>
              </CardTitle>
              <CardDescription>
                Customize a aparência da plataforma
              </CardDescription>
            </div>
            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPreviewMode(!previewMode)}
              >
                {previewMode ? <EyeOff className="h-4 w-4 mr-2" /> : <Eye className="h-4 w-4 mr-2" />}
                {previewMode ? 'Ocultar' : 'Preview'}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleReset}
              >
                <RotateCcw className="h-4 w-4 mr-2" />
                Reset
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleSave}
              >
                <Save className="h-4 w-4 mr-2" />
                Salvar
              </Button>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Predefined Themes */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Temas Pré-definidos</CardTitle>
          <CardDescription>
            Escolha um tema base para começar
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {predefinedThemes.map((predefinedTheme) => (
              <Card
                key={predefinedTheme.name}
                className={cn(
                  "cursor-pointer transition-all duration-200 hover:shadow-md",
                  theme.name === predefinedTheme.name && "ring-2 ring-primary"
                )}
                onClick={() => handlePredefinedTheme(predefinedTheme)}
              >
                <CardContent className="p-4">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="font-medium">{predefinedTheme.name}</h3>
                      {theme.name === predefinedTheme.name && (
                        <Check className="h-4 w-4 text-primary" />
                      )}
                    </div>
                    <p className="text-sm text-gray-500">{predefinedTheme.description}</p>
                    <div className="flex space-x-1">
                      <div
                        className="w-4 h-4 rounded-full"
                        style={{ backgroundColor: predefinedTheme.colors.primary }}
                      />
                      <div
                        className="w-4 h-4 rounded-full"
                        style={{ backgroundColor: predefinedTheme.colors.secondary }}
                      />
                      <div
                        className="w-4 h-4 rounded-full"
                        style={{ backgroundColor: predefinedTheme.colors.accent }}
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Customization Tabs */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg">Personalização</CardTitle>
            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleExport}
              >
                <Download className="h-4 w-4 mr-2" />
                Exportar
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => document.getElementById('theme-import')?.click()}
              >
                <Upload className="h-4 w-4 mr-2" />
                Importar
              </Button>
              <input
                id="theme-import"
                type="file"
                accept=".json"
                onChange={handleImport}
                className="hidden"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {/* Tab Navigation */}
          <div className="flex space-x-1 mb-6">
            {tabs.map((tab) => (
              <Button
                key={tab.id}
                variant={activeTab === tab.id ? 'default' : 'outline'}
                size="sm"
                onClick={() => setActiveTab(tab.id as any)}
                className="flex items-center space-x-2"
              >
                <tab.icon className="h-4 w-4" />
                <span>{tab.label}</span>
              </Button>
            ))}
          </div>

          {/* Tab Content */}
          {activeTab === 'colors' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {colorCategories.map((color) => (
                  <div key={color.name} className="space-y-2">
                    <label className="text-sm font-medium">{color.description}</label>
                    <div className="flex items-center space-x-2">
                      <Input
                        type="color"
                        value={theme.colors[color.name as keyof typeof theme.colors] || color.value}
                        onChange={(e) => handleColorChange(color.name, e.target.value)}
                        className="w-12 h-8 p-1 border rounded"
                      />
                      <Input
                        value={theme.colors[color.name as keyof typeof theme.colors] || color.value}
                        onChange={(e) => handleColorChange(color.name, e.target.value)}
                        className="flex-1"
                        placeholder="#000000"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'typography' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Família da Fonte</label>
                  <select
                    value={theme.typography.fontFamily}
                    onChange={(e) => handleTypographyChange('fontFamily', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  >
                    <option value="Inter, system-ui, sans-serif">Inter</option>
                    <option value="Roboto, sans-serif">Roboto</option>
                    <option value="Open Sans, sans-serif">Open Sans</option>
                    <option value="Lato, sans-serif">Lato</option>
                    <option value="Poppins, sans-serif">Poppins</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'spacing' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {Object.entries(theme.spacing).map(([key, value]) => (
                  <div key={key} className="space-y-2">
                    <label className="text-sm font-medium capitalize">{key}</label>
                    <Input
                      value={value}
                      onChange={(e) => handleSpacingChange(key, e.target.value)}
                      placeholder="16px"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'effects' && (
            <div className="space-y-6">
              <div className="text-center py-8 text-gray-500">
                <Sparkles className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p>Efeitos em desenvolvimento</p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

