'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { 
  Settings, 
  User, 
  Bell, 
  Shield, 
  Globe, 
  Palette,
  Key,
  Smartphone,
  Mail,
  MessageSquare,
  Zap,
  Database,
  Download,
  Upload,
  Save,
  Eye,
  EyeOff,
  CheckCircle,
  AlertTriangle,
  Info,
  Plus
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'
import { PaymentMethodsManager } from '@/components/billing/payment-methods-manager'
import { useBillingSync } from '@/hooks/use-billing-sync'
import { useSubscription } from '@/hooks/use-subscription'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'

// Mock data - em produção viria do banco de dados
const userProfile = {
  name: 'Ana Silva',
  email: 'ana@imobiliaria-silva.com',
  phone: '+55 11 99999-9999',
  avatar: null,
  role: 'AGENT',
  organization: 'Imobiliária Silva',
  timezone: 'America/Sao_Paulo',
  language: 'pt-BR',
  lastLogin: '2024-01-20T10:30:00Z',
}

const notificationSettings = {
  email: {
    newLeads: true,
    dealUpdates: true,
    taskReminders: true,
    weeklyReports: false,
    systemAlerts: true,
  },
  push: {
    newLeads: true,
    dealUpdates: false,
    taskReminders: true,
    messages: true,
    systemAlerts: true,
  },
  sms: {
    urgentTasks: true,
    dealClosures: true,
    systemAlerts: false,
  }
}

const integrations = [
  {
    id: 'zapier',
    name: 'Zapier',
    status: 'connected',
    description: 'Automações e integrações entre apps',
    lastSync: '2024-01-20T09:15:00Z',
    icon: Zap,
    color: 'bg-orange-500'
  },
  {
    id: 'mcp',
    name: 'MCP (Model Context Protocol)',
    status: 'connected',
    description: 'Protocolo para contexto de modelos IA',
    lastSync: '2024-01-20T08:45:00Z',
    icon: Database,
    color: 'bg-indigo-500'
  },
  {
    id: 'webhooks',
    name: 'Webhooks',
    status: 'connected',
    description: 'Integrações customizadas via webhooks',
    lastSync: '2024-01-20T08:30:00Z',
    icon: Globe,
    color: 'bg-cyan-500'
  },
  {
    id: 'gmail',
    name: 'Gmail API',
    status: 'connected',
    description: 'Integração com Gmail para emails',
    lastSync: '2024-01-20T07:30:00Z',
    icon: Mail,
    color: 'bg-red-500'
  },
  {
    id: 'slack',
    name: 'Slack',
    status: 'disconnected',
    description: 'Notificações e comunicação em equipe',
    lastSync: null,
    icon: MessageSquare,
    color: 'bg-purple-500'
  },
  {
    id: 'notion',
    name: 'Notion',
    status: 'disconnected',
    description: 'Gestão de conhecimento e documentação',
    lastSync: null,
    icon: Database,
    color: 'bg-gray-500'
  }
]

