import { WhatsAppService } from '../../WhatsAppService';
import { WhatsAppMessageHandler } from '../WhatsAppMessageHandler';
import { createClient } from '@supabase/supabase-js';

interface BaileysInstance {
  service: WhatsAppService;
  messageHandler: WhatsAppMessageHandler | null;
  isConnected: boolean;
  agentId: string;
  lastActivity: Date;
}

class BaileysManager {
  private instances: Map<string, BaileysInstance> = new Map();
  private supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );

  /**
   * Iniciar instância do Baileys para um agente
   */
  async startInstance(agentId: string): Promise<{ success: boolean; qrCode?: string; error?: string }> {
    try {
      // Verificar se já existe uma instância ativa
      if (this.instances.has(agentId)) {
        const instance = this.instances.get(agentId)!;
        if (instance.isConnected) {
          return { success: true, error: 'Instância já está ativa' };
        }
      }

      // Criar nova instância
      const service = new WhatsAppService();
      const instance: BaileysInstance = {
        service,
        messageHandler: null,
        isConnected: false,
        agentId,
        lastActivity: new Date()
      };

      // Conectar ao WhatsApp
      await service.connectToWhatsApp();

      // Configurar listeners
      this.setupInstanceListeners(instance);

      // Salvar instância
      this.instances.set(agentId, instance);

      // Atualizar status no banco
      await this.updateAgentStatus(agentId, 'connecting');

      return { success: true };
    } catch (error) {
      console.error('Erro ao iniciar instância Baileys:', error);
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Erro desconhecido' 
      };
    }
  }

  /**
   * Parar instância do Baileys
   */
  async stopInstance(agentId: string): Promise<{ success: boolean; error?: string }> {
    try {
      const instance = this.instances.get(agentId);
      if (!instance) {
        return { success: false, error: 'Instância não encontrada' };
      }

      // TODO: Implementar desconexão do Baileys
      // Por enquanto, apenas remove da memória
      this.instances.delete(agentId);

      // Atualizar status no banco
      await this.updateAgentStatus(agentId, 'disconnected');

      return { success: true };
    } catch (error) {
      console.error('Erro ao parar instância Baileys:', error);
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Erro desconhecido' 
      };
    }
  }

  /**
   * Obter status de uma instância
   */
  getInstanceStatus(agentId: string): { isConnected: boolean; lastActivity: Date | null; error?: string } {
    const instance = this.instances.get(agentId);
    if (!instance) {
      return { isConnected: false, lastActivity: null, error: 'Instância não encontrada' };
    }

    return {
      isConnected: instance.isConnected,
      lastActivity: instance.lastActivity
    };
  }

  /**
   * Enviar mensagem via Baileys
   */
  async sendMessage(agentId: string, to: string, content: string): Promise<{ success: boolean; error?: string }> {
    try {
      const instance = this.instances.get(agentId);
      if (!instance) {
        return { success: false, error: 'Instância não encontrada' };
      }

      if (!instance.isConnected) {
        return { success: false, error: 'Instância não está conectada' };
      }

      await instance.service.sendMessage(to, content);
      instance.lastActivity = new Date();

      return { success: true };
    } catch (error) {
      console.error('Erro ao enviar mensagem via Baileys:', error);
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Erro desconhecido' 
      };
    }
  }

  /**
   * Configurar listeners da instância
   */
  private setupInstanceListeners(instance: BaileysInstance): void {
    // TODO: Implementar listeners específicos do Baileys
    // Por enquanto, apenas marca como conectado quando o serviço estiver pronto
    setTimeout(() => {
      instance.isConnected = true;
      instance.lastActivity = new Date();
      this.updateAgentStatus(instance.agentId, 'connected');
    }, 2000);
  }

  /**
   * Atualizar status do agente no banco
   */
  private async updateAgentStatus(agentId: string, status: 'connecting' | 'connected' | 'disconnected'): Promise<void> {
    try {
      await this.supabase
        .from('ai_agent_channels')
        .update({ 
          config: { status },
          updated_at: new Date().toISOString()
        })
        .eq('agent_id', agentId)
        .eq('channel_type', 'BAILEYS');
    } catch (error) {
      console.error('Erro ao atualizar status do agente:', error);
    }
  }

  /**
   * Obter todas as instâncias ativas
   */
  getActiveInstances(): Array<{ agentId: string; isConnected: boolean; lastActivity: Date }> {
    return Array.from(this.instances.values()).map(instance => ({
      agentId: instance.agentId,
      isConnected: instance.isConnected,
      lastActivity: instance.lastActivity
    }));
  }

  /**
   * Parar todas as instâncias
   */
  async stopAll(): Promise<void> {
    const agentIds = Array.from(this.instances.keys());
    await Promise.all(agentIds.map(agentId => this.stopInstance(agentId)));
  }
}

// Instância singleton
export const baileysManager = new BaileysManager();
