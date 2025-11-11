// ============================================
// SISTEMA DE LOGS DE AUDITORIA
// Sistema: Fokus360
// Logs completos para auditoria e compliance
// ============================================

import { createServiceClient } from '@/lib/supabase/server';

export type AuditEventType = 
  | 'auth' 
  | 'whatsapp' 
  | 'agent' 
  | 'system' 
  | 'user' 
  | 'message' 
  | 'organization';

export type AuditEventName = 
  // Auth events
  | 'login' 
  | 'logout' 
  | 'register' 
  | 'password_reset' 
  | 'token_refresh'
  // WhatsApp events
  | 'whatsapp_connect' 
  | 'whatsapp_disconnect' 
  | 'whatsapp_qr_generated' 
  | 'whatsapp_message_sent' 
  | 'whatsapp_message_received'
  // Agent events
  | 'agent_created' 
  | 'agent_updated' 
  | 'agent_deleted' 
  | 'agent_activated' 
  | 'agent_deactivated'
  // System events
  | 'system_startup' 
  | 'system_shutdown' 
  | 'error_occurred' 
  | 'performance_alert'
  // User events
  | 'user_created' 
  | 'user_updated' 
  | 'user_deleted' 
  | 'user_role_changed'
  // Message events
  | 'message_processed' 
  | 'message_failed' 
  | 'message_escalated'
  // Organization events
  | 'organization_created' 
  | 'organization_updated' 
  | 'organization_deleted';

export interface AuditLogEntry {
  userId?: string;
  eventType: AuditEventType;
  eventName: AuditEventName;
  metadata: Record<string, any>;
  ipAddress?: string;
  userAgent?: string;
  organizationId?: string;
  agentId?: string;
  messageId?: string;
  severity?: 'low' | 'medium' | 'high' | 'critical';
}

export interface AuditLogQuery {
  userId?: string;
  eventType?: AuditEventType;
  eventName?: AuditEventName;
  organizationId?: string;
  agentId?: string;
  severity?: string;
  startDate?: Date;
  endDate?: Date;
  limit?: number;
  offset?: number;
}

export interface AuditLogStats {
  totalLogs: number;
  logsByType: Record<AuditEventType, number>;
  logsBySeverity: Record<string, number>;
  recentActivity: AuditLogEntry[];
  topUsers: Array<{ userId: string; count: number }>;
  topEvents: Array<{ eventName: AuditEventName; count: number }>;
}

export class AuditLogger {
  private supabase = createServiceClient();

  /**
   * Registra um evento de auditoria
   */
  async log(entry: AuditLogEntry): Promise<void> {
    try {
      const { error } = await this.supabase
        .from('audit_logs')
        .insert({
          user_id: entry.userId,
          event_type: entry.eventType,
          event_name: entry.eventName,
          metadata: entry.metadata,
          ip_address: entry.ipAddress,
          user_agent: entry.userAgent,
          organization_id: entry.organizationId,
          agent_id: entry.agentId,
          created_at: new Date().toISOString()
        });

      if (error) {
        console.error('❌ [AuditLogger] Erro ao salvar log:', error);
        return;
      }

      console.log(`📝 [AuditLogger] Evento registrado: ${entry.eventType}.${entry.eventName}`);
    } catch (error) {
      console.error('❌ [AuditLogger] Erro ao registrar evento:', error);
    }
  }

  /**
   * Log de autenticação
   */
  async logAuth(
    eventName: Extract<AuditEventName, 'login' | 'logout' | 'register' | 'password_reset' | 'token_refresh'>,
    userId: string,
    metadata: Record<string, any> = {},
    ipAddress?: string,
    userAgent?: string
  ): Promise<void> {
    await this.log({
      userId,
      eventType: 'auth',
      eventName,
      metadata,
      ipAddress,
      userAgent,
      severity: 'medium'
    });
  }

