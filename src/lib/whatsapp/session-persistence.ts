// ============================================
// PERSISTÊNCIA DE SESSÕES WHATSAPP
// Sistema: Fokus360
// Gerencia sessões WhatsApp de forma persistente
// ============================================

import { createServiceClient } from '@/lib/supabase/server';
import { WASocket } from '@whiskeysockets/baileys';

export interface WhatsAppSessionData {
  agentId: string;
  organizationId: string;
  phoneNumber?: string;
  sessionData: any; // Dados da sessão Baileys
  qrCode?: string;
  status: 'disconnected' | 'connecting' | 'connected' | 'qr_pending';
  lastActivity?: Date;
  expiresAt?: Date;
}

export interface SessionMetrics {
  totalSessions: number;
  activeSessions: number;
  connectedSessions: number;
  qrPendingSessions: number;
  averageSessionDuration: number;
}

export class WhatsAppSessionPersistence {
  private supabase = createServiceClient();

  /**
   * Salva ou atualiza uma sessão WhatsApp
   */
  async saveSession(sessionData: WhatsAppSessionData): Promise<void> {
    try {
      const { data, error } = await this.supabase
        .from('whatsapp_sessions')
        .upsert({
          agent_id: sessionData.agentId,
          organization_id: sessionData.organizationId,
          phone_number: sessionData.phoneNumber,
          session_data: sessionData.sessionData,
          qr_code: sessionData.qrCode,
          status: sessionData.status,
          last_activity: sessionData.lastActivity?.toISOString(),
          expires_at: sessionData.expiresAt?.toISOString(),
          updated_at: new Date().toISOString()
        }, {
          onConflict: 'agent_id,organization_id'
        });

      if (error) {
        console.error('❌ [SessionPersistence] Erro ao salvar sessão:', error);
        throw error;
      }

      console.log(`✅ [SessionPersistence] Sessão salva para agente ${sessionData.agentId}`);
    } catch (error) {
      console.error('❌ [SessionPersistence] Erro ao salvar sessão:', error);
      throw error;
    }
  }

  /**
   * Recupera uma sessão WhatsApp
   */
  async getSession(agentId: string, organizationId: string): Promise<WhatsAppSessionData | null> {
    try {
      const { data, error } = await this.supabase
        .from('whatsapp_sessions')
        .select('*')
        .eq('agent_id', agentId)
        .eq('organization_id', organizationId)
        .single();

      if (error || !data) {
        return null;
      }

      return {
        agentId: data.agent_id,
        organizationId: data.organization_id,
        phoneNumber: data.phone_number,
        sessionData: data.session_data,
        qrCode: data.qr_code,
        status: data.status,
        lastActivity: data.last_activity ? new Date(data.last_activity) : undefined,
        expiresAt: data.expires_at ? new Date(data.expires_at) : undefined
      };
    } catch (error) {
      console.error('❌ [SessionPersistence] Erro ao recuperar sessão:', error);
      return null;
    }
  }

