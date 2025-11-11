// ============================================
// SERVIDOR WEBSOCKET - SOCKET.IO
// Sistema: Fokus360
// ============================================

import { Server as SocketIOServer } from 'socket.io';
import { createServer } from 'http';
import { NextApiRequest, NextApiResponse } from 'next';
import { WebSocketEvents, WebSocketClientEvents, WebSocketUser, WebSocketRoom, NotificationData } from './types';

class WebSocketManager {
  private io: SocketIOServer;
  private users: Map<string, WebSocketUser> = new Map();
  private rooms: Map<string, WebSocketRoom> = new Map();
  private notifications: Map<string, NotificationData> = new Map();

  constructor() {
    this.io = new SocketIOServer({
      cors: {
        origin: process.env.NODE_ENV === 'production' 
          ? process.env.NEXT_PUBLIC_APP_URL 
          : ['http://localhost:3000', 'http://127.0.0.1:3000'],
        credentials: true,
      },
      namespace: '/whatsapp'
    });

    this.setupEventHandlers();
  }

  private setupEventHandlers() {
    this.io.on('connection', (socket) => {
      console.log(`🔌 [WebSocket] Cliente conectado: ${socket.id}`);

      // Eventos de autenticação e organização
      socket.on('join:organization', (data: { organizationId: string }) => {
        this.joinOrganization(socket, data.organizationId);
      });

      socket.on('join:agent', (data: { agentId: string }) => {
        this.joinAgent(socket, data.agentId);
      });

      socket.on('leave:agent', (data: { agentId: string }) => {
        this.leaveAgent(socket, data.agentId);
      });

      socket.on('subscribe:notifications', (data: { userId: string }) => {
        this.subscribeNotifications(socket, data.userId);
      });

      socket.on('unsubscribe:notifications', (data: { userId: string }) => {
        this.unsubscribeNotifications(socket, data.userId);
      });

      // Eventos de notificação
      socket.on('notification:read', (data: { notificationId: string }) => {
        this.markNotificationAsRead(data.notificationId);
      });

      socket.on('disconnect', () => {
        this.handleDisconnect(socket);
      });
    });
  }

  private joinOrganization(socket: any, organizationId: string) {
    socket.join(`org:${organizationId}`);
    console.log(`🏢 [WebSocket] Socket ${socket.id} entrou na organização ${organizationId}`);
  }

  private joinAgent(socket: any, agentId: string) {
    socket.join(`agent:${agentId}`);
    console.log(`🤖 [WebSocket] Socket ${socket.id} entrou no agente ${agentId}`);
  }

  private leaveAgent(socket: any, agentId: string) {
    socket.leave(`agent:${agentId}`);
    console.log(`🤖 [WebSocket] Socket ${socket.id} saiu do agente ${agentId}`);
  }

  private subscribeNotifications(socket: any, userId: string) {
    socket.join(`notifications:${userId}`);
    console.log(`🔔 [WebSocket] Socket ${socket.id} inscrito em notificações para usuário ${userId}`);
  }

  private unsubscribeNotifications(socket: any, userId: string) {
    socket.leave(`notifications:${userId}`);
    console.log(`🔔 [WebSocket] Socket ${socket.id} desinscrito de notificações para usuário ${userId}`);
  }

  private markNotificationAsRead(notificationId: string) {
    const notification = this.notifications.get(notificationId);
    if (notification) {
      notification.read = true;
      this.notifications.set(notificationId, notification);
    }
  }

  private handleDisconnect(socket: any) {
    console.log(`🔌 [WebSocket] Cliente desconectado: ${socket.id}`);
    // Limpar dados do usuário se necessário
  }

  // Métodos públicos para emitir eventos
  public emitWhatsAppConnected(agentId: string, phoneNumber: string) {
    const event: WebSocketEvents['whatsapp:connected'] = {
      agentId,
      phoneNumber,
      timestamp: new Date()
    };

    this.io.to(`agent:${agentId}`).emit('whatsapp:connected', event);
    this.createNotification({
      type: 'success',
      title: 'WhatsApp Conectado',
      message: `Agente ${agentId} conectado com sucesso!`,
      agentId,
      priority: 'medium'
    });
  }

