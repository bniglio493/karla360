'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
  Settings, 
  Save, 
  RefreshCw, 
  Globe, 
  Shield, 
  Mail,
  Bell,
  Database,
  Key,
  Server,
  AlertTriangle,
  CheckCircle
} from 'lucide-react'
import { useRouter } from 'next/navigation'

interface SystemSettings {
  general: {
    siteName: string
    siteDescription: string
    defaultLanguage: string
    defaultTimezone: string
    defaultCurrency: string
    maintenanceMode: boolean
    allowRegistration: boolean
    requireEmailVerification: boolean
  }
  email: {
    smtpHost: string
    smtpPort: number
    smtpUser: string
    smtpPassword: string
    fromEmail: string
    fromName: string
    enableNotifications: boolean
  }
  security: {
    sessionTimeout: number
    maxLoginAttempts: number
    enable2FA: boolean
    passwordMinLength: number
    requireStrongPassword: boolean
    enableAuditLog: boolean
  }
  integrations: {
    stripeEnabled: boolean
    stripePublicKey: string
    stripeSecretKey: string
    openaiEnabled: boolean
    openaiApiKey: string
    anthropicEnabled: boolean
    anthropicApiKey: string
    googleAiEnabled: boolean
    googleAiApiKey: string
  }
  notifications: {
    emailNotifications: boolean
    pushNotifications: boolean
    smsNotifications: boolean
    adminNotifications: boolean
    userNotifications: boolean
  }
  backup: {
    autoBackup: boolean
    backupFrequency: string
    backupRetention: number
    cloudBackup: boolean
    backupEncryption: boolean
  }
}

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<SystemSettings>({
    general: {
      siteName: 'Karla360',
      siteDescription: 'Hub Imobiliário IA-First',
      defaultLanguage: 'pt-BR',
      defaultTimezone: 'America/Sao_Paulo',
      defaultCurrency: 'BRL',
      maintenanceMode: false,
      allowRegistration: true,
      requireEmailVerification: true
    },
    email: {
      smtpHost: 'smtp.gmail.com',
      smtpPort: 587,
      smtpUser: '',
      smtpPassword: '',
      fromEmail: 'noreply@fokus360.com',
      fromName: 'Karla360',
      enableNotifications: true
    },
    security: {
      sessionTimeout: 24,
      maxLoginAttempts: 5,
      enable2FA: false,
      passwordMinLength: 8,
      requireStrongPassword: true,
      enableAuditLog: true
    },
    integrations: {
      stripeEnabled: true,
      stripePublicKey: 'pk_test_***...***',
      stripeSecretKey: 'sk_test_***...***',
      openaiEnabled: true,
      openaiApiKey: 'sk-***...***',
      anthropicEnabled: true,
      anthropicApiKey: 'sk-ant-***...***',
      googleAiEnabled: true,
      googleAiApiKey: 'AIza***...***'
    },
    notifications: {
      emailNotifications: true,
      pushNotifications: true,
      smsNotifications: false,
      adminNotifications: true,
      userNotifications: true
    },
    backup: {
      autoBackup: true,
      backupFrequency: 'daily',
      backupRetention: 30,
      cloudBackup: true,
      backupEncryption: true
    }
  })
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [activeTab, setActiveTab] = useState('general')
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    loadSettings()
  }, [])

  const loadSettings = async () => {
    try {
      setLoading(true)
      // Mock loading - would load from settings table
      await new Promise(resolve => setTimeout(resolve, 1000))
    } catch (error) {
      console.error('Error loading settings:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSaveSettings = async () => {
    try {
      setSaving(true)
      // Mock save - would save to settings table
      await new Promise(resolve => setTimeout(resolve, 2000))
      console.log('Settings saved:', settings)
    } catch (error) {
      console.error('Error saving settings:', error)
    } finally {
      setSaving(false)
    }
  }

  const updateSetting = (section: keyof SystemSettings, key: string, value: any) => {
    setSettings(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [key]: value
      }
    }))
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="h-8 bg-gray-200 rounded w-64 animate-pulse"></div>
          <div className="h-10 bg-gray-200 rounded w-32 animate-pulse"></div>
        </div>
        <div className="h-96 bg-gray-200 rounded animate-pulse"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Configurações do Sistema</h1>
          <p className="text-gray-600 mt-2">Gerencie as configurações gerais do Karla360</p>
        </div>
        <div className="flex items-center space-x-2">
          <Button variant="outline" onClick={loadSettings} disabled={loading}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Recarregar
          </Button>
          <Button onClick={handleSaveSettings} disabled={saving}>
            {saving ? (
              <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <Save className="h-4 w-4 mr-2" />
            )}
            {saving ? 'Salvando...' : 'Salvar'}
          </Button>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="general">Geral</TabsTrigger>
          <TabsTrigger value="email">Email</TabsTrigger>
          <TabsTrigger value="security">Segurança</TabsTrigger>
          <TabsTrigger value="integrations">Integrações</TabsTrigger>
          <TabsTrigger value="notifications">Notificações</TabsTrigger>
          <TabsTrigger value="backup">Backup</TabsTrigger>
        </TabsList>

        {/* General Settings */}
        <TabsContent value="general" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Globe className="h-5 w-5 mr-2" />
                Configurações Gerais
              </CardTitle>
              <CardDescription>
                Configurações básicas do sistema
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="siteName">Nome do Site</Label>
                  <Input
                    id="siteName"
                    value={settings.general.siteName}
                    onChange={(e) => updateSetting('general', 'siteName', e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="defaultLanguage">Idioma Padrão</Label>
                  <Select
                    value={settings.general.defaultLanguage}
                    onValueChange={(value) => updateSetting('general', 'defaultLanguage', value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pt-BR">Português (BR)</SelectItem>
                      <SelectItem value="pt-PT">Português (PT)</SelectItem>
                      <SelectItem value="en-US">English (US)</SelectItem>
                      <SelectItem value="es-ES">Español</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label htmlFor="siteDescription">Descrição do Site</Label>
                <Textarea
                  id="siteDescription"
                  value={settings.general.siteDescription}
                  onChange={(e) => updateSetting('general', 'siteDescription', e.target.value)}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="defaultTimezone">Fuso Horário</Label>
                  <Select
                    value={settings.general.defaultTimezone}
                    onValueChange={(value) => updateSetting('general', 'defaultTimezone', value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="America/Sao_Paulo">São Paulo</SelectItem>
                      <SelectItem value="Europe/Lisbon">Lisboa</SelectItem>
                      <SelectItem value="UTC">UTC</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="defaultCurrency">Moeda Padrão</Label>
                  <Select
                    value={settings.general.defaultCurrency}
                    onValueChange={(value) => updateSetting('general', 'defaultCurrency', value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="BRL">BRL (Real)</SelectItem>
                      <SelectItem value="EUR">EUR (Euro)</SelectItem>
                      <SelectItem value="USD">USD (Dólar)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="maintenanceMode">Modo de Manutenção</Label>
                    <p className="text-sm text-gray-500">Bloquear acesso ao site para manutenção</p>
                  </div>
                  <Switch
                    checked={settings.general.maintenanceMode}
                    onCheckedChange={(checked) => updateSetting('general', 'maintenanceMode', checked)}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="allowRegistration">Permitir Cadastros</Label>
                    <p className="text-sm text-gray-500">Permitir novos usuários se cadastrarem</p>
                  </div>
                  <Switch
                    checked={settings.general.allowRegistration}
                    onCheckedChange={(checked) => updateSetting('general', 'allowRegistration', checked)}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="requireEmailVerification">Verificação de Email</Label>
                    <p className="text-sm text-gray-500">Exigir verificação de email para ativar conta</p>
                  </div>
                  <Switch
                    checked={settings.general.requireEmailVerification}
                    onCheckedChange={(checked) => updateSetting('general', 'requireEmailVerification', checked)}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Email Settings */}
        <TabsContent value="email" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Mail className="h-5 w-5 mr-2" />
                Configurações de Email
              </CardTitle>
              <CardDescription>
                Configure o servidor SMTP e notificações por email
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="smtpHost">Servidor SMTP</Label>
                  <Input
                    id="smtpHost"
                    value={settings.email.smtpHost}
                    onChange={(e) => updateSetting('email', 'smtpHost', e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="smtpPort">Porta SMTP</Label>
                  <Input
                    id="smtpPort"
                    type="number"
                    value={settings.email.smtpPort}
                    onChange={(e) => updateSetting('email', 'smtpPort', Number(e.target.value))}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="smtpUser">Usuário SMTP</Label>
                  <Input
                    id="smtpUser"
                    value={settings.email.smtpUser}
                    onChange={(e) => updateSetting('email', 'smtpUser', e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="smtpPassword">Senha SMTP</Label>
                  <Input
                    id="smtpPassword"
                    type="password"
                    value={settings.email.smtpPassword}
                    onChange={(e) => updateSetting('email', 'smtpPassword', e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="fromEmail">Email Remetente</Label>
                  <Input
                    id="fromEmail"
                    type="email"
                    value={settings.email.fromEmail}
                    onChange={(e) => updateSetting('email', 'fromEmail', e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="fromName">Nome Remetente</Label>
                  <Input
                    id="fromName"
                    value={settings.email.fromName}
                    onChange={(e) => updateSetting('email', 'fromName', e.target.value)}
                  />
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="enableNotifications">Notificações por Email</Label>
                  <p className="text-sm text-gray-500">Enviar notificações por email</p>
                </div>
                <Switch
                  checked={settings.email.enableNotifications}
                  onCheckedChange={(checked) => updateSetting('email', 'enableNotifications', checked)}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Security Settings */}
        <TabsContent value="security" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Shield className="h-5 w-5 mr-2" />
                Configurações de Segurança
              </CardTitle>
              <CardDescription>
                Configure políticas de segurança e autenticação
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="sessionTimeout">Timeout da Sessão (horas)</Label>
                  <Input
                    id="sessionTimeout"
                    type="number"
                    value={settings.security.sessionTimeout}
                    onChange={(e) => updateSetting('security', 'sessionTimeout', Number(e.target.value))}
                  />
                </div>
                <div>
                  <Label htmlFor="maxLoginAttempts">Tentativas de Login</Label>
                  <Input
                    id="maxLoginAttempts"
                    type="number"
                    value={settings.security.maxLoginAttempts}
                    onChange={(e) => updateSetting('security', 'maxLoginAttempts', Number(e.target.value))}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="passwordMinLength">Tamanho Mínimo da Senha</Label>
                  <Input
                    id="passwordMinLength"
                    type="number"
                    value={settings.security.passwordMinLength}
                    onChange={(e) => updateSetting('security', 'passwordMinLength', Number(e.target.value))}
                  />
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="enable2FA">Autenticação de Dois Fatores</Label>
                    <p className="text-sm text-gray-500">Exigir 2FA para todos os usuários</p>
                  </div>
                  <Switch
                    checked={settings.security.enable2FA}
                    onCheckedChange={(checked) => updateSetting('security', 'enable2FA', checked)}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="requireStrongPassword">Senhas Fortes</Label>
                    <p className="text-sm text-gray-500">Exigir senhas com caracteres especiais</p>
                  </div>
                  <Switch
                    checked={settings.security.requireStrongPassword}
                    onCheckedChange={(checked) => updateSetting('security', 'requireStrongPassword', checked)}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="enableAuditLog">Log de Auditoria</Label>
                    <p className="text-sm text-gray-500">Registrar todas as ações dos usuários</p>
                  </div>
                  <Switch
                    checked={settings.security.enableAuditLog}
                    onCheckedChange={(checked) => updateSetting('security', 'enableAuditLog', checked)}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Integrations Settings */}
        <TabsContent value="integrations" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Key className="h-5 w-5 mr-2" />
                Integrações
              </CardTitle>
              <CardDescription>
                Configure integrações com serviços externos
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Stripe */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Stripe (Pagamentos)</Label>
                    <p className="text-sm text-gray-500">Processamento de pagamentos</p>
                  </div>
                  <Switch
                    checked={settings.integrations.stripeEnabled}
                    onCheckedChange={(checked) => updateSetting('integrations', 'stripeEnabled', checked)}
                  />
                </div>
                {settings.integrations.stripeEnabled && (
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="stripePublicKey">Chave Pública</Label>
                      <Input
                        id="stripePublicKey"
                        value={settings.integrations.stripePublicKey}
                        onChange={(e) => updateSetting('integrations', 'stripePublicKey', e.target.value)}
                      />
                    </div>
                    <div>
                      <Label htmlFor="stripeSecretKey">Chave Secreta</Label>
                      <Input
                        id="stripeSecretKey"
                        type="password"
                        value={settings.integrations.stripeSecretKey}
                        onChange={(e) => updateSetting('integrations', 'stripeSecretKey', e.target.value)}
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* OpenAI */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label>OpenAI</Label>
                    <p className="text-sm text-gray-500">Inteligência artificial</p>
                  </div>
                  <Switch
                    checked={settings.integrations.openaiEnabled}
                    onCheckedChange={(checked) => updateSetting('integrations', 'openaiEnabled', checked)}
                  />
                </div>
                {settings.integrations.openaiEnabled && (
                  <div>
                    <Label htmlFor="openaiApiKey">API Key</Label>
                    <Input
                      id="openaiApiKey"
                      type="password"
                      value={settings.integrations.openaiApiKey}
                      onChange={(e) => updateSetting('integrations', 'openaiApiKey', e.target.value)}
                    />
                  </div>
                )}
              </div>

              {/* Anthropic */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Anthropic</Label>
                    <p className="text-sm text-gray-500">Inteligência artificial</p>
                  </div>
                  <Switch
                    checked={settings.integrations.anthropicEnabled}
                    onCheckedChange={(checked) => updateSetting('integrations', 'anthropicEnabled', checked)}
                  />
                </div>
                {settings.integrations.anthropicEnabled && (
                  <div>
                    <Label htmlFor="anthropicApiKey">API Key</Label>
                    <Input
                      id="anthropicApiKey"
                      type="password"
                      value={settings.integrations.anthropicApiKey}
                      onChange={(e) => updateSetting('integrations', 'anthropicApiKey', e.target.value)}
                    />
                  </div>
                )}
              </div>

              {/* Google AI */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Google AI</Label>
                    <p className="text-sm text-gray-500">Inteligência artificial</p>
                  </div>
                  <Switch
                    checked={settings.integrations.googleAiEnabled}
                    onCheckedChange={(checked) => updateSetting('integrations', 'googleAiEnabled', checked)}
                  />
                </div>
                {settings.integrations.googleAiEnabled && (
                  <div>
                    <Label htmlFor="googleAiApiKey">API Key</Label>
                    <Input
                      id="googleAiApiKey"
                      type="password"
                      value={settings.integrations.googleAiApiKey}
                      onChange={(e) => updateSetting('integrations', 'googleAiApiKey', e.target.value)}
                    />
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Notifications Settings */}
        <TabsContent value="notifications" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Bell className="h-5 w-5 mr-2" />
                Notificações
              </CardTitle>
              <CardDescription>
                Configure tipos de notificações do sistema
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Notificações por Email</Label>
                    <p className="text-sm text-gray-500">Enviar notificações por email</p>
                  </div>
                  <Switch
                    checked={settings.notifications.emailNotifications}
                    onCheckedChange={(checked) => updateSetting('notifications', 'emailNotifications', checked)}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label>Notificações Push</Label>
                    <p className="text-sm text-gray-500">Enviar notificações push</p>
                  </div>
                  <Switch
                    checked={settings.notifications.pushNotifications}
                    onCheckedChange={(checked) => updateSetting('notifications', 'pushNotifications', checked)}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label>Notificações SMS</Label>
                    <p className="text-sm text-gray-500">Enviar notificações por SMS</p>
                  </div>
                  <Switch
                    checked={settings.notifications.smsNotifications}
                    onCheckedChange={(checked) => updateSetting('notifications', 'smsNotifications', checked)}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label>Notificações para Admins</Label>
                    <p className="text-sm text-gray-500">Enviar notificações para administradores</p>
                  </div>
                  <Switch
                    checked={settings.notifications.adminNotifications}
                    onCheckedChange={(checked) => updateSetting('notifications', 'adminNotifications', checked)}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label>Notificações para Usuários</Label>
                    <p className="text-sm text-gray-500">Enviar notificações para usuários</p>
                  </div>
                  <Switch
                    checked={settings.notifications.userNotifications}
                    onCheckedChange={(checked) => updateSetting('notifications', 'userNotifications', checked)}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Backup Settings */}
        <TabsContent value="backup" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Database className="h-5 w-5 mr-2" />
                Backup e Recuperação
              </CardTitle>
              <CardDescription>
                Configure backup automático e recuperação de dados
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Backup Automático</Label>
                    <p className="text-sm text-gray-500">Fazer backup automático dos dados</p>
                  </div>
                  <Switch
                    checked={settings.backup.autoBackup}
                    onCheckedChange={(checked) => updateSetting('backup', 'autoBackup', checked)}
                  />
                </div>

                {settings.backup.autoBackup && (
                  <>
                    <div>
                      <Label htmlFor="backupFrequency">Frequência do Backup</Label>
                      <Select
                        value={settings.backup.backupFrequency}
                        onValueChange={(value) => updateSetting('backup', 'backupFrequency', value)}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="hourly">A cada hora</SelectItem>
                          <SelectItem value="daily">Diariamente</SelectItem>
                          <SelectItem value="weekly">Semanalmente</SelectItem>
                          <SelectItem value="monthly">Mensalmente</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label htmlFor="backupRetention">Retenção (dias)</Label>
                      <Input
                        id="backupRetention"
                        type="number"
                        value={settings.backup.backupRetention}
                        onChange={(e) => updateSetting('backup', 'backupRetention', Number(e.target.value))}
                      />
                    </div>
                  </>
                )}

                <div className="flex items-center justify-between">
                  <div>
                    <Label>Backup na Nuvem</Label>
                    <p className="text-sm text-gray-500">Armazenar backups na nuvem</p>
                  </div>
                  <Switch
                    checked={settings.backup.cloudBackup}
                    onCheckedChange={(checked) => updateSetting('backup', 'cloudBackup', checked)}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label>Criptografia do Backup</Label>
                    <p className="text-sm text-gray-500">Criptografar arquivos de backup</p>
                  </div>
                  <Switch
                    checked={settings.backup.backupEncryption}
                    onCheckedChange={(checked) => updateSetting('backup', 'backupEncryption', checked)}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