  /**
   * Atualiza status da sessão
   */
  async updateSessionStatus(
    agentId: string, 
    organizationId: string, 
    status: WhatsAppSessionData['status'],
    phoneNumber?: string,
    qrCode?: string
  ): Promise<void> {
    try {
      const updateData: any = {
        status,
        last_activity: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      if (phoneNumber) {
        updateData.phone_number = phoneNumber;
      }

      if (qrCode) {
        updateData.qr_code = qrCode;
      }

      const { error } = await this.supabase
        .from('whatsapp_sessions')
        .update(updateData)
        .eq('agent_id', agentId)
        .eq('organization_id', organizationId);

      if (error) {
        console.error('❌ [SessionPersistence] Erro ao atualizar status:', error);
        throw error;
      }

      console.log(`✅ [SessionPersistence] Status atualizado para agente ${agentId}: ${status}`);
    } catch (error) {
      console.error('❌ [SessionPersistence] Erro ao atualizar status:', error);
      throw error;
    }
  }

  /**
   * Remove uma sessão WhatsApp
   */
  async deleteSession(agentId: string, organizationId: string): Promise<void> {
    try {
      const { error } = await this.supabase
        .from('whatsapp_sessions')
        .delete()
        .eq('agent_id', agentId)
        .eq('organization_id', organizationId);

      if (error) {
        console.error('❌ [SessionPersistence] Erro ao deletar sessão:', error);
        throw error;
      }

      console.log(`✅ [SessionPersistence] Sessão removida para agente ${agentId}`);
    } catch (error) {
      console.error('❌ [SessionPersistence] Erro ao deletar sessão:', error);
      throw error;
    }
  }

  /**
   * Lista todas as sessões de uma organização
   */
  async getOrganizationSessions(organizationId: string): Promise<WhatsAppSessionData[]> {
    try {
      const { data, error } = await this.supabase
        .from('whatsapp_sessions')
        .select('*')
        .eq('organization_id', organizationId)
        .order('updated_at', { ascending: false });

      if (error) {
        console.error('❌ [SessionPersistence] Erro ao listar sessões:', error);
        return [];
      }

      return data.map(session => ({
        agentId: session.agent_id,
        organizationId: session.organization_id,
        phoneNumber: session.phone_number,
        sessionData: session.session_data,
        qrCode: session.qr_code,
        status: session.status,
        lastActivity: session.last_activity ? new Date(session.last_activity) : undefined,
        expiresAt: session.expires_at ? new Date(session.expires_at) : undefined
      }));
    } catch (error) {
      console.error('❌ [SessionPersistence] Erro ao listar sessões:', error);
      return [];
    }
  }

  /**
   * Obtém métricas das sessões
   */
  async getSessionMetrics(organizationId?: string): Promise<SessionMetrics> {
    try {
      let query = this.supabase
        .from('whatsapp_sessions')
        .select('status, created_at, updated_at');

      if (organizationId) {
        query = query.eq('organization_id', organizationId);
      }

      const { data, error } = await query;

      if (error) {
        console.error('❌ [SessionPersistence] Erro ao obter métricas:', error);
        return {
          totalSessions: 0,
          activeSessions: 0,
          connectedSessions: 0,
          qrPendingSessions: 0,
          averageSessionDuration: 0
        };
      }

      const totalSessions = data.length;
      const activeSessions = data.filter(s => s.status !== 'disconnected').length;
      const connectedSessions = data.filter(s => s.status === 'connected').length;
      const qrPendingSessions = data.filter(s => s.status === 'qr_pending').length;

      // Calcular duração média das sessões
      const now = new Date();
      const durations = data
        .filter(s => s.updated_at)
        .map(s => {
          const created = new Date(s.created_at);
          const updated = new Date(s.updated_at);
          return updated.getTime() - created.getTime();
        });

      const averageSessionDuration = durations.length > 0 
        ? durations.reduce((a, b) => a + b, 0) / durations.length 
        : 0;

      return {
        totalSessions,
        activeSessions,
        connectedSessions,
        qrPendingSessions,
        averageSessionDuration
      };
    } catch (error) {
      console.error('❌ [SessionPersistence] Erro ao obter métricas:', error);
      return {
        totalSessions: 0,
        activeSessions: 0,
        connectedSessions: 0,
        qrPendingSessions: 0,
        averageSessionDuration: 0
      };
    }
  }

  /**
   * Limpa sessões expiradas
   */
  async cleanupExpiredSessions(): Promise<number> {
    try {
      const { data, error } = await this.supabase
        .from('whatsapp_sessions')
        .delete()
        .lt('expires_at', new Date().toISOString())
        .select('id');

      if (error) {
        console.error('❌ [SessionPersistence] Erro ao limpar sessões expiradas:', error);
        return 0;
      }

      const deletedCount = data?.length || 0;
      console.log(`✅ [SessionPersistence] ${deletedCount} sessões expiradas removidas`);
      return deletedCount;
    } catch (error) {
      console.error('❌ [SessionPersistence] Erro ao limpar sessões expiradas:', error);
      return 0;
    }
  }

  /**
   * Restaura sessões ativas na inicialização
   */
  async restoreActiveSessions(): Promise<WhatsAppSessionData[]> {
    try {
      const { data, error } = await this.supabase
        .from('whatsapp_sessions')
        .select('*')
        .in('status', ['connected', 'connecting', 'qr_pending'])
        .gt('expires_at', new Date().toISOString());

      if (error) {
        console.error('❌ [SessionPersistence] Erro ao restaurar sessões:', error);
        return [];
      }

      const sessions = data.map(session => ({
        agentId: session.agent_id,
        organizationId: session.organization_id,
        phoneNumber: session.phone_number,
        sessionData: session.session_data,
        qrCode: session.qr_code,
        status: session.status,
        lastActivity: session.last_activity ? new Date(session.last_activity) : undefined,
        expiresAt: session.expires_at ? new Date(session.expires_at) : undefined
      }));

      console.log(`✅ [SessionPersistence] ${sessions.length} sessões ativas restauradas`);
      return sessions;
    } catch (error) {
      console.error('❌ [SessionPersistence] Erro ao restaurar sessões:', error);
      return [];
    }
  }
}

// Singleton
export const whatsappSessionPersistence = new WhatsAppSessionPersistence();
