// ============================================
// CLIENTE WEBSOCKET PARA QR CODE
// Sistema: Fokus360 - Conexão simples com WS-Bot
// ============================================

'use client';

type QRCallback = (qrCode: string) => void;
type StatusCallback = (status: any) => void;
type MessageCallback = (message: any) => void;

class QRWebSocketClient {
  private ws: WebSocket | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private onQrCode: QRCallback | null = null;
  private onStatus: StatusCallback | null = null;
  private onMessage: MessageCallback | null = null;

  constructor() {
    this.connect();
  }

  private connect() {
    try {
      console.log('🔌 [QR WebSocket] Conectando ao WS-Bot...');
      
      const ws = new WebSocket('ws://localhost:8080/stream');
      
      ws.onopen = () => {
        console.log('✅ [QR WebSocket] Conectado ao WS-Bot');
        this.reconnectAttempts = 0;
        this.ws = ws;
      };

      ws.onclose = () => {
        console.log('🔌 [QR WebSocket] Desconectado');
        this.handleReconnect();
      };

      ws.onerror = (error) => {
        console.error('❌ [QR WebSocket] Erro:', error);
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          console.log('📨 [QR WebSocket] Mensagem:', data.type);
          
          switch (data.type) {
            case 'qr':
              console.log('📱 [QR WebSocket] QR Code recebido');
              if (this.onQrCode && data.data) {
                this.onQrCode(data.data);
              }
              break;
            case 'status':
              console.log('📊 [QR WebSocket] Status:', data.data?.state || data.data);
              if (this.onStatus) {
                this.onStatus(data.data);
              }
              break;
            case 'message':
              if (this.onMessage) {
                this.onMessage(data.data);
              }
              break;
          }
        } catch (error) {
          console.error('❌ [QR WebSocket] Erro ao processar:', error);
        }
      };

      this.ws = ws;
    } catch (error) {
      console.error('❌ [QR WebSocket] Erro ao conectar:', error);
      this.handleReconnect();
    }
  }

  private handleReconnect() {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      console.error('❌ [QR WebSocket] Máximo de reconexões atingido');
      return;
    }

    this.reconnectAttempts++;
    const delay = Math.min(1000 * Math.pow(2, this.reconnectAttempts - 1), 16000);
    
    console.log(`🔄 [QR WebSocket] Reconectando em ${delay}ms...`);
    
    setTimeout(() => {
      this.connect();
    }, delay);
  }

  public requestQrCode() {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
      console.error('❌ [QR WebSocket] Não conectado');
      return;
    }
    
    console.log('📱 [QR WebSocket] Solicitando QR Code');
    this.ws.send(JSON.stringify({ action: 'request-qr' }));
  }

  public refreshQrCode() {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
      console.error('❌ [QR WebSocket] Não conectado');
      return;
    }
    
    console.log('🔄 [QR WebSocket] Atualizando QR Code');
    this.ws.send(JSON.stringify({ action: 'refresh-qr' }));
  }

  public getStatus() {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
      console.error('❌ [QR WebSocket] Não conectado');
      return;
    }
    
    console.log('📊 [QR WebSocket] Solicitando status');
    this.ws.send(JSON.stringify({ action: 'get-status' }));
  }

  public setOnQrCode(callback: QRCallback) {
    this.onQrCode = callback;
  }

  public setOnStatus(callback: StatusCallback) {
    this.onStatus = callback;
  }

  public setOnMessage(callback: MessageCallback) {
    this.onMessage = callback;
  }

  public disconnect() {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
  }

  public isConnected(): boolean {
    return this.ws?.readyState === WebSocket.OPEN;
  }
}

// Instância singleton
let qrWebSocketClient: QRWebSocketClient | null = null;

export function getQRWebSocketClient(): QRWebSocketClient {
  if (!qrWebSocketClient) {
    qrWebSocketClient = new QRWebSocketClient();
  }
  return qrWebSocketClient;
}

export default QRWebSocketClient;

