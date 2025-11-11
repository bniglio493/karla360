'use client'

import { useState, useEffect } from 'react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { 
  CheckCircle, 
  XCircle, 
  AlertCircle, 
  Loader2, 
  RefreshCw,
  Smartphone,
  Bot,
  MessageCircle,
  Users,
  Activity
} from 'lucide-react'
import { toast } from 'react-hot-toast'

interface IntegrationTestResult {
  success: boolean
  message: string
  components: {
    baileys: {
      status: string
      version: string
      description: string
    }
    whatsappAgentService: {
      status: string
      description: string
    }
    apis: {
      connect: {
        status: string
        endpoint: string
        description: string
      }
      status: {
        status: string
        endpoint: string
        description: string
      }
    }
    components: Record<string, { status: string; description: string }>
    database: {
      status: string
      description: string
    }
  }
  features: string[]
  recommendations: string[]
  timestamp: string
}

export function WhatsAppIntegrationDashboard() {
  const [testResult, setTestResult] = useState<IntegrationTestResult | null>(null)
  const [loading, setLoading] = useState(false)
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null)

  const runIntegrationTest = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/admin/whatsapp-integration-test-simple')
      const data = await response.json()
      
      if (response.ok) {
        setTestResult(data)
        setLastUpdate(new Date())
        toast.success('Teste de integração executado com sucesso!')
      } else {
        toast.error(data.error || 'Erro ao executar teste')
      }
    } catch (error) {
      toast.error('Erro ao executar teste de integração')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    runIntegrationTest()
  }, [])

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'success':
        return <CheckCircle className="h-4 w-4 text-green-500" />
      case 'error':
        return <XCircle className="h-4 w-4 text-red-500" />
      case 'pending':
        return <Loader2 className="h-4 w-4 text-blue-500 animate-spin" />
      default:
        return <AlertCircle className="h-4 w-4 text-gray-500" />
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'success':
        return <Badge variant="default" className="bg-green-500">Sucesso</Badge>
      case 'error':
        return <Badge variant="destructive">Erro</Badge>
      case 'pending':
        return <Badge variant="secondary" className="bg-blue-500">Pendente</Badge>
      default:
        return <Badge variant="outline">Desconhecido</Badge>
    }
  }

  if (!testResult) {
    return (
      <div className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Activity className="h-5 w-5" />
              <span>Dashboard de Integração WhatsApp</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin" />
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Dashboard de Integração WhatsApp</h2>
          <p className="text-gray-600">
            Monitoramento completo da integração WhatsApp Agent
          </p>
        </div>
        <div className="flex items-center space-x-2">
          {lastUpdate && (
            <span className="text-sm text-gray-500">
              Última atualização: {lastUpdate.toLocaleTimeString()}
            </span>
          )}
          <Button onClick={runIntegrationTest} disabled={loading}>
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <RefreshCw className="h-4 w-4" />
            )}
            Atualizar
          </Button>
        </div>
      </div>

      {/* Status Geral */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            {getStatusIcon(testResult.components.baileys.status)}
            <span>Status da Integração</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">
                {testResult.components.baileys.status === 'working' ? '✅' : '❌'}
              </div>
              <div className="text-sm text-gray-600">Baileys 6.6.0</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">
                {testResult.components.whatsappAgentService.status === 'working' ? '✅' : '❌'}
              </div>
              <div className="text-sm text-gray-600">Serviço WhatsApp</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">
                {testResult.components.database.status === 'working' ? '✅' : '❌'}
              </div>
              <div className="text-sm text-gray-600">Banco de Dados</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Testes de API */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Activity className="h-5 w-5" />
            <span>Testes de API</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-center justify-between p-3 border rounded">
              <div className="flex items-center space-x-2">
                {getStatusIcon(testResult.components.apis.connect.status)}
                <span className="font-medium">Connect API</span>
              </div>
              <div className="text-right">
                {getStatusBadge(testResult.components.apis.connect.status)}
                <div className="text-xs text-gray-500 mt-1">{testResult.components.apis.connect.description}</div>
              </div>
            </div>
            <div className="flex items-center justify-between p-3 border rounded">
              <div className="flex items-center space-x-2">
                {getStatusIcon(testResult.components.apis.status.status)}
                <span className="font-medium">Status API</span>
              </div>
              <div className="text-right">
                {getStatusBadge(testResult.components.apis.status.status)}
                <div className="text-xs text-gray-500 mt-1">{testResult.components.apis.status.description}</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Componentes */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <MessageCircle className="h-5 w-5" />
            <span>Componentes</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {Object.entries(testResult.components.components).map(([component, result]) => (
              <div key={component} className="flex items-center justify-between p-3 border rounded">
                <div className="flex items-center space-x-2">
                  {getStatusIcon(result.status)}
                  <span className="font-medium">{component}</span>
                </div>
                <div className="text-right">
                  {getStatusBadge(result.status)}
                  <div className="text-xs text-gray-500 mt-1">{result.description}</div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Recursos da Integração */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <CheckCircle className="h-5 w-5" />
            <span>Recursos Implementados</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {testResult.features.map((feature, index) => (
              <div key={index} className="flex items-center space-x-2 text-sm">
                <CheckCircle className="h-4 w-4 text-green-500 flex-shrink-0" />
                <span>{feature}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Recomendações */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <AlertCircle className="h-5 w-5" />
            <span>Recomendações</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {testResult.recommendations.map((recommendation, index) => (
              <div key={index} className="flex items-start space-x-2 text-sm">
                <AlertCircle className="h-4 w-4 text-yellow-500 flex-shrink-0 mt-0.5" />
                <span>{recommendation}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Informações Técnicas */}
      <Card>
        <CardHeader>
          <CardTitle>Informações Técnicas</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <h4 className="font-medium mb-2">APIs Disponíveis:</h4>
              <div className="space-y-2">
                <div className="text-sm font-mono bg-gray-100 p-2 rounded">
                  POST /api/test/whatsapp-agent-connect
                </div>
                <div className="text-sm font-mono bg-gray-100 p-2 rounded">
                  GET /api/test/whatsapp-agent-status
                </div>
                <div className="text-sm font-mono bg-gray-100 p-2 rounded">
                  GET /api/admin/whatsapp-integration-test
                </div>
              </div>
            </div>

            <div className="text-sm text-gray-500">
              <p>Versão Baileys: {testResult.components.baileys.version}</p>
              <p>Timestamp: {new Date(testResult.timestamp).toLocaleString()}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
