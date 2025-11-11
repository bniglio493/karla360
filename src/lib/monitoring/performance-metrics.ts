// ============================================
// SISTEMA DE MÉTRICAS DE PERFORMANCE
// Sistema: Fokus360
// Monitoramento de performance em tempo real
// ============================================

import { createServiceClient } from '@/lib/supabase/server';

export type MetricType = 
  | 'response_time' 
  | 'memory_usage' 
  | 'cpu_usage' 
  | 'message_processing' 
  | 'whatsapp_connection' 
  | 'database_query' 
  | 'api_request' 
  | 'error_rate';

export type MetricUnit = 'ms' | 'bytes' | 'percent' | 'count' | 'requests_per_second';

export interface PerformanceMetric {
  metricType: MetricType;
  metricName: string;
  value: number;
  unit: MetricUnit;
  tags: Record<string, string>;
  organizationId?: string;
  agentId?: string;
  timestamp?: Date;
}

export interface MetricThreshold {
  metricType: MetricType;
  metricName: string;
  warningThreshold: number;
  criticalThreshold: number;
  organizationId?: string;
}

export interface PerformanceStats {
  averageResponseTime: number;
  totalMemoryUsage: number;
  cpuUsage: number;
  messageProcessingRate: number;
  errorRate: number;
  activeConnections: number;
  databaseQueryTime: number;
}

export interface PerformanceAlert {
  id: string;
  metricType: MetricType;
  metricName: string;
  currentValue: number;
  threshold: number;
  severity: 'warning' | 'critical';
  message: string;
  organizationId?: string;
  agentId?: string;
  timestamp: Date;
}

export class PerformanceMetricsCollector {
  private supabase = createServiceClient();
  private metrics: PerformanceMetric[] = [];
  private thresholds: MetricThreshold[] = [];
  private isCollecting = false;

  constructor() {
    this.loadThresholds();
    this.startCollection();
  }

  /**
   * Registra uma métrica de performance
   */
  async recordMetric(metric: PerformanceMetric): Promise<void> {
    try {
      const metricData = {
        metric_type: metric.metricType,
        metric_name: metric.metricName,
        value: metric.value,
        unit: metric.unit,
        tags: metric.tags,
        organization_id: metric.organizationId,
        agent_id: metric.agentId,
        created_at: (metric.timestamp || new Date()).toISOString()
      };

      const { error } = await this.supabase
        .from('performance_metrics')
        .insert(metricData);

      if (error) {
        console.error('❌ [PerformanceMetrics] Erro ao registrar métrica:', error);
        return;
      }

      // Verificar thresholds
      await this.checkThresholds(metric);

      console.log(`📊 [PerformanceMetrics] Métrica registrada: ${metric.metricType}.${metric.metricName} = ${metric.value}${metric.unit}`);
    } catch (error) {
      console.error('❌ [PerformanceMetrics] Erro ao registrar métrica:', error);
    }
  }

  /**
   * Registra tempo de resposta de API
   */
  async recordApiResponseTime(
    endpoint: string, 
    responseTime: number, 
    organizationId?: string,
    agentId?: string
  ): Promise<void> {
    await this.recordMetric({
      metricType: 'response_time',
      metricName: `api.${endpoint}`,
      value: responseTime,
      unit: 'ms',
      tags: { endpoint, method: 'GET' },
      organizationId,
      agentId
    });
  }

  /**
   * Registra uso de memória
   */
  async recordMemoryUsage(
    memoryUsage: number, 
    organizationId?: string,
    agentId?: string
  ): Promise<void> {
    await this.recordMetric({
      metricType: 'memory_usage',
      metricName: 'system.memory',
      value: memoryUsage,
      unit: 'bytes',
      tags: { type: 'heap' },
      organizationId,
      agentId
    });
  }

  /**
   * Registra uso de CPU
   */
  async recordCpuUsage(
    cpuUsage: number, 
    organizationId?: string,
    agentId?: string
  ): Promise<void> {
    await this.recordMetric({
      metricType: 'cpu_usage',
      metricName: 'system.cpu',
      value: cpuUsage,
      unit: 'percent',
      tags: { type: 'process' },
      organizationId,
      agentId
    });
  }

  /**
   * Registra processamento de mensagem
   */
  async recordMessageProcessing(
    processingTime: number,
    messageType: string,
    organizationId?: string,
    agentId?: string
  ): Promise<void> {
    await this.recordMetric({
      metricType: 'message_processing',
      metricName: 'message.processing_time',
      value: processingTime,
      unit: 'ms',
      tags: { message_type: messageType },
      organizationId,
      agentId
    });
  }