  /**
   * Log de WhatsApp
   */
  async logWhatsApp(
    eventName: Extract<AuditEventName, 'whatsapp_connect' | 'whatsapp_disconnect' | 'whatsapp_qr_generated' | 'whatsapp_message_sent' | 'whatsapp_message_received'>,
    agentId: string,
    organizationId: string,
    metadata: Record<string, any> = {},
    userId?: string,
    messageId?: string
  ): Promise<void> {
    await this.log({
      userId,
      eventType: 'whatsapp',
      eventName,
      metadata,
      agentId,
      organizationId,
      messageId,
      severity: 'medium'
    });
  }

  /**
   * Log de agente IA
   */
  async logAgent(
    eventName: Extract<AuditEventName, 'agent_created' | 'agent_updated' | 'agent_deleted' | 'agent_activated' | 'agent_deactivated'>,
    agentId: string,
    organizationId: string,
    metadata: Record<string, any> = {},
    userId?: string
  ): Promise<void> {
    await this.log({
      userId,
      eventType: 'agent',
      eventName,
      metadata,
      agentId,
      organizationId,
      severity: 'medium'
    });
  }

  /**
   * Log de sistema
   */
  async logSystem(
    eventName: Extract<AuditEventName, 'system_startup' | 'system_shutdown' | 'error_occurred' | 'performance_alert'>,
    metadata: Record<string, any> = {},
    severity: 'low' | 'medium' | 'high' | 'critical' = 'medium',
    organizationId?: string
  ): Promise<void> {
    await this.log({
      eventType: 'system',
      eventName,
      metadata,
      organizationId,
      severity
    });
  }

  /**
   * Log de mensagem
   */
  async logMessage(
    eventName: Extract<AuditEventName, 'message_processed' | 'message_failed' | 'message_escalated'>,
    messageId: string,
    organizationId: string,
    metadata: Record<string, any> = {},
    userId?: string,
    agentId?: string
  ): Promise<void> {
    await this.log({
      userId,
      eventType: 'message',
      eventName,
      metadata,
      messageId,
      organizationId,
      agentId,
      severity: 'low'
    });
  }

  /**
   * Busca logs de auditoria
   */
  async queryLogs(query: AuditLogQuery): Promise<AuditLogEntry[]> {
    try {
      let supabaseQuery = this.supabase
        .from('audit_logs')
        .select('*')
        .order('created_at', { ascending: false });

      if (query.userId) {
        supabaseQuery = supabaseQuery.eq('user_id', query.userId);
      }

      if (query.eventType) {
        supabaseQuery = supabaseQuery.eq('event_type', query.eventType);
      }

      if (query.eventName) {
        supabaseQuery = supabaseQuery.eq('event_name', query.eventName);
      }

      if (query.organizationId) {
        supabaseQuery = supabaseQuery.eq('organization_id', query.organizationId);
      }

      if (query.agentId) {
        supabaseQuery = supabaseQuery.eq('agent_id', query.agentId);
      }

      if (query.startDate) {
        supabaseQuery = supabaseQuery.gte('created_at', query.startDate.toISOString());
      }

      if (query.endDate) {
        supabaseQuery = supabaseQuery.lte('created_at', query.endDate.toISOString());
      }

      if (query.limit) {
        supabaseQuery = supabaseQuery.limit(query.limit);
      }

      if (query.offset) {
        supabaseQuery = supabaseQuery.range(query.offset, query.offset + (query.limit || 50) - 1);
      }

      const { data, error } = await supabaseQuery;

      if (error) {
        console.error('❌ [AuditLogger] Erro ao buscar logs:', error);
        return [];
      }

      return data.map(log => ({
        userId: log.user_id,
        eventType: log.event_type,
        eventName: log.event_name,
        metadata: log.metadata,
        ipAddress: log.ip_address,
        userAgent: log.user_agent,
        organizationId: log.organization_id,
        agentId: log.agent_id,
        messageId: log.message_id,
        severity: log.severity
      }));
    } catch (error) {
      console.error('❌ [AuditLogger] Erro ao buscar logs:', error);
      return [];
    }
  }

