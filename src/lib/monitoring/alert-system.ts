// ============================================
// SISTEMA DE ALERTAS
// Sistema: Fokus360
// Sistema de alertas e notificações em tempo real
// ============================================

import { createServiceClient } from '@/lib/supabase/server';
import { auditLogger } from '@/lib/audit/audit-logger';

export type AlertType = 'error' | 'warning' | 'info' | 'critical';
export type AlertStatus = 'active' | 'resolved' | 'acknowledged';
export type AlertChannel = 'email' | 'webhook' | 'slack' | 'whatsapp' | 'dashboard';

export interface SystemAlert {
  id: string;
  alertType: AlertType;
  alertName: string;
  description: string;
  status: AlertStatus;
  metadata: Record<string, any>;
  organizationId?: string;
  agentId?: string;
  resolvedAt?: Date;
  resolvedBy?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface AlertRule {
  id: string;
  name: string;
  description: string;
  condition: string; // Expressão para avaliar
  alertType: AlertType;
  channels: AlertChannel[];
  organizationId?: string;
  isActive: boolean;
  cooldownMinutes: number; // Tempo entre alertas similares
  lastTriggered?: Date;
}

export interface AlertNotification {
  id: string;
  alertId: string;
  channel: AlertChannel;
  recipient: string;
  message: string;
  sentAt: Date;
  status: 'pending' | 'sent' | 'failed';
  error?: string;
}

export interface AlertStats {
  totalAlerts: number;
  activeAlerts: number;
  resolvedAlerts: number;
  alertsByType: Record<AlertType, number>;
  alertsByStatus: Record<AlertStatus, number>;
  recentAlerts: SystemAlert[];
  averageResolutionTime: number;
}

export class AlertSystem {
  private supabase = createServiceClient();
  private alertRules: AlertRule[] = [];
  private isMonitoring = false;

  constructor() {
    this.loadAlertRules();
    this.startMonitoring();
  }