  /**
   * Registra conexão WhatsApp
   */
  async recordWhatsAppConnection(
    connectionTime: number,
    status: string,
    organizationId?: string,
    agentId?: string
  ): Promise<void> {
    await this.recordMetric({
      metricType: 'whatsapp_connection',
      metricName: 'whatsapp.connection_time',
      value: connectionTime,
      unit: 'ms',
      tags: { status },
      organizationId,
      agentId
    });
  }

  /**
   * Registra query de banco de dados
   */
  async recordDatabaseQuery(
    queryTime: number,
    queryType: string,
    organizationId?: string,
    agentId?: string
  ): Promise<void> {
    await this.recordMetric({
      metricType: 'database_query',
      metricName: 'database.query_time',
      value: queryTime,
      unit: 'ms',
      tags: { query_type: queryType },
      organizationId,
      agentId
    });
  }

  /**
   * Registra taxa de erro
   */
  async recordErrorRate(
    errorRate: number,
    errorType: string,
    organizationId?: string,
    agentId?: string
  ): Promise<void> {
    await this.recordMetric({
      metricType: 'error_rate',
      metricName: 'system.error_rate',
      value: errorRate,
      unit: 'percent',
      tags: { error_type: errorType },
      organizationId,
      agentId
    });
  }

  /**
   * Obtém estatísticas de performance
   */
  async getPerformanceStats(
    organizationId?: string,
    timeRange: number = 60 // minutos
  ): Promise<PerformanceStats> {
    try {
      const startTime = new Date();
      startTime.setMinutes(startTime.getMinutes() - timeRange);

      let query = this.supabase
        .from('performance_metrics')
        .select('*')
        .gte('created_at', startTime.toISOString());

      if (organizationId) {
        query = query.eq('organization_id', organizationId);
      }

      const { data, error } = await query;

      if (error || !data) {
        return {
          averageResponseTime: 0,
          totalMemoryUsage: 0,
          cpuUsage: 0,
          messageProcessingRate: 0,
          errorRate: 0,
          activeConnections: 0,
          databaseQueryTime: 0
        };
      }

      // Calcular estatísticas
      const responseTimeMetrics = data.filter(m => m.metric_type === 'response_time');
      const memoryMetrics = data.filter(m => m.metric_type === 'memory_usage');
      const cpuMetrics = data.filter(m => m.metric_type === 'cpu_usage');
      const messageMetrics = data.filter(m => m.metric_type === 'message_processing');
      const errorMetrics = data.filter(m => m.metric_type === 'error_rate');
      const connectionMetrics = data.filter(m => m.metric_type === 'whatsapp_connection');
      const dbMetrics = data.filter(m => m.metric_type === 'database_query');

      const averageResponseTime = responseTimeMetrics.length > 0
        ? responseTimeMetrics.reduce((sum, m) => sum + m.value, 0) / responseTimeMetrics.length
        : 0;

      const totalMemoryUsage = memoryMetrics.length > 0
        ? memoryMetrics.reduce((sum, m) => sum + m.value, 0)
        : 0;

      const cpuUsage = cpuMetrics.length > 0
        ? cpuMetrics.reduce((sum, m) => sum + m.value, 0) / cpuMetrics.length
        : 0;

      const messageProcessingRate = messageMetrics.length > 0
        ? messageMetrics.length / (timeRange / 60) // mensagens por minuto
        : 0;

      const errorRate = errorMetrics.length > 0
        ? errorMetrics.reduce((sum, m) => sum + m.value, 0) / errorMetrics.length
        : 0;

      const activeConnections = connectionMetrics.filter(m => m.tags?.status === 'connected').length;

      const databaseQueryTime = dbMetrics.length > 0
        ? dbMetrics.reduce((sum, m) => sum + m.value, 0) / dbMetrics.length
        : 0;

      return {
        averageResponseTime,
        totalMemoryUsage,
        cpuUsage,
        messageProcessingRate,
        errorRate,
        activeConnections,
        databaseQueryTime
      };
    } catch (error) {
      console.error('❌ [PerformanceMetrics] Erro ao obter estatísticas:', error);
      return {
        averageResponseTime: 0,
        totalMemoryUsage: 0,
        cpuUsage: 0,
        messageProcessingRate: 0,
        errorRate: 0,
        activeConnections: 0,
        databaseQueryTime: 0
      };
    }
  }

