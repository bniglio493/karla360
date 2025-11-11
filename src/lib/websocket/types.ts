// ============================================
// TIPOS WEBSOCKET - SISTEMA DE NOTIFICAÇÕES
// Sistema: Fokus360
// ============================================

export interface WebSocketEvents {
  // Eventos de conexão WhatsApp
  'whatsapp:connected': {
    agentId: string;
    phoneNumber: string;
    timestamp: Date;
  };
  
  'whatsapp:disconnected': {
    agentId: string;
    reason: string;
    timestamp: Date;
  };
  
  'whatsapp:qr_generated': {
    agentId: string;
    qrCode: string;
    timestamp: Date;
  };
  
  'whatsapp:error': {
    agentId: string;
    error: string;
    timestamp: Date;
  };

  // Eventos de mensagens
  'message:received': {
    agentId: string;
    from: string;
    message: string;
    messageId: string;
    timestamp: Date;
  };
  
  'message:sent': {
    agentId: string;
    to: string;
    message: string;
    messageId: string;
    timestamp: Date;
  };

  // Eventos de status
  'status:update': {
    agentId: string;
    status: 'connected' | 'disconnected' | 'connecting' | 'qr_pending' | 'error';
    timestamp: Date;
  };

  // Eventos de notificação
  'notification:new': {
    id: string;
    type: 'message' | 'connection' | 'error' | 'success';
    title: string;
    message: string;
    agentId?: string;
    timestamp: Date;
  };

  // Eventos de dashboard
  'dashboard:metrics_update': {
    totalMessages: number;
    connectedAgents: number;
    activeConversations: number;
    timestamp: Date;
  };
}

export interface WebSocketClientEvents {
  // Eventos que o cliente pode emitir
  'join:agent': { agentId: string };
  'leave:agent': { agentId: string };
  'join:organization': { organizationId: string };
  'leave:organization': { organizationId: string };
  'subscribe:notifications': { userId: string };
  'unsubscribe:notifications': { userId: string };
}

export interface NotificationData {
  id: string;
  type: 'message' | 'connection' | 'error' | 'success';
  title: string;
  message: string;
  agentId?: string;
  organizationId?: string;
  userId?: string;
  timestamp: Date;
  read: boolean;
  priority: 'low' | 'medium' | 'high' | 'urgent';
}

export interface WebSocketUser {
  id: string;
  organizationId: string;
  agentIds: string[];
  connectedAt: Date;
}

export interface WebSocketRoom {
  type: 'agent' | 'organization' | 'user';
  id: string;
  users: Set<string>;
}

export interface WebSocketConfig {
  port: number;
  cors: {
    origin: string | string[];
    credentials: boolean;
  };
  namespace: string;
}
