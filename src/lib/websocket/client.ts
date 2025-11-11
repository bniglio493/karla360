// ============================================
// CLIENTE WEBSOCKET - SOCKET.IO CLIENT
// Sistema: Fokus360
// ============================================

'use client';

import { io, Socket } from 'socket.io-client';
import { WebSocketEvents, WebSocketClientEvents, NotificationData } from './types';

class WebSocketClient {
  private socket: Socket | null = null;
  private isConnected = false;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 1000;

  constructor() {
    // DESABILITADO: Socket.IO não compatível com WS-Bot atual
    // O inbox usa SSE para mensagens em tempo real
    // this.connect();
  }

  private connect() {
    if (this.socket?.connected) {
      return;
    }

    // Conectar diretamente ao WS-Bot na porta 8080
    const serverUrl = process.env.NODE_ENV === 'production' 
      ? process.env.NEXT_PUBLIC_WS_BOT_URL || 'ws://localhost:8080'
      : 'ws://localhost:8080';

    this.socket = io(serverUrl, {
      transports: ['websocket', 'polling'],
      timeout: 20000,
      forceNew: true
    });

    this.setupEventHandlers();
  }

  private setupEventHandlers() {
    if (!this.socket) return;

    this.socket.on('connect', () => {
      console.log('🔌 [WebSocket Client] Conectado ao servidor');
      this.isConnected = true;
      this.reconnectAttempts = 0;
    });

    this.socket.on('disconnect', (reason) => {
      console.log('🔌 [WebSocket Client] Desconectado:', reason);
      this.isConnected = false;
      this.handleReconnect();
    });

    this.socket.on('connect_error', (error) => {
      // Silenciar erro - Socket.IO não está em uso
      // console.error('❌ [WebSocket Client] Erro de conexão:', error);
      this.handleReconnect();
    });

    // Eventos de WhatsApp
    this.socket.on('whatsapp:connected', (data: WebSocketEvents['whatsapp:connected']) => {
      console.log('✅ [WebSocket Client] WhatsApp conectado:', data);
      this.handleWhatsAppConnected(data);
    });

    this.socket.on('whatsapp:disconnected', (data: WebSocketEvents['whatsapp:disconnected']) => {
      console.log('❌ [WebSocket Client] WhatsApp desconectado:', data);
      this.handleWhatsAppDisconnected(data);
    });

    this.socket.on('whatsapp:qr_generated', (data: WebSocketEvents['whatsapp:qr_generated']) => {
      console.log('📱 [WebSocket Client] QR Code gerado:', data);
      this.handleQRGenerated(data);
    });

    this.socket.on('whatsapp:error', (data: WebSocketEvents['whatsapp:error']) => {
      console.error('❌ [WebSocket Client] Erro WhatsApp:', data);
      this.handleWhatsAppError(data);
    });

    // Eventos de mensagens
    this.socket.on('message:received', (data: WebSocketEvents['message:received']) => {
      console.log('📩 [WebSocket Client] Mensagem recebida:', data);
      this.handleMessageReceived(data);
    });

    this.socket.on('message:sent', (data: WebSocketEvents['message:sent']) => {
      console.log('📤 [WebSocket Client] Mensagem enviada:', data);
      this.handleMessageSent(data);
    });

    // Eventos de status
    this.socket.on('status:update', (data: WebSocketEvents['status:update']) => {
      console.log('📊 [WebSocket Client] Status atualizado:', data);
      this.handleStatusUpdate(data);
    });

    // Eventos de notificação
    this.socket.on('notification:new', (data: NotificationData) => {
      console.log('🔔 [WebSocket Client] Nova notificação:', data);
      this.handleNewNotification(data);
    });

    // Eventos de dashboard
    this.socket.on('dashboard:metrics_update', (data: WebSocketEvents['dashboard:metrics_update']) => {
      console.log('📈 [WebSocket Client] Métricas atualizadas:', data);
      this.handleDashboardMetrics(data);
    });
  }

  private handleReconnect() {
    // DESABILITADO: Não tentar reconectar automaticamente
    // O inbox funciona com SSE
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      // console.error('❌ [WebSocket Client] Máximo de tentativas de reconexão atingido');
      return;
    }

    this.reconnectAttempts++;
    // const delay = this.reconnectDelay * Math.pow(2, this.reconnectAttempts - 1);
    