  /**
   * Carrega thresholds de métricas
   */
  private async loadThresholds(): Promise<void> {
    try {
      // Thresholds padrão
      this.thresholds = [
        {
          metricType: 'response_time',
          metricName: 'api.*',
          warningThreshold: 1000,
          criticalThreshold: 5000
        },
        {
          metricType: 'memory_usage',
          metricName: 'system.memory',
          warningThreshold: 100 * 1024 * 1024, // 100MB
          criticalThreshold: 500 * 1024 * 1024 // 500MB
        },
        {
          metricType: 'cpu_usage',
          metricName: 'system.cpu',
          warningThreshold: 70,
          criticalThreshold: 90
        },
        {
          metricType: 'error_rate',
          metricName: 'system.error_rate',
          warningThreshold: 5,
          criticalThreshold: 10
        }
      ];
    } catch (error) {
      console.error('❌ [PerformanceMetrics] Erro ao carregar thresholds:', error);
    }
  }

  /**
   * Verifica thresholds e gera alertas
   */
  private async checkThresholds(metric: PerformanceMetric): Promise<void> {
    try {
      const threshold = this.thresholds.find(t => 
        t.metricType === metric.metricType && 
        (t.metricName === metric.metricName || t.metricName.endsWith('*'))
      );

      if (!threshold) return;

      let severity: 'warning' | 'critical' | null = null;
      let thresholdValue = 0;

      if (metric.value >= threshold.criticalThreshold) {
        severity = 'critical';
        thresholdValue = threshold.criticalThreshold;
      } else if (metric.value >= threshold.warningThreshold) {
        severity = 'warning';
        thresholdValue = threshold.warningThreshold;
      }

      if (severity) {
        await this.createAlert({
          metricType: metric.metricType,
          metricName: metric.metricName,
          currentValue: metric.value,
          threshold: thresholdValue,
          severity,
          message: `${metric.metricName} está em ${severity}: ${metric.value}${metric.unit} (threshold: ${thresholdValue}${metric.unit})`,
          organizationId: metric.organizationId,
          agentId: metric.agentId
        });
      }
    } catch (error) {
      console.error('❌ [PerformanceMetrics] Erro ao verificar thresholds:', error);
    }
  }

  /**
   * Cria alerta de performance
   */
  private async createAlert(alert: Omit<PerformanceAlert, 'id' | 'timestamp'>): Promise<void> {
    try {
      const { error } = await this.supabase
        .from('system_alerts')
        .insert({
          alert_type: alert.severity,
          alert_name: `${alert.metricType}.${alert.metricName}`,
          description: alert.message,
          status: 'active',
          metadata: {
            metric_type: alert.metricType,
            metric_name: alert.metricName,
            current_value: alert.currentValue,
            threshold: alert.threshold
          },
          organization_id: alert.organizationId,
          agent_id: alert.agentId
        });

      if (error) {
        console.error('❌ [PerformanceMetrics] Erro ao criar alerta:', error);
      } else {
        console.log(`🚨 [PerformanceMetrics] Alerta criado: ${alert.severity} - ${alert.message}`);
      }
    } catch (error) {
      console.error('❌ [PerformanceMetrics] Erro ao criar alerta:', error);
    }
  }

  /**
   * Inicia coleta automática de métricas do sistema
   */
  private startCollection(): void {
    if (this.isCollecting) return;

    this.isCollecting = true;

    // Coletar métricas do sistema a cada 30 segundos
    setInterval(async () => {
      try {
        // Uso de memória
        const memUsage = process.memoryUsage();
        await this.recordMemoryUsage(memUsage.heapUsed);

        // Uso de CPU (aproximado)
        const cpuUsage = process.cpuUsage();
        const cpuPercent = (cpuUsage.user + cpuUsage.system) / 1000000; // Convert to seconds
        await this.recordCpuUsage(cpuPercent);

        console.log(`📊 [PerformanceMetrics] Métricas coletadas: Mem=${Math.round(memUsage.heapUsed / 1024 / 1024)}MB, CPU=${cpuPercent.toFixed(2)}%`);
      } catch (error) {
        console.error('❌ [PerformanceMetrics] Erro na coleta automática:', error);
      }
    }, 30000); // 30 segundos
  }

  /**
   * Para a coleta de métricas
   */
  stopCollection(): void {
    this.isCollecting = false;
  }
}

// Singleton
export const performanceMetricsCollector = new PerformanceMetricsCollector();
