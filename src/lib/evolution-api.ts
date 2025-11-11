/**
 * Evolution API Integration Service
 * Serviço para integração com a Evolution API (Docker)
 * Substitui a implementação anterior do Baileys/WWebJS
 */

interface EvolutionApiConfig {
  baseUrl: string;
  instanceName: string;
  token: string;
  apiKey: string;
}

interface CreateInstanceRequest {
  instanceName: string;
  token: string;
  qrcode?: boolean;
  webhook?: string;
  webhook_by_events?: boolean;
  events?: string[];
}

interface SendMessageRequest {
  number: string;
  text: string;
  delay?: number;
}

interface InstanceStatus {
  instance: {
    instanceName: string;
    status: 'open' | 'connecting' | 'close';
    qrcode?: {
      code: string;
      base64: string;
    };
  };
}

export class EvolutionApiService {
  private config: EvolutionApiConfig;

  constructor(config: EvolutionApiConfig) {
    this.config = config;
  }

  /**
   * Criar nova instância do WhatsApp
   */
  async createInstance(webhookUrl?: string): Promise<any> {
    const payload: CreateInstanceRequest = {
      instanceName: this.config.instanceName,
      token: this.config.token,
      qrcode: true,
      webhook: webhookUrl || `https://webhook.site/unique-id`,
      webhook_by_events: false,
      events: [
        'APPLICATION_STARTUP',
        'QRCODE_UPDATED',
        'MESSAGES_UPSERT',
        'MESSAGES_UPDATE',
        'MESSAGES_DELETE',
        'SEND_MESSAGE',
        'CONTACTS_SET',
        'CONTACTS_UPSERT',
        'CONTACTS_UPDATE',
        'PRESENCE_UPDATE',
        'CHATS_SET',
        'CHATS_UPSERT',
        'CHATS_UPDATE',
        'CHATS_DELETE',
        'GROUPS_UPSERT',
        'GROUP_UPDATE',
        'GROUP_PARTICIPANTS_UPDATE',
        'CONNECTION_UPDATE',
        'CALL'
      ]
    };

    const response = await fetch(`${this.config.baseUrl}/instance/create`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'apikey': this.config.apiKey,
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error(`Erro ao criar instância: ${response.statusText}`);
    }

    return response.json();
  }

  /**
   * Verificar status da instância
   */
  async getInstanceStatus(): Promise<InstanceStatus> {
    const response = await fetch(
      `${this.config.baseUrl}/instance/status/${this.config.instanceName}`,
      {
        headers: {
          'apikey': this.config.apiKey,
        },
      }
    );

    if (!response.ok) {
      throw new Error(`Erro ao verificar status: ${response.statusText}`);
    }

    return response.json();
  }

  /**
   * Obter QR Code para conexão
   */
  async getQRCode(): Promise<any> {
    const response = await fetch(
      `${this.config.baseUrl}/instance/connect/${this.config.instanceName}`,
      {
        headers: {
          'apikey': this.config.apiKey,
        },
      }
    );

    if (!response.ok) {
      throw new Error(`Erro ao obter QR Code: ${response.statusText}`);
    }

    return response.json();
  }

  /**
   * Verificar estado de conexão
   */
  async getConnectionState(): Promise<any> {
    const response = await fetch(
      `${this.config.baseUrl}/instance/connectionState/${this.config.instanceName}`,
      {
        headers: {
          'apikey': this.config.apiKey,
        },
      }
    );

    if (!response.ok) {
      throw new Error(`Erro ao verificar conexão: ${response.statusText}`);
    }

    return response.json();
  }

  /**
   * Enviar mensagem de texto
   */
  async sendTextMessage(request: SendMessageRequest): Promise<any> {
    const response = await fetch(
      `${this.config.baseUrl}/message/sendText/${this.config.instanceName}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'apikey': this.config.apiKey,
        },
        body: JSON.stringify(request),
      }
    );

    if (!response.ok) {
      throw new Error(`Erro ao enviar mensagem: ${response.statusText}`);
    }

    return response.json();
  }

  /**
   * Enviar mensagem com mídia
   */
  async sendMediaMessage(
    number: string,
    mediaUrl: string,
    caption?: string
  ): Promise<any> {
    const response = await fetch(
      `${this.config.baseUrl}/message/sendMedia/${this.config.instanceName}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'apikey': this.config.apiKey,
        },
        body: JSON.stringify({
          number,
          mediaUrl,
          caption,
        }),
      }
    );

    if (!response.ok) {
      throw new Error(`Erro ao enviar mídia: ${response.statusText}`);
    }

    return response.json();
  }

  /**
   * Deletar instância
   */
  async deleteInstance(): Promise<any> {
    const response = await fetch(
      `${this.config.baseUrl}/instance/delete/${this.config.instanceName}`,
      {
        method: 'DELETE',
        headers: {
          'apikey': this.config.apiKey,
        },
      }
    );

    if (!response.ok) {
      throw new Error(`Erro ao deletar instância: ${response.statusText}`);
    }

    return response.json();
  }

  /**
   * Listar todas as instâncias
   */
  async listInstances(): Promise<any> {
    const response = await fetch(`${this.config.baseUrl}/instance/fetchInstances`, {
      headers: {
        'apikey': this.config.apiKey,
      },
    });

    if (!response.ok) {
      throw new Error(`Erro ao listar instâncias: ${response.statusText}`);
    }

    return response.json();
  }
}

// Instância padrão para o Fokus360
export const evolutionApi = new EvolutionApiService({
  baseUrl: process.env.NEXT_PUBLIC_EVOLUTION_API_URL || 'http://localhost:3001',
  instanceName: 'fokus360_agent',
  token: 'fokus360_token_2024',
  apiKey: process.env.NEXT_PUBLIC_EVOLUTION_API_KEY || 'fokus360_2024_key',
});

// Hook para usar no React
export function useEvolutionApi() {
  return {
    createInstance: evolutionApi.createInstance.bind(evolutionApi),
    getInstanceStatus: evolutionApi.getInstanceStatus.bind(evolutionApi),
    getQRCode: evolutionApi.getQRCode.bind(evolutionApi),
    getConnectionState: evolutionApi.getConnectionState.bind(evolutionApi),
    sendTextMessage: evolutionApi.sendTextMessage.bind(evolutionApi),
    sendMediaMessage: evolutionApi.sendMediaMessage.bind(evolutionApi),
    deleteInstance: evolutionApi.deleteInstance.bind(evolutionApi),
    listInstances: evolutionApi.listInstances.bind(evolutionApi),
  };
}
