import { WhatsAppService } from '../../WhatsAppService';
import { createServiceClient } from '@/lib/supabase/server';

export interface BaileysStatus {
  isConnected: boolean;
  qrCode?: string;
  phoneNumber?: string;
  error?: string;
  lastActivity?: Date;
}

class BaileysManager {
  private static instances: Map<string, BaileysManager> = new Map();
  private whatsappService: WhatsAppService | null = null;
  private agentId: string;
  private isInitialized: boolean = false;
  private status: BaileysStatus = {
    isConnected: false
  };

  private constructor(agentId: string) {
    this.agentId = agentId;
  }

  public static getInstance(agentId: string): BaileysManager {
    if (!BaileysManager.instances.has(agentId)) {
      BaileysManager.instances.set(agentId, new BaileysManager(agentId));
    }
    return BaileysManager.instances.get(agentId)!;
  }

  public async initialize(): Promise<void> {
    if (this.isInitialized) {
      console.log(`✅ Baileys já inicializado para agente: ${this.agentId}`);
      return;
    }

    try {
      console.log(`🚀 Inicializando Baileys para agente: ${this.agentId}`);
      
      // Criar instância do WhatsAppService
      this.whatsappService = new WhatsAppService();
      
      // Conectar ao WhatsApp
      await this.whatsappService.connectToWhatsApp();
      
      this.isInitialized = true;
      this.status.isConnected = true;
      this.status.lastActivity = new Date();
      
      console.log(`✅ Baileys inicializado com sucesso para agente: ${this.agentId}`);
      
      // Atualizar status no banco de dados
      await this.updateDatabaseStatus();
      
    } catch (error) {
      console.error(`❌ Erro ao inicializar Baileys para agente ${this.agentId}:`, error);
      this.status.error = error instanceof Error ? error.message : 'Erro desconhecido';
      this.status.isConnected = false;
    }
  }

  public getStatus(): BaileysStatus {
    return { ...this.status };
  }

  public isConnected(): boolean {
    return this.status.isConnected;
  }

  public getSocketInfo(): any {
    return {
      hasService: !!this.whatsappService,
      isInitialized: this.isInitialized,
      agentId: this.agentId
    };
  }

  public async sendMessage(to: string, content: string): Promise<{ success: boolean; error?: string }> {
    if (!this.whatsappService || !this.isConnected()) {
      return { success: false, error: 'Baileys não está conectado' };
    }

    try {
      await this.whatsappService.sendMessage(to, content);
      this.status.lastActivity = new Date();
      await this.updateDatabaseStatus();
      return { success: true };
    } catch (error) {
      console.error(`❌ Erro ao enviar mensagem via Baileys:`, error);
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Erro desconhecido' 
      };
    }
  }

  public async disconnect(): Promise<void> {
    try {
      console.log(`🔌 Desconectando Baileys para agente: ${this.agentId}`);
      
      // TODO: Implementar desconexão do WhatsAppService
      // Por enquanto, apenas atualiza o status
      this.status.isConnected = false;
      this.status.lastActivity = new Date();
      
      await this.updateDatabaseStatus();
      
      // Remover instância
      BaileysManager.instances.delete(this.agentId);
      
      console.log(`✅ Baileys desconectado para agente: ${this.agentId}`);
    } catch (error) {
      console.error(`❌ Erro ao desconectar Baileys:`, error);
    }
  }

  private async updateDatabaseStatus(): Promise<void> {
    try {
      const supabase = createServiceClient();
      
      await supabase
        .from('ai_agent_channels')
        .update({
          config: {
            isConnected: this.status.isConnected,
            lastUpdated: new Date().toISOString(),
            sessionName: `baileys-agent-${this.agentId}`,
            error: this.status.error
          },
          last_activity: this.status.lastActivity?.toISOString(),
          updated_at: new Date().toISOString()
        })
        .eq('agent_id', this.agentId)
        .eq('channel_type', 'BAILEYS');
        
    } catch (error) {
      console.error('❌ Erro ao atualizar status no banco:', error);
    }
  }

  public static async stopAll(): Promise<void> {
    const instances = Array.from(BaileysManager.instances.values());
    await Promise.all(instances.map(instance => instance.disconnect()));
  }

  public static getActiveInstances(): Array<{ agentId: string; isConnected: boolean; lastActivity?: Date }> {
    return Array.from(BaileysManager.instances.entries()).map(([agentId, instance]) => ({
      agentId,
      isConnected: instance.isConnected(),
      lastActivity: instance.status.lastActivity
    }));
  }

  public static async removeInstance(agentId: string): Promise<void> {
    const instance = BaileysManager.instances.get(agentId);
    if (instance) {
      await instance.disconnect();
    }
  }
}

export { BaileysManager };