  /**
   * Obtém estatísticas dos logs
   */
  async getStats(organizationId?: string, days: number = 30): Promise<AuditLogStats> {
    try {
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - days);

      let query = this.supabase
        .from('audit_logs')
        .select('*')
        .gte('created_at', startDate.toISOString());

      if (organizationId) {
        query = query.eq('organization_id', organizationId);
      }

      const { data, error } = await query;

      if (error) {
        console.error('❌ [AuditLogger] Erro ao obter estatísticas:', error);
        return {
          totalLogs: 0,
          logsByType: {} as Record<AuditEventType, number>,
          logsBySeverity: {},
          recentActivity: [],
          topUsers: [],
          topEvents: []
        };
      }

      const totalLogs = data.length;

      // Logs por tipo
      const logsByType = data.reduce((acc, log) => {
        acc[log.event_type] = (acc[log.event_type] || 0) + 1;
        return acc;
      }, {} as Record<AuditEventType, number>);

      // Logs por severidade
      const logsBySeverity = data.reduce((acc, log) => {
        const severity = log.severity || 'medium';
        acc[severity] = (acc[severity] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

      // Atividade recente (últimos 10)
      const recentActivity = data
        .slice(0, 10)
        .map(log => ({
          userId: log.user_id,
          eventType: log.event_type,
          eventName: log.event_name,
          metadata: log.metadata,
          ipAddress: log.ip_address,
          userAgent: log.user_agent,
          organizationId: log.organization_id,
          agentId: log.agent_id,
          messageId: log.message_id,
          severity: log.severity
        }));

      // Top usuários
      const userCounts = data.reduce((acc, log) => {
        if (log.user_id) {
          acc[log.user_id] = (acc[log.user_id] || 0) + 1;
        }
        return acc;
      }, {} as Record<string, number>);

      const topUsers = Object.entries(userCounts)
        .map(([userId, count]) => ({ userId, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 10);

      // Top eventos
      const eventCounts = data.reduce((acc, log) => {
        acc[log.event_name] = (acc[log.event_name] || 0) + 1;
        return acc;
      }, {} as Record<AuditEventName, number>);

      const topEvents = Object.entries(eventCounts)
        .map(([eventName, count]) => ({ eventName: eventName as AuditEventName, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 10);

      return {
        totalLogs,
        logsByType,
        logsBySeverity,
        recentActivity,
        topUsers,
        topEvents
      };
    } catch (error) {
      console.error('❌ [AuditLogger] Erro ao obter estatísticas:', error);
      return {
        totalLogs: 0,
        logsByType: {} as Record<AuditEventType, number>,
        logsBySeverity: {},
        recentActivity: [],
        topUsers: [],
        topEvents: []
      };
    }
  }

  /**
   * Exporta logs para CSV
   */
  async exportLogs(query: AuditLogQuery): Promise<string> {
    try {
      const logs = await this.queryLogs(query);
      
      const headers = [
        'Timestamp',
        'User ID',
        'Event Type',
        'Event Name',
        'Organization ID',
        'Agent ID',
        'Message ID',
        'IP Address',
        'User Agent',
        'Severity',
        'Metadata'
      ];

      const csvRows = [
        headers.join(','),
        ...logs.map(log => [
          new Date().toISOString(),
          log.userId || '',
          log.eventType,
          log.eventName,
          log.organizationId || '',
          log.agentId || '',
          log.messageId || '',
          log.ipAddress || '',
          log.userAgent || '',
          log.severity || 'medium',
          JSON.stringify(log.metadata)
        ].join(','))
      ];

      return csvRows.join('\n');
    } catch (error) {
      console.error('❌ [AuditLogger] Erro ao exportar logs:', error);
      return '';
    }
  }
}

// Singleton
export const auditLogger = new AuditLogger();