  /**
   * Cria um alerta do sistema
   */
  async createAlert(alert: Omit<SystemAlert, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> {
    try {
      const { data, error } = await this.supabase
        .from('system_alerts')
        .insert({
          alert_type: alert.alertType,
          alert_name: alert.alertName,
          description: alert.description,
          status: alert.status,
          metadata: alert.metadata,
          organization_id: alert.organizationId,
          agent_id: alert.agentId,
          resolved_at: alert.resolvedAt?.toISOString(),
          resolved_by: alert.resolvedBy,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        })
        .select('id')
        .single();

      if (error) {
        console.error('❌ [AlertSystem] Erro ao criar alerta:', error);
        throw error;
      }

      const alertId = data.id;

      // Log de auditoria
      await auditLogger.logSystem('error_occurred', {
        alert_id: alertId,
        alert_type: alert.alertType,
        alert_name: alert.alertName,
        organization_id: alert.organizationId,
        agent_id: alert.agentId
      }, alert.alertType === 'critical' ? 'critical' : 'high');

      // Enviar notificações
      await this.sendAlertNotifications(alertId, alert);

      console.log(`🚨 [AlertSystem] Alerta criado: ${alert.alertType} - ${alert.alertName}`);
      return alertId;
    } catch (error) {
      console.error('❌ [AlertSystem] Erro ao criar alerta:', error);
      throw error;
    }
  }

  /**
   * Resolve um alerta
   */
  async resolveAlert(alertId: string, resolvedBy: string): Promise<void> {
    try {
      const { error } = await this.supabase
        .from('system_alerts')
        .update({
          status: 'resolved',
          resolved_at: new Date().toISOString(),
          resolved_by: resolvedBy,
          updated_at: new Date().toISOString()
        })
        .eq('id', alertId);

      if (error) {
        console.error('❌ [AlertSystem] Erro ao resolver alerta:', error);
        throw error;
      }

      // Log de auditoria
      await auditLogger.logSystem('error_occurred', {
        alert_id: alertId,
        action: 'resolved',
        resolved_by: resolvedBy
      }, 'medium');

      console.log(`✅ [AlertSystem] Alerta resolvido: ${alertId}`);
    } catch (error) {
      console.error('❌ [AlertSystem] Erro ao resolver alerta:', error);
      throw error;
    }
  }

  /**
   * Acknowledges um alerta
   */
  async acknowledgeAlert(alertId: string, acknowledgedBy: string): Promise<void> {
    try {
      const { error } = await this.supabase
        .from('system_alerts')
        .update({
          status: 'acknowledged',
          updated_at: new Date().toISOString()
        })
        .eq('id', alertId);

      if (error) {
        console.error('❌ [AlertSystem] Erro ao reconhecer alerta:', error);
        throw error;
      }

      console.log(`👀 [AlertSystem] Alerta reconhecido: ${alertId}`);
    } catch (error) {
      console.error('❌ [AlertSystem] Erro ao reconhecer alerta:', error);
      throw error;
    }
  }

  /**
   * Lista alertas
   */
  async getAlerts(
    organizationId?: string,
    status?: AlertStatus,
    alertType?: AlertType,
    limit: number = 50
  ): Promise<SystemAlert[]> {
    try {
      let query = this.supabase
        .from('system_alerts')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(limit);

      if (organizationId) {
        query = query.eq('organization_id', organizationId);
      }

      if (status) {
        query = query.eq('status', status);
      }

      if (alertType) {
        query = query.eq('alert_type', alertType);
      }

      const { data, error } = await query;

      if (error) {
        console.error('❌ [AlertSystem] Erro ao buscar alertas:', error);
        return [];
      }

      return data.map(alert => ({
        id: alert.id,
        alertType: alert.alert_type,
        alertName: alert.alert_name,
        description: alert.description,
        status: alert.status,
        metadata: alert.metadata,
        organizationId: alert.organization_id,
        agentId: alert.agent_id,
        resolvedAt: alert.resolved_at ? new Date(alert.resolved_at) : undefined,
        resolvedBy: alert.resolved_by,
        createdAt: new Date(alert.created_at),
        updatedAt: new Date(alert.updated_at)
      }));
    } catch (error) {
      console.error('❌ [AlertSystem] Erro ao buscar alertas:', error);
      return [];
    }
  }

  /**
   * Obtém estatísticas dos alertas
   */
  async getAlertStats(organizationId?: string, days: number = 30): Promise<AlertStats> {
    try {
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - days);

      let query = this.supabase
        .from('system_alerts')
        .select('*')
        .gte('created_at', startDate.toISOString());

      if (organizationId) {
        query = query.eq('organization_id', organizationId);
      }

      const { data, error } = await query;

      if (error) {
        console.error('❌ [AlertSystem] Erro ao obter estatísticas:', error);
        return {
          totalAlerts: 0,
          activeAlerts: 0,
          resolvedAlerts: 0,
          alertsByType: {} as Record<AlertType, number>,
          alertsByStatus: {} as Record<AlertStatus, number>,
          recentAlerts: [],
          averageResolutionTime: 0
        };
      }

      const totalAlerts = data.length;
      const activeAlerts = data.filter(a => a.status === 'active').length;
      const resolvedAlerts = data.filter(a => a.status === 'resolved').length;

      const alertsByType = data.reduce((acc, alert) => {
        acc[alert.alert_type] = (acc[alert.alert_type] || 0) + 1;
        return acc;
      }, {} as Record<AlertType, number>);

      const alertsByStatus = data.reduce((acc, alert) => {
        acc[alert.status] = (acc[alert.status] || 0) + 1;
        return acc;
      }, {} as Record<AlertStatus, number>);

      const recentAlerts = data
        .slice(0, 10)
        .map(alert => ({
          id: alert.id,
          alertType: alert.alert_type,
          alertName: alert.alert_name,
          description: alert.description,
          status: alert.status,
          metadata: alert.metadata,
          organizationId: alert.organization_id,
          agentId: alert.agent_id,
          resolvedAt: alert.resolved_at ? new Date(alert.resolved_at) : undefined,
          resolvedBy: alert.resolved_by,
          createdAt: new Date(alert.created_at),
          updatedAt: new Date(alert.updated_at)
        }));

      // Calcular tempo médio de resolução
      const resolvedAlertsWithTime = data
        .filter(a => a.status === 'resolved' && a.resolved_at)
        .map(a => {
          const created = new Date(a.created_at);
          const resolved = new Date(a.resolved_at);
          return resolved.getTime() - created.getTime();
        });

      const averageResolutionTime = resolvedAlertsWithTime.length > 0
        ? resolvedAlertsWithTime.reduce((sum, time) => sum + time, 0) / resolvedAlertsWithTime.length
        : 0;

      return {
        totalAlerts,
        activeAlerts,
        resolvedAlerts,
        alertsByType,
        alertsByStatus,
        recentAlerts,
        averageResolutionTime
      };
    } catch (error) {
      console.error('❌ [AlertSystem] Erro ao obter estatísticas:', error);
      return {
        totalAlerts: 0,
        activeAlerts: 0,
        resolvedAlerts: 0,
        alertsByType: {} as Record<AlertType, number>,
        alertsByStatus: {} as Record<AlertStatus, number>,
        recentAlerts: [],
        averageResolutionTime: 0
      };
    }
  }

  /**
   * Envia notificações do alerta
   */
  private async sendAlertNotifications(alertId: string, alert: Omit<SystemAlert, 'id' | 'createdAt' | 'updatedAt'>): Promise<void> {
    try {
      const message = this.formatAlertMessage(alert);
      
      // Enviar para dashboard (WebSocket)
      await this.sendToDashboard(alertId, alert, message);

      // Enviar para webhook se configurado
      await this.sendToWebhook(alertId, alert, message);

      // Enviar para email se crítico
      if (alert.alertType === 'critical') {
        await this.sendToEmail(alertId, alert, message);
      }

      console.log(`📢 [AlertSystem] Notificações enviadas para alerta ${alertId}`);
    } catch (error) {
      console.error('❌ [AlertSystem] Erro ao enviar notificações:', error);
    }
  }