const securitySettings = {
  twoFactor: false,
  sessionTimeout: 30, // minutes
  passwordLastChanged: '2024-01-15T14:20:00Z',
  loginAttempts: 0,
  lastPasswordChange: '2024-01-15T14:20:00Z',
}

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState('profile')
  const [showPassword, setShowPassword] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [showCancelDialog, setShowCancelDialog] = useState(false)
  const [isCanceling, setIsCanceling] = useState(false)
  const { currentPlan, loading: subscriptionLoading } = useBillingSync()
  const { subscription, cancelSubscription, refreshSubscriptions } = useSubscription()

  // Debug: Log dos dados da subscription
  useEffect(() => {
    console.log('🔍 [Settings] Debug completo:', {
      currentPlan,
      subscriptionLoading,
      hasPlan: !!currentPlan,
      planName: currentPlan?.name,
      planPrice: currentPlan?.price
    })
    
    if (currentPlan) {
      console.log('🔍 [Settings] Plano atual:', currentPlan.name, '€', currentPlan.price)
    }
  }, [currentPlan, subscriptionLoading])

  // Verificar se há tab na URL
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search)
    const tab = urlParams.get('tab')
    if (tab && tabs.find(t => t.id === tab)) {
      setActiveTab(tab)
    }
  }, [])

  // currentPlan já vem do hook useBillingSync

  const tabs = [
    { id: 'profile', name: 'Perfil', icon: User },
    { id: 'notifications', name: 'Notificações', icon: Bell },
    { id: 'integrations', name: 'Integrações', icon: Globe },
    { id: 'security', name: 'Segurança', icon: Shield },
    { id: 'appearance', name: 'Aparência', icon: Palette },
    { id: 'billing', name: 'Cobrança', icon: Database },
  ]

  const handleSave = async () => {
    setIsSaving(true)
    // Simular salvamento
    await new Promise(resolve => setTimeout(resolve, 1000))
    setIsSaving(false)
  }

  const handleCancelSubscription = async () => {
    if (!subscription?.stripe_subscription_id) {
      toast.error('Erro ao cancelar', {
        description: 'Subscription não encontrada.',
      })
      return
    }

    try {
      setIsCanceling(true)
      await cancelSubscription(subscription.stripe_subscription_id, false)
      
      toast.success('Assinatura cancelada', {
        description: 'Sua assinatura será cancelada no final do período atual. Você continuará tendo acesso até então.',
      })
      
      setShowCancelDialog(false)
      await refreshSubscriptions()
    } catch (error: any) {
      console.error('Erro ao cancelar assinatura:', error)
      toast.error('Erro ao cancelar assinatura', {
        description: error.message || 'Tente novamente mais tarde.',
      })
    } finally {
      setIsCanceling(false)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'connected':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
      case 'disconnected':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
      case 'error':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200'
    }
  }

  return (
    <div className="px-6 py-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Configurações
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Gerencie sua conta e preferências
          </p>
        </div>
        <Button onClick={handleSave} disabled={isSaving}>
          <Save className="h-4 w-4 mr-2" />
          {isSaving ? 'Salvando...' : 'Salvar'}
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar */}
        <div className="lg:col-span-1">
          <Card>
            <CardContent className="p-4">
              <nav className="space-y-2">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={cn(
                      "w-full flex items-center space-x-3 px-3 py-2 rounded-lg text-left transition-colors",
                      activeTab === tab.id
                        ? "bg-primary text-primary-foreground"
                        : "text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
                    )}
                  >
                    <tab.icon className="h-4 w-4" />
                    <span className="text-sm font-medium">{tab.name}</span>
                  </button>
                ))}
              </nav>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <div className="lg:col-span-3">
          {/* Profile Tab */}
          {activeTab === 'profile' && (
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Informações Pessoais</CardTitle>
                  <CardDescription>
                    Atualize suas informações de perfil
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center space-x-4">
                    <div className="h-20 w-20 rounded-full bg-primary flex items-center justify-center">
                      <span className="text-primary-foreground text-2xl font-bold">
                        {userProfile.name.split(' ').map(n => n[0]).join('')}
                      </span>
                    </div>
                    <div>
                      <Button variant="outline" size="sm">
                        <Upload className="h-4 w-4 mr-2" />
                        Alterar Foto
                      </Button>
                      <p className="text-xs text-gray-500 mt-1">
                        JPG, PNG até 2MB
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="name">Nome Completo</Label>
                      <Input id="name" defaultValue={userProfile.name} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email">Email</Label>
                      <Input id="email" type="email" defaultValue={userProfile.email} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="phone">Telefone</Label>
                      <Input id="phone" defaultValue={userProfile.phone} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="role">Cargo</Label>
                      <Input id="role" defaultValue={userProfile.role} disabled />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="organization">Organização</Label>
                      <Input id="organization" defaultValue={userProfile.organization} disabled />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="timezone">Fuso Horário</Label>
                      <select className="w-full px-3 py-2 border border-gray-300 rounded-md">
                        <option value="America/Sao_Paulo">São Paulo (GMT-3)</option>
                        <option value="America/New_York">Nova York (GMT-5)</option>
                        <option value="Europe/London">Londres (GMT+0)</option>
                      </select>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Informações da Conta</CardTitle>
                  <CardDescription>
                    Detalhes sobre sua conta e atividade
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
                      <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-2">
                        Último Login
                      </h4>
                      <p className="text-sm text-gray-600 dark:text-gray-300">
                        {new Date(userProfile.lastLogin).toLocaleString('pt-BR')}
                      </p>
                    </div>
                    <div className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
                      <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-2">
                        Membro Desde
                      </h4>
                      <p className="text-sm text-gray-600 dark:text-gray-300">
                        Janeiro 2024
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Notifications Tab */}
          {activeTab === 'notifications' && (
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Notificações por Email</CardTitle>
                  <CardDescription>
                    Configure quando receber notificações por email
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {Object.entries(notificationSettings.email).map(([key, value]) => (
                    <div key={key} className="flex items-center justify-between">
                      <div>
                        <h4 className="text-sm font-medium text-gray-900 dark:text-white">
                          {key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                        </h4>
                        <p className="text-xs text-gray-500">
                          {key === 'newLeads' && 'Notificar quando novos leads chegarem'}
                          {key === 'dealUpdates' && 'Notificar sobre atualizações de deals'}
                          {key === 'taskReminders' && 'Lembretes de tarefas pendentes'}
                          {key === 'weeklyReports' && 'Relatórios semanais de performance'}
                          {key === 'systemAlerts' && 'Alertas importantes do sistema'}
                        </p>
                      </div>
                      <Switch defaultChecked={value} />
                    </div>
                  ))}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Notificações Push</CardTitle>
                  <CardDescription>
                    Notificações em tempo real no navegador
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {Object.entries(notificationSettings.push).map(([key, value]) => (
                    <div key={key} className="flex items-center justify-between">
                      <div>
                        <h4 className="text-sm font-medium text-gray-900 dark:text-white">
                          {key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                        </h4>
                        <p className="text-xs text-gray-500">
                          {key === 'newLeads' && 'Notificar quando novos leads chegarem'}
                          {key === 'dealUpdates' && 'Notificar sobre atualizações de deals'}
                          {key === 'taskReminders' && 'Lembretes de tarefas pendentes'}
                          {key === 'messages' && 'Novas mensagens recebidas'}
                          {key === 'systemAlerts' && 'Alertas importantes do sistema'}
                        </p>
                      </div>
                      <Switch defaultChecked={value} />
                    </div>
                  ))}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Notificações SMS</CardTitle>
                  <CardDescription>
                    Notificações urgentes por SMS
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {Object.entries(notificationSettings.sms).map(([key, value]) => (
                    <div key={key} className="flex items-center justify-between">
                      <div>
                        <h4 className="text-sm font-medium text-gray-900 dark:text-white">
                          {key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                        </h4>
                        <p className="text-xs text-gray-500">
                          {key === 'urgentTasks' && 'Tarefas urgentes'}
                          {key === 'dealClosures' && 'Deals fechados'}
                          {key === 'systemAlerts' && 'Alertas críticos do sistema'}
                        </p>
                      </div>
                      <Switch defaultChecked={value} />
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          )}

          {/* Integrations Tab */}
          {activeTab === 'integrations' && (
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Integrações Sistêmicas</CardTitle>
                  <CardDescription>
                    Gerencie integrações de sistema (automações, webhooks, APIs). Integrações de canais são configuradas nos agentes IA.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {integrations.map((integration) => (
                      <div key={integration.id} className="flex items-center justify-between p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
                        <div className="flex items-center space-x-4">
                          <div className={cn("p-2 rounded-full", integration.color)}>
                            <integration.icon className="h-5 w-5 text-white" />
                          </div>
                          <div>
                            <h4 className="text-sm font-medium text-gray-900 dark:text-white">
                              {integration.name}
                            </h4>
                            <p className="text-xs text-gray-500">
                              {integration.description}
                            </p>
                            <p className="text-xs text-gray-400">
                              {integration.lastSync 
                                ? `Última sincronização: ${new Date(integration.lastSync).toLocaleString('pt-BR')}`
                                : 'Nunca conectado'
                              }
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Badge className={getStatusColor(integration.status)}>
                            {integration.status}
                          </Badge>
                          <Button variant="outline" size="sm">
                            {integration.status === 'connected' ? 'Gerenciar' : 'Conectar'}
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Adicionar Integração Sistêmica</CardTitle>
                  <CardDescription>
                    Conecte novos serviços de sistema (automações, webhooks, APIs). Para canais de comunicação, configure nos agentes IA.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Button variant="outline" className="h-20 flex-col space-y-2">
                      <Zap className="h-6 w-6" />
                      <span>Zapier</span>
                    </Button>
                    <Button variant="outline" className="h-20 flex-col space-y-2">
                      <Globe className="h-6 w-6" />
                      <span>Webhook</span>
                    </Button>
                    <Button variant="outline" className="h-20 flex-col space-y-2">
                      <Database className="h-6 w-6" />
                      <span>MCP</span>
                    </Button>
                    <Button variant="outline" className="h-20 flex-col space-y-2">
                      <Mail className="h-6 w-6" />
                      <span>Gmail API</span>
                    </Button>
                    <Button variant="outline" className="h-20 flex-col space-y-2">
                      <MessageSquare className="h-6 w-6" />
                      <span>Slack</span>
                    </Button>
                    <Button variant="outline" className="h-20 flex-col space-y-2">
                      <Database className="h-6 w-6" />
                      <span>Notion</span>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Security Tab */}
          {activeTab === 'security' && (
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Segurança da Conta</CardTitle>
                  <CardDescription>
                    Gerencie a segurança da sua conta
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-sm font-medium text-gray-900 dark:text-white">
                        Autenticação de Dois Fatores
                      </h4>
                      <p className="text-xs text-gray-500">
                        Adicione uma camada extra de segurança
                      </p>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Switch defaultChecked={securitySettings.twoFactor} />
                      <Button variant="outline" size="sm">
                        Configurar
                      </Button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-sm font-medium text-gray-900 dark:text-white">
                        Timeout de Sessão
                      </h4>
                      <p className="text-xs text-gray-500">
                        Tempo de inatividade antes do logout automático
                      </p>
                    </div>
                    <select className="px-3 py-2 border border-gray-300 rounded-md">
                      <option value="15">15 minutos</option>
                      <option value="30" selected>30 minutos</option>
                      <option value="60">1 hora</option>
                      <option value="120">2 horas</option>
                    </select>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Alterar Senha</CardTitle>
                  <CardDescription>
                    Atualize sua senha regularmente
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="currentPassword">Senha Atual</Label>
                    <div className="relative">
                      <Input 
                        id="currentPassword" 
                        type={showPassword ? 'text' : 'password'} 
                        placeholder="Digite sua senha atual"
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                        onClick={() => setShowPassword(!showPassword)}
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </Button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="newPassword">Nova Senha</Label>
                    <Input 
                      id="newPassword" 
                      type="password" 
                      placeholder="Digite sua nova senha"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="confirmPassword">Confirmar Nova Senha</Label>
                    <Input 
                      id="confirmPassword" 
                      type="password" 
                      placeholder="Confirme sua nova senha"
                    />
                  </div>

                  <div className="flex items-center space-x-2 text-sm text-gray-500">
                    <Info className="h-4 w-4" />
                    <span>Última alteração: {new Date(securitySettings.passwordLastChanged).toLocaleDateString('pt-BR')}</span>
                  </div>

                  <Button>
                    <Key className="h-4 w-4 mr-2" />
                    Alterar Senha
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Atividade de Login</CardTitle>
                  <CardDescription>
                    Monitore os acessos à sua conta
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-3 border border-gray-200 dark:border-gray-700 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div className="h-8 w-8 rounded-full bg-green-100 dark:bg-green-900 flex items-center justify-center">
                          <CheckCircle className="h-4 w-4 text-green-600" />
                        </div>
                        <div>
                          <p className="text-sm font-medium">Login realizado</p>
                          <p className="text-xs text-gray-500">
                            {new Date().toLocaleString('pt-BR')} • Navegador Chrome
                          </p>
                        </div>
                      </div>
                      <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                        Atual
                      </Badge>
                    </div>

                    <div className="flex items-center justify-between p-3 border border-gray-200 dark:border-gray-700 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div className="h-8 w-8 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
                          <Smartphone className="h-4 w-4 text-gray-600" />
                        </div>
                        <div>
                          <p className="text-sm font-medium">Login realizado</p>
                          <p className="text-xs text-gray-500">
                            Ontem às 14:30 • Aplicativo Mobile
                          </p>
                        </div>
                      </div>
                      <Badge variant="secondary">
                        Anterior
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Appearance Tab */}
          {activeTab === 'appearance' && (
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Tema</CardTitle>
                  <CardDescription>
                    Personalize a aparência da aplicação
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-3 gap-4">
                    <div className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg cursor-pointer hover:border-primary">
                      <div className="h-20 bg-white rounded-lg border mb-2"></div>
                      <p className="text-sm font-medium text-center">Claro</p>
                    </div>
                    <div className="p-4 border border-primary rounded-lg cursor-pointer">
                      <div className="h-20 bg-gray-900 rounded-lg border mb-2"></div>
                      <p className="text-sm font-medium text-center">Escuro</p>
                    </div>
                    <div className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg cursor-pointer hover:border-primary">
                      <div className="h-20 bg-gradient-to-br from-white to-gray-100 rounded-lg border mb-2"></div>
                      <p className="text-sm font-medium text-center">Automático</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Idioma</CardTitle>
                  <CardDescription>
                    Selecione o idioma da interface
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <select className="w-full px-3 py-2 border border-gray-300 rounded-md">
                    <option value="pt-BR">Português (Brasil)</option>
                    <option value="pt-PT">Português (Portugal)</option>
                    <option value="en-US">English (US)</option>
                    <option value="es-ES">Español</option>
                    <option value="fr-FR">Français</option>
                    <option value="it-IT">Italiano</option>
                  </select>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Billing Tab */}
          {activeTab === 'billing' && (
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Plano Atual</CardTitle>
                  <CardDescription>
                    Gerencie sua assinatura e cobrança
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {subscriptionLoading ? (
                    <div className="flex items-center justify-center p-4">
                      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
                      <span className="ml-2 text-sm text-gray-500">Carregando plano...</span>
                    </div>
                  ) : currentPlan ? (
                    <div className="flex items-center justify-between p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
                      <div>
                        <h4 className="text-lg font-semibold">Plano {currentPlan.name}</h4>
                        <p className="text-sm text-gray-500">€ {currentPlan.price}/mês</p>
                        <p className="text-xs text-gray-400 mt-1">{currentPlan.description}</p>
                      </div>
                      <div className="flex space-x-2">
                        <Button variant="outline" onClick={() => window.location.href = '/dashboard/corretor/billing'}>
                          Alterar Plano
                        </Button>
                        <Button 
                          variant="outline" 
                          onClick={() => setShowCancelDialog(true)}
                          disabled={subscription?.cancel_at_period_end}
                        >
                          {subscription?.cancel_at_period_end ? 'Cancelamento Agendado' : 'Cancelar Assinatura'}
                        </Button>
                      </div>
                      {subscription?.cancel_at_period_end && (
                        <div className="mt-2 p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg border border-yellow-200 dark:border-yellow-800">
                          <p className="text-sm text-yellow-800 dark:text-yellow-200">
                            ⚠️ Sua assinatura será cancelada no final do período atual. Você continuará tendo acesso até então.
                          </p>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="flex items-center justify-between p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
                      <div>
                        <h4 className="text-lg font-semibold text-gray-500">Nenhum plano ativo</h4>
                        <p className="text-sm text-gray-400">Escolha um plano para começar</p>
                      </div>
                      <div className="flex space-x-2">
                        <Button onClick={() => window.location.href = '/dashboard/corretor/billing'}>
                          Escolher Plano
                        </Button>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Métodos de Pagamento</CardTitle>
                  <CardDescription>
                    Gerencie seus métodos de pagamento para cobrança automática
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <PaymentMethodsManager />
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </div>

      {/* Dialog de Cancelamento */}
      <AlertDialog open={showCancelDialog} onOpenChange={setShowCancelDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Cancelar Assinatura</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja cancelar sua assinatura? 
              Você continuará tendo acesso ao plano atual até o final do período pago.
              Após isso, sua conta será rebaixada para o plano gratuito.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isCanceling}>Manter Assinatura</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleCancelSubscription}
              disabled={isCanceling}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              {isCanceling ? 'Cancelando...' : 'Confirmar Cancelamento'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

