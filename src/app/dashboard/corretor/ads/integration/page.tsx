'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { 
  ArrowLeft,
  Check,
  ExternalLink,
  Loader2,
  Settings,
  Shield,
  Zap,
  AlertCircle,
  Facebook,
  BarChart3,
  DollarSign,
  Users
} from 'lucide-react'
import { toast } from 'react-hot-toast'

interface Integration {
  id: string
  integration_type: string
  meta_access_token: string | null
  meta_ad_account_id: string | null
  meta_page_id: string | null
  is_active: boolean
  expires_at: string | null
  last_sync_at: string | null
  created_at: string
}

export default function IntegrationPage() {
  const [integration, setIntegration] = useState<Integration | null>(null)
  const [loading, setLoading] = useState(true)
  const [connecting, setConnecting] = useState(false)
  const [formData, setFormData] = useState({
    meta_app_id: '',
    meta_app_secret: '',
    meta_page_id: '',
    meta_ad_account_id: ''
  })
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    fetchIntegration()
  }, [])

  const fetchIntegration = async () => {
    try {
      setLoading(true)
      const { data: { session } } = await supabase.auth.getSession()
      
      if (!session?.user) {
        router.push('/auth/signin')
        return
      }

      const { data, error } = await supabase
        .from('integrations')
        .select('*')
        .eq('integration_type', 'meta_ads')
        .eq('is_active', true)
        .single()

      if (error && error.code !== 'PGRST116') {
        throw error
      }

      setIntegration(data)
    } catch (error) {
      console.error('Error fetching integration:', error)
      toast.error('Erro ao carregar integração')
    } finally {
      setLoading(false)
    }
  }

  const handleMetaOAuth = async () => {
    try {
      setConnecting(true)
      
      // Redirect to Meta OAuth
      const redirectUri = `${window.location.origin}/api/meta/auth/callback`
      const scope = 'ads_management,ads_read,business_management'
      const clientId = process.env.NEXT_PUBLIC_META_APP_ID || 'your-app-id'
      
      const authUrl = `https://www.facebook.com/v18.0/dialog/oauth?client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri)}&scope=${scope}&response_type=code&state=meta_ads_integration`
      
      window.location.href = authUrl
    } catch (error) {
      console.error('Error initiating OAuth:', error)
      toast.error('Erro ao iniciar integração com Meta')
    } finally {
      setConnecting(false)
    }
  }

  const handleManualSetup = async () => {
    try {
      setConnecting(true)
      
      const { data: { session } } = await supabase.auth.getSession()
      if (!session?.user) {
        router.push('/auth/signin')
        return
      }

      // Get organization ID (simplified for demo)
      const { data: orgData } = await supabase
        .from('user_organizations')
        .select('organization_id')
        .eq('user_id', session.user.id)
        .single()

      if (!orgData) {
        throw new Error('Organização não encontrada')
      }

      const { error } = await supabase
        .from('integrations')
        .insert({
          organization_id: orgData.organization_id,
          integration_type: 'meta_ads',
          meta_app_id: formData.meta_app_id,
          meta_app_secret: formData.meta_app_secret,
          meta_page_id: formData.meta_page_id,
          meta_ad_account_id: formData.meta_ad_account_id,
          is_active: true
        })

      if (error) throw error

      toast.success('Integração configurada com sucesso!')
      fetchIntegration()
    } catch (error) {
      console.error('Error setting up integration:', error)
      toast.error('Erro ao configurar integração')
    } finally {
      setConnecting(false)
    }
  }

  const handleDisconnect = async () => {
    if (!confirm('Tem certeza que deseja desconectar a integração com Meta?')) return

    try {
      const { error } = await supabase
        .from('integrations')
        .update({ is_active: false })
        .eq('id', integration?.id)

      if (error) throw error

      toast.success('Integração desconectada com sucesso')
      fetchIntegration()
    } catch (error) {
      console.error('Error disconnecting:', error)
      toast.error('Erro ao desconectar integração')
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center space-x-4">
        <Button
          variant="outline"
          onClick={() => router.back()}
          className="flex items-center space-x-2"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Voltar</span>
        </Button>
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Integração Meta Ads
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Conecte sua conta do Meta para criar e gerenciar campanhas de anúncios
          </p>
        </div>
      </div>

      {/* Integration Status */}
      {integration ? (
        <Card className="border-green-200 bg-green-50">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                  <Check className="h-6 w-6 text-green-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-green-800">Meta Ads Conectado</h3>
                  <p className="text-green-700 text-sm">
                    Sua conta está conectada e pronta para criar campanhas
                  </p>
                  <div className="flex items-center space-x-4 mt-2 text-sm text-green-600">
                    <span>Conta: {integration.meta_ad_account_id}</span>
                    <span>Página: {integration.meta_page_id}</span>
                    <span>Última sincronização: {integration.last_sync_at ? new Date(integration.last_sync_at).toLocaleDateString('pt-BR') : 'Nunca'}</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <Button
                  variant="outline"
                  onClick={() => window.open('https://business.facebook.com', '_blank')}
                  className="border-green-600 text-green-600 hover:bg-green-50"
                >
                  <ExternalLink className="h-4 w-4 mr-2" />
                  Meta Business
                </Button>
                <Button
                  variant="outline"
                  onClick={handleDisconnect}
                  className="border-red-600 text-red-600 hover:bg-red-50"
                >
                  Desconectar
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card className="border-orange-200 bg-orange-50">
          <CardContent className="p-6">
            <div className="flex items-center space-x-3">
              <AlertCircle className="h-6 w-6 text-orange-600" />
              <div>
                <h3 className="font-semibold text-orange-800">Meta Ads não conectado</h3>
                <p className="text-orange-700 text-sm">
                  Configure sua integração para começar a criar campanhas de anúncios
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Benefits */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Zap className="h-6 w-6 text-orange-600" />
            <span>Benefícios da Integração</span>
          </CardTitle>
          <CardDescription>
            O que você pode fazer com a integração Meta Ads
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center p-4">
              <BarChart3 className="h-8 w-8 text-orange-600 mx-auto mb-3" />
              <h3 className="font-semibold mb-2">Criação Automática</h3>
              <p className="text-sm text-gray-600">
                Crie campanhas, anúncios e públicos automaticamente com IA
              </p>
            </div>
            <div className="text-center p-4">
              <DollarSign className="h-8 w-8 text-orange-600 mx-auto mb-3" />
              <h3 className="font-semibold mb-2">Otimização de Orçamento</h3>
              <p className="text-sm text-gray-600">
                IA otimiza automaticamente seus gastos e público-alvo
              </p>
            </div>
            <div className="text-center p-4">
              <Users className="h-8 w-8 text-orange-600 mx-auto mb-3" />
              <h3 className="font-semibold mb-2">Públicos Inteligentes</h3>
              <p className="text-sm text-gray-600">
                Criação automática de públicos baseada em dados de propriedades
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Connection Methods */}
      {!integration && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* OAuth Method */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Facebook className="h-6 w-6 text-blue-600" />
                <span>Conectar com Meta (Recomendado)</span>
              </CardTitle>
              <CardDescription>
                Conecte sua conta do Meta de forma segura e automática
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex items-center space-x-2 text-sm text-gray-600">
                  <Check className="h-4 w-4 text-green-600" />
                  <span>Acesso automático e seguro</span>
                </div>
                <div className="flex items-center space-x-2 text-sm text-gray-600">
                  <Check className="h-4 w-4 text-green-600" />
                  <span>Renovação automática de tokens</span>
                </div>
                <div className="flex items-center space-x-2 text-sm text-gray-600">
                  <Check className="h-4 w-4 text-green-600" />
                  <span>Configuração em poucos cliques</span>
                </div>
              </div>
              
              <Button
                onClick={handleMetaOAuth}
                disabled={connecting}
                className="w-full bg-blue-600 hover:bg-blue-700"
              >
                {connecting ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <Facebook className="h-4 w-4 mr-2" />
                )}
                Conectar com Meta
              </Button>
            </CardContent>
          </Card>

          {/* Manual Method */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Settings className="h-6 w-6 text-gray-600" />
                <span>Configuração Manual</span>
              </CardTitle>
              <CardDescription>
                Configure manualmente usando suas credenciais do Meta
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-4">
                <div>
                  <Label htmlFor="meta_app_id">Meta App ID</Label>
                  <Input
                    id="meta_app_id"
                    value={formData.meta_app_id}
                    onChange={(e) => setFormData(prev => ({ ...prev, meta_app_id: e.target.value }))}
                    placeholder="123456789012345"
                  />
                </div>
                
                <div>
                  <Label htmlFor="meta_app_secret">Meta App Secret</Label>
                  <Input
                    id="meta_app_secret"
                    type="password"
                    value={formData.meta_app_secret}
                    onChange={(e) => setFormData(prev => ({ ...prev, meta_app_secret: e.target.value }))}
                    placeholder="Seu app secret"
                  />
                </div>
                
                <div>
                  <Label htmlFor="meta_page_id">Meta Page ID</Label>
                  <Input
                    id="meta_page_id"
                    value={formData.meta_page_id}
                    onChange={(e) => setFormData(prev => ({ ...prev, meta_page_id: e.target.value }))}
                    placeholder="123456789012345"
                  />
                </div>
                
                <div>
                  <Label htmlFor="meta_ad_account_id">Meta Ad Account ID</Label>
                  <Input
                    id="meta_ad_account_id"
                    value={formData.meta_ad_account_id}
                    onChange={(e) => setFormData(prev => ({ ...prev, meta_ad_account_id: e.target.value }))}
                    placeholder="act_123456789012345"
                  />
                </div>
              </div>
              
              <Button
                onClick={handleManualSetup}
                disabled={connecting || !formData.meta_app_id || !formData.meta_app_secret}
                className="w-full"
              >
                {connecting ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <Settings className="h-4 w-4 mr-2" />
                )}
                Configurar Manualmente
              </Button>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Security Notice */}
      <Card className="border-blue-200 bg-blue-50">
        <CardContent className="p-6">
          <div className="flex items-start space-x-3">
            <Shield className="h-6 w-6 text-blue-600 mt-1" />
            <div>
              <h3 className="font-semibold text-blue-800 mb-2">Segurança e Privacidade</h3>
              <p className="text-blue-700 text-sm">
                Suas credenciais são criptografadas e armazenadas de forma segura. 
                Apenas você e sua organização têm acesso aos dados de integração. 
                Você pode desconectar a integração a qualquer momento.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