    // console.log(`🔄 [WebSocket Client] Tentativa de reconexão ${this.reconnectAttempts}/${this.maxReconnectAttempts} em ${delay}ms`);
    
    // setTimeout(() => {
    //   this.connect();
    // }, delay);
  }

  // Handlers de eventos (podem ser sobrescritos)
  private handleWhatsAppConnected(data: WebSocketEvents['whatsapp:connected']) {
    // Implementar lógica específica se necessário
  }

  private handleWhatsAppDisconnected(data: WebSocketEvents['whatsapp:disconnected']) {
    // Implementar lógica específica se necessário
  }

  private handleQRGenerated(data: WebSocketEvents['whatsapp:qr_generated']) {
    // Implementar lógica específica se necessário
  }

  private handleWhatsAppError(data: WebSocketEvents['whatsapp:error']) {
    // Implementar lógica específica se necessário
  }

  private handleMessageReceived(data: WebSocketEvents['message:received']) {
    // Implementar lógica específica se necessário
  }

  private handleMessageSent(data: WebSocketEvents['message:sent']) {
    // Implementar lógica específica se necessário
  }

  private handleStatusUpdate(data: WebSocketEvents['status:update']) {
    // Implementar lógica específica se necessário
  }

  private handleNewNotification(data: NotificationData) {
    // Implementar lógica específica se necessário
  }

  private handleDashboardMetrics(data: WebSocketEvents['dashboard:metrics_update']) {
    // Implementar lógica específica se necessário
  }

  // Métodos públicos
  public joinOrganization(organizationId: string) {
    if (this.socket?.connected) {
      this.socket.emit('join:organization', { organizationId });
    }
  }

  public joinAgent(agentId: string) {
    if (this.socket?.connected) {
      this.socket.emit('join:agent', { agentId });
    }
  }

  public leaveAgent(agentId: string) {
    if (this.socket?.connected) {
      this.socket.emit('leave:agent', { agentId });
    }
  }

  public subscribeNotifications(userId: string) {
    if (this.socket?.connected) {
      this.socket.emit('subscribe:notifications', { userId });
    }
  }

  public unsubscribeNotifications(userId: string) {
    if (this.socket?.connected) {
      this.socket.emit('unsubscribe:notifications', { userId });
    }
  }

  public markNotificationAsRead(notificationId: string) {
    if (this.socket?.connected) {
      this.socket.emit('notification:read', { notificationId });
    }
  }

  public isSocketConnected(): boolean {
    return this.isConnected && this.socket?.connected === true;
  }

  public disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.isConnected = false;
    }
  }

  // Métodos para adicionar listeners customizados
  public onWhatsAppConnected(callback: (data: WebSocketEvents['whatsapp:connected']) => void) {
    this.socket?.on('whatsapp:connected', callback);
  }

  public onWhatsAppDisconnected(callback: (data: WebSocketEvents['whatsapp:disconnected']) => void) {
    this.socket?.on('whatsapp:disconnected', callback);
  }

  public onQRGenerated(callback: (data: WebSocketEvents['whatsapp:qr_generated']) => void) {
    this.socket?.on('whatsapp:qr_generated', callback);
  }

  public onWhatsAppError(callback: (data: WebSocketEvents['whatsapp:error']) => void) {
    this.socket?.on('whatsapp:error', callback);
  }

  public onMessageReceived(callback: (data: WebSocketEvents['message:received']) => void) {
    this.socket?.on('message:received', callback);
  }

  public onMessageSent(callback: (data: WebSocketEvents['message:sent']) => void) {
    this.socket?.on('message:sent', callback);
  }

  public onStatusUpdate(callback: (data: WebSocketEvents['status:update']) => void) {
    this.socket?.on('status:update', callback);
  }

  public onNewNotification(callback: (data: NotificationData) => void) {
    this.socket?.on('notification:new', callback);
  }

  public onDashboardMetrics(callback: (data: WebSocketEvents['dashboard:metrics_update']) => void) {
    this.socket?.on('dashboard:metrics_update', callback);
  }
}

// Instância singleton
let webSocketClient: WebSocketClient | null = null;

export function getWebSocketClient(): WebSocketClient {
  if (!webSocketClient) {
    webSocketClient = new WebSocketClient();
  }
  return webSocketClient;
}

export default WebSocketClient;