  /**
   * Formata mensagem do alerta
   */
  private formatAlertMessage(alert: Omit<SystemAlert, 'id' | 'createdAt' | 'updatedAt'>): string {
    const emoji = {
      error: '❌',
      warning: '⚠️',
      info: 'ℹ️',
      critical: '🚨'
    }[alert.alertType];

    return `${emoji} **${alert.alertName}**\n\n${alert.description}\n\n**Tipo:** ${alert.alertType.toUpperCase()}\n**Organização:** ${alert.organizationId || 'N/A'}\n**Agente:** ${alert.agentId || 'N/A'}\n**Timestamp:** ${new Date().toISOString()}`;
  }

  /**
   * Envia alerta para dashboard via WebSocket
   */
  private async sendToDashboard(alertId: string, alert: Omit<SystemAlert, 'id' | 'createdAt' | 'updatedAt'>, message: string): Promise<void> {
    try {
      // Implementar envio via WebSocket
      console.log(`📊 [AlertSystem] Enviando para dashboard: ${alertId}`);
    } catch (error) {
      console.error('❌ [AlertSystem] Erro ao enviar para dashboard:', error);
    }
  }

  /**
   * Envia alerta para webhook
   */
  private async sendToWebhook(alertId: string, alert: Omit<SystemAlert, 'id' | 'createdAt' | 'updatedAt'>, message: string): Promise<void> {
    try {
      const webhookUrl = process.env.ALERT_WEBHOOK_URL;
      if (!webhookUrl) return;

      await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          alertId,
          alertType: alert.alertType,
          alertName: alert.alertName,
          description: alert.description,
          message,
          organizationId: alert.organizationId,
          agentId: alert.agentId,
          timestamp: new Date().toISOString()
        })
      });

      console.log(`🔗 [AlertSystem] Enviado para webhook: ${alertId}`);
    } catch (error) {
      console.error('❌ [AlertSystem] Erro ao enviar para webhook:', error);
    }
  }

  /**
   * Envia alerta para email
   */
  private async sendToEmail(alertId: string, alert: Omit<SystemAlert, 'id' | 'createdAt' | 'updatedAt'>, message: string): Promise<void> {
    try {
      // Implementar envio de email
      console.log(`📧 [AlertSystem] Enviando email: ${alertId}`);
    } catch (error) {
      console.error('❌ [AlertSystem] Erro ao enviar email:', error);
    }
  }

  /**
   * Carrega regras de alerta
   */
  private async loadAlertRules(): Promise<void> {
    try {
      // Regras padrão
      this.alertRules = [
        {
          id: 'high-error-rate',
          name: 'Taxa de Erro Alta',
          description: 'Taxa de erro superior a 10%',
          condition: 'error_rate > 10',
          alertType: 'critical',
          channels: ['dashboard', 'webhook', 'email'],
          isActive: true,
          cooldownMinutes: 15
        },
        {
          id: 'high-response-time',
          name: 'Tempo de Resposta Alto',
          description: 'Tempo de resposta superior a 5 segundos',
          condition: 'response_time > 5000',
          alertType: 'warning',
          channels: ['dashboard', 'webhook'],
          isActive: true,
          cooldownMinutes: 10
        },
        {
          id: 'high-memory-usage',
          name: 'Uso de Memória Alto',
          description: 'Uso de memória superior a 500MB',
          condition: 'memory_usage > 524288000',
          alertType: 'warning',
          channels: ['dashboard', 'webhook'],
          isActive: true,
          cooldownMinutes: 30
        },
        {
          id: 'whatsapp-disconnection',
          name: 'Desconexão WhatsApp',
          description: 'Agente WhatsApp desconectado',
          condition: 'whatsapp_status == "disconnected"',
          alertType: 'error',
          channels: ['dashboard', 'webhook'],
          isActive: true,
          cooldownMinutes: 5
        }
      ];

      console.log(`📋 [AlertSystem] ${this.alertRules.length} regras de alerta carregadas`);
    } catch (error) {
      console.error('❌ [AlertSystem] Erro ao carregar regras:', error);
    }
  }

  /**
   * Inicia monitoramento de alertas
   */
  private startMonitoring(): void {
    if (this.isMonitoring) return;

    this.isMonitoring = true;

    // Verificar alertas a cada 30 segundos
    setInterval(async () => {
      try {
        await this.checkAlertRules();
      } catch (error) {
        console.error('❌ [AlertSystem] Erro no monitoramento:', error);
      }
    }, 30000);

    console.log('🔍 [AlertSystem] Monitoramento de alertas iniciado');
  }

  /**
   * Verifica regras de alerta
   */
  private async checkAlertRules(): Promise<void> {
    try {
      // Implementar verificação de regras
      // Por enquanto, apenas log
      console.log('🔍 [AlertSystem] Verificando regras de alerta...');
    } catch (error) {
      console.error('❌ [AlertSystem] Erro ao verificar regras:', error);
    }
  }
}

// Singleton
export const alertSystem = new AlertSystem();