  public emitWhatsAppDisconnected(agentId: string, reason: string) {
    const event: WebSocketEvents['whatsapp:disconnected'] = {
      agentId,
      reason,
      timestamp: new Date()
    };

    this.io.to(`agent:${agentId}`).emit('whatsapp:disconnected', event);
    this.createNotification({
      type: 'error',
      title: 'WhatsApp Desconectado',
      message: `Agente ${agentId} desconectado: ${reason}`,
      agentId,
      priority: 'high'
    });
  }

  public emitQRGenerated(agentId: string, qrCode: string) {
    const event: WebSocketEvents['whatsapp:qr_generated'] = {
      agentId,
      qrCode,
      timestamp: new Date()
    };

    this.io.to(`agent:${agentId}`).emit('whatsapp:qr_generated', event);
  }

  public emitWhatsAppError(agentId: string, error: string) {
    const event: WebSocketEvents['whatsapp:error'] = {
      agentId,
      error,
      timestamp: new Date()
    };

    this.io.to(`agent:${agentId}`).emit('whatsapp:error', event);
    this.createNotification({
      type: 'error',
      title: 'Erro WhatsApp',
      message: `Erro no agente ${agentId}: ${error}`,
      agentId,
      priority: 'urgent'
    });
  }

  public emitMessageReceived(agentId: string, from: string, message: string, messageId: string) {
    const event: WebSocketEvents['message:received'] = {
      agentId,
      from,
      message,
      messageId,
      timestamp: new Date()
    };

    this.io.to(`agent:${agentId}`).emit('message:received', event);
    this.createNotification({
      type: 'message',
      title: 'Nova Mensagem',
      message: `Mensagem de ${from}: ${message.substring(0, 50)}...`,
      agentId,
      priority: 'high'
    });
  }

  public emitMessageSent(agentId: string, to: string, message: string, messageId: string) {
    const event: WebSocketEvents['message:sent'] = {
      agentId,
      to,
      message,
      messageId,
      timestamp: new Date()
    };

    this.io.to(`agent:${agentId}`).emit('message:sent', event);
  }

  public emitStatusUpdate(agentId: string, status: 'connected' | 'disconnected' | 'connecting' | 'qr_pending' | 'error') {
    const event: WebSocketEvents['status:update'] = {
      agentId,
      status,
      timestamp: new Date()
    };

    this.io.to(`agent:${agentId}`).emit('status:update', event);
  }

  public emitDashboardMetrics(totalMessages: number, connectedAgents: number, activeConversations: number) {
    const event: WebSocketEvents['dashboard:metrics_update'] = {
      totalMessages,
      connectedAgents,
      activeConversations,
      timestamp: new Date()
    };

    this.io.emit('dashboard:metrics_update', event);
  }

  private createNotification(data: {
    type: 'message' | 'connection' | 'error' | 'success';
    title: string;
    message: string;
    agentId?: string;
    priority: 'low' | 'medium' | 'high' | 'urgent';
  }) {
    const notification: NotificationData = {
      id: `notif_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      ...data,
      timestamp: new Date(),
      read: false
    };

    this.notifications.set(notification.id, notification);

    // Emitir notificação para todos os usuários inscritos
    this.io.emit('notification:new', notification);

    // Limpar notificações antigas (manter apenas as últimas 100)
    if (this.notifications.size > 100) {
      const sortedNotifications = Array.from(this.notifications.values())
        .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
      
      const toKeep = sortedNotifications.slice(0, 100);
      this.notifications.clear();
      toKeep.forEach(notif => this.notifications.set(notif.id, notif));
    }
  }

  public getNotifications(userId?: string): NotificationData[] {
    const allNotifications = Array.from(this.notifications.values())
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
    
    return userId ? allNotifications : allNotifications;
  }

  public getIO() {
    return this.io;
  }
}

// Instância singleton
let webSocketManager: WebSocketManager | null = null;

export function getWebSocketManager(): WebSocketManager {
  if (!webSocketManager) {
    webSocketManager = new WebSocketManager();
  }
  return webSocketManager;
}

export default WebSocketManager;
