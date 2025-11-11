'use client'

import { useState, useEffect } from 'react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { 
  Activity, 
  AlertTriangle, 
  CheckCircle, 
  XCircle, 
  Clock, 
  TrendingUp,
  TrendingDown,
  Server,
  Database,
  MessageCircle,
  Users,
  Zap,
  BarChart3,
  RefreshCw,
  Download
} from 'lucide-react'
import { toast } from 'react-hot-toast'

interface PerformanceStats {
  averageResponseTime: number
  totalMemoryUsage: number
  cpuUsage: number
  messageProcessingRate: number
  errorRate: number
  activeConnections: number
  databaseQueryTime: number
}

interface AlertStats {
  totalAlerts: number
  activeAlerts: number
  resolvedAlerts: number
  alertsByType: Record<string, number>
  alertsByStatus: Record<string, number>
  recentAlerts: Array<{
    id: string
    alertType: string
    alertName: string
    description: string
    status: string
    createdAt: string
  }>
  averageResolutionTime: number
}

interface SessionMetrics {
  totalSessions: number
  activeSessions: number
  connectedSessions: number
  qrPendingSessions: number
  averageSessionDuration: number
}

export function ProductionMonitoringDashboard() {
  const [performanceStats, setPerformanceStats] = useState<PerformanceStats | null>(null)
  const [alertStats, setAlertStats] = useState<AlertStats | null>(null)
  const [sessionMetrics, setSessionMetrics] = useState<SessionMetrics | null>(null)
  const [loading, setLoading] = useState(false)
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null)

  const fetchMonitoringData = async () => {
    setLoading(true)
    try {
      // Buscar todos os dados de uma vez
      const response = await fetch('/api/test/monitoring-data')
      const data = await response.json()
      
      if (data.success) {
        // Configurar dados de performance
        setPerformanceStats({
          averageResponseTime: data.performance.averageResponseTime,
          totalMemoryUsage: data.performance.totalMemoryUsage * 1024 * 1024, // Convert to bytes
          cpuUsage: data.performance.cpuUsage,
          messageProcessingRate: data.performance.messageProcessingRate,
          errorRate: data.performance.errorRate,
          activeConnections: data.performance.activeConnections,
          databaseQueryTime: data.performance.databaseQueryTime
        })

        // Configurar dados de alertas
        setAlertStats({
          totalAlerts: data.alerts.totalAlerts,
          activeAlerts: data.alerts.activeAlerts,
          resolvedAlerts: data.alerts.resolvedAlerts,
          alertsByType: data.alerts.alertsByType,
          alertsByStatus: { active: data.alerts.activeAlerts, resolved: data.alerts.resolvedAlerts },
          recentAlerts: data.alerts.recentAlerts,
          averageResolutionTime: 300000 // 5 minutes in ms
        })

        // Configurar dados de sessões
        setSessionMetrics({
          totalSessions: data.sessions.totalSessions,
          activeSessions: data.sessions.activeSessions,
          connectedSessions: data.sessions.connectedSessions,
          qrPendingSessions: data.sessions.qrPendingSessions,
          averageSessionDuration: data.sessions.averageSessionDuration * 1000 // Convert to ms
        })
      }

      setLastUpdate(new Date())
      toast.success('Dados de monitoramento atualizados!')
    } catch (error) {
      console.error('Erro ao carregar dados:', error)
      toast.error('Erro ao carregar dados de monitoramento')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchMonitoringData()
    // Atualizar a cada 30 segundos
    const interval = setInterval(fetchMonitoringData, 30000)
    return () => clearInterval(interval)
  }, [])

  const getStatusColor = (value: number, thresholds: { warning: number; critical: number }) => {
    if (value >= thresholds.critical) return 'text-red-500'
    if (value >= thresholds.warning) return 'text-yellow-500'
    return 'text-green-500'
  }

  const getStatusIcon = (value: number, thresholds: { warning: number; critical: number }) => {
    if (value >= thresholds.critical) return <XCircle className="h-4 w-4 text-red-500" />
    if (value >= thresholds.warning) return <AlertTriangle className="h-4 w-4 text-yellow-500" />
    return <CheckCircle className="h-4 w-4 text-green-500" />
  }

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  const formatDuration = (ms: number) => {
    if (ms < 1000) return `${ms.toFixed(0)}ms`
    return `${(ms / 1000).toFixed(1)}s`
  }

  if (!performanceStats || !alertStats || !sessionMetrics) {
    return (
      <div className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Activity className="h-5 w-5" />
              <span>Dashboard de Monitoramento de Produção</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-center py-8">
              <RefreshCw className="h-8 w-8 animate-spin" />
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
          <h2 className="text-2xl font-bold">Dashboard de Monitoramento de Produção</h2>
          <p className="text-gray-600">
            Monitoramento em tempo real do sistema Fokus360
          </p>
        </div>
        <div className="flex items-center space-x-2">
          {lastUpdate && (
            <span className="text-sm text-gray-500">
              Última atualização: {lastUpdate.toLocaleTimeString()}
            </span>
          )}
          <Button onClick={fetchMonitoringData} disabled={loading}>
            {loading ? (
              <RefreshCw className="h-4 w-4 animate-spin" />
            ) : (
              <RefreshCw className="h-4 w-4" />
            )}
            Atualizar
          </Button>
        </div>
      </div>

      {/* Métricas de Performance */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Tempo de Resposta</CardTitle>
            {getStatusIcon(performanceStats.averageResponseTime, { warning: 1000, critical: 5000 })}
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${getStatusColor(performanceStats.averageResponseTime, { warning: 1000, critical: 5000 })}`}>
              {formatDuration(performanceStats.averageResponseTime)}
            </div>
            <p className="text-xs text-muted-foreground">
              Tempo médio de resposta das APIs
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Uso de Memória</CardTitle>
            {getStatusIcon(performanceStats.totalMemoryUsage, { warning: 100 * 1024 * 1024, critical: 500 * 1024 * 1024 })}
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${getStatusColor(performanceStats.totalMemoryUsage, { warning: 100 * 1024 * 1024, critical: 500 * 1024 * 1024 })}`}>
              {formatBytes(performanceStats.totalMemoryUsage)}
            </div>
            <p className="text-xs text-muted-foreground">
              Uso total de memória do sistema
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Uso de CPU</CardTitle>
            {getStatusIcon(performanceStats.cpuUsage, { warning: 70, critical: 90 })}
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${getStatusColor(performanceStats.cpuUsage, { warning: 70, critical: 90 })}`}>
              {performanceStats.cpuUsage.toFixed(1)}%
            </div>
            <p className="text-xs text-muted-foreground">
              Uso de CPU do processo
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Taxa de Erro</CardTitle>
            {getStatusIcon(performanceStats.errorRate, { warning: 5, critical: 10 })}
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${getStatusColor(performanceStats.errorRate, { warning: 5, critical: 10 })}`}>
              {performanceStats.errorRate.toFixed(2)}%
            </div>
            <p className="text-xs text-muted-foreground">
              Taxa de erro do sistema
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Métricas de WhatsApp */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Sessões Ativas</CardTitle>
            <MessageCircle className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {sessionMetrics.activeSessions}
            </div>
            <p className="text-xs text-muted-foreground">
              Sessões WhatsApp ativas
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Conectadas</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {sessionMetrics.connectedSessions}
            </div>
            <p className="text-xs text-muted-foreground">
              Sessões conectadas
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Aguardando QR</CardTitle>
            <Clock className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">
              {sessionMetrics.qrPendingSessions}
            </div>
            <p className="text-xs text-muted-foreground">
              Aguardando QR Code
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Processamento</CardTitle>
            <Zap className="h-4 w-4 text-purple-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">
              {performanceStats.messageProcessingRate.toFixed(1)}
            </div>
            <p className="text-xs text-muted-foreground">
              Mensagens/min
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Alertas do Sistema */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <AlertTriangle className="h-5 w-5" />
            <span>Alertas do Sistema</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-red-600">
                {alertStats.activeAlerts}
              </div>
              <div className="text-sm text-gray-600">Alertas Ativos</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">
                {alertStats.resolvedAlerts}
              </div>
              <div className="text-sm text-gray-600">Resolvidos</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">
                {formatDuration(alertStats.averageResolutionTime)}
              </div>
              <div className="text-sm text-gray-600">Tempo Médio Resolução</div>
            </div>
          </div>

          {alertStats.recentAlerts.length > 0 && (
            <div className="space-y-2">
              <h4 className="font-medium">Alertas Recentes</h4>
              {alertStats.recentAlerts.slice(0, 5).map((alert) => (
                <div key={alert.id} className="flex items-center justify-between p-2 border rounded">
                  <div className="flex items-center space-x-2">
                    {alert.alertType === 'critical' && <XCircle className="h-4 w-4 text-red-500" />}
                    {alert.alertType === 'warning' && <AlertTriangle className="h-4 w-4 text-yellow-500" />}
                    {alert.alertType === 'info' && <CheckCircle className="h-4 w-4 text-blue-500" />}
                    <span className="font-medium">{alert.alertName}</span>
                    <Badge variant={alert.status === 'active' ? 'destructive' : 'default'}>
                      {alert.status}
                    </Badge>
                  </div>
                  <div className="text-sm text-gray-500">
                    {new Date(alert.createdAt).toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Métricas de Banco de Dados */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Database className="h-5 w-5" />
            <span>Performance do Banco de Dados</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">
                {formatDuration(performanceStats.databaseQueryTime)}
              </div>
              <div className="text-sm text-gray-600">Tempo Médio de Query</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">
                {sessionMetrics.totalSessions}
              </div>
              <div className="text-sm text-gray-600">Total de Sessões</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Ações Rápidas */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <BarChart3 className="h-5 w-5" />
            <span>Ações Rápidas</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm">
              <Download className="h-4 w-4 mr-2" />
              Exportar Relatório
            </Button>
            <Button variant="outline" size="sm">
              <RefreshCw className="h-4 w-4 mr-2" />
              Limpar Cache
            </Button>
            <Button variant="outline" size="sm">
              <Server className="h-4 w-4 mr-2" />
              Reiniciar Serviços
            </Button>
            <Button variant="outline" size="sm">
              <Users className="h-4 w-4 mr-2" />
              Notificar Equipe
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
