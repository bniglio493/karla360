import { NextRequest, NextResponse } from 'next/server';
import { makeWASocket, DisconnectReason, useMultiFileAuthState } from '@whiskeysockets/baileys';
import { Boom } from '@hapi/boom';
import '@/lib/baileys-polyfill-simple'; // Usar polyfill simples e funcional

// Armazenar instâncias ativas
const activeConnections = new Map<string, any>();
const connectionStatus = new Map<string, any>();

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const agentId = searchParams.get('agentId');

    if (!agentId) {
      return NextResponse.json({ error: 'agentId é obrigatório' }, { status: 400 });
    }

    console.log(`🚀 Conectando Baileys FIXED para agente: ${agentId}`);

    // Verificar se já existe conexão ativa
    if (activeConnections.has(agentId)) {
      const status = connectionStatus.get(agentId);
      
      if (status?.qrCode) {
        return NextResponse.json({
          success: true,
          message: 'QR Code real gerado',
          agentId,
          status: 'qr_pending',
          qrCode: status.qrCode,
          timestamp: new Date().toISOString()
        });
      }
      
      if (status?.connected) {
        return NextResponse.json({
          success: true,
          message: 'WhatsApp conectado com sucesso',
          agentId,
          status: 'connected',
          phoneNumber: status.phoneNumber,
          timestamp: new Date().toISOString()
        });
      }
    }

    // Criar nova conexão com polyfills corrigidos
    const { state, saveCreds } = await useMultiFileAuthState(`whatsapp_sessions/session-${agentId}`);
    
    // Criar socket com configurações otimizadas baseadas no guia
    const socket = makeWASocket({
      auth: state,
      printQRInTerminal: false,
      browser: ['Fokus360', 'Chrome', '1.0.0'],
      // Configurações otimizadas baseadas no WS_BOT_IMPLEMENTATION_GUIDE.md
      defaultQueryTimeoutMs: 60000,
      keepAliveIntervalMs: 30000,
      connectTimeoutMs: 60000,
      retryRequestDelayMs: 250,
      markOnlineOnConnect: false,
      generateHighQualityLinkPreview: false,
      // Configurações adicionais do guia
      shouldSyncHistoryMessage: () => false,
      shouldIgnoreJid: () => false,
      // Configurações de WebSocket otimizadas
      options: {
        defaultQueryTimeoutMs: 60000,
        keepAliveIntervalMs: 30000,
        connectTimeoutMs: 60000,
        retryRequestDelayMs: 250,
        markOnlineOnConnect: false,
        generateHighQualityLinkPreview: false
      }
    });

    // Armazenar conexão
    activeConnections.set(agentId, socket);
    
    // Inicializar status
    connectionStatus.set(agentId, {
      connected: false,
      qrCode: null,
      phoneNumber: null,
      lastUpdate: new Date()
    });

    // Configurar event listeners baseados no guia
    socket.ev.on('connection.update', async (update) => {
      const { connection, lastDisconnect, qr } = update;
      const currentStatus = connectionStatus.get(agentId) || {};
      
      if (qr) {
        console.log(`📱 QR Code real gerado para agente ${agentId}`);
        connectionStatus.set(agentId, {
          ...currentStatus,
          qrCode: qr,
          connected: false,
          lastUpdate: new Date()
        });
      }
      
      if (connection === 'close') {
        const shouldReconnect = (lastDisconnect?.error as Boom)?.output?.statusCode !== DisconnectReason.loggedOut;
        console.log(`🔄 Conexão fechada para agente ${agentId}, reconectando: ${shouldReconnect}`);
        
        connectionStatus.set(agentId, {
          ...currentStatus,
          connected: false,
          qrCode: null,
          lastUpdate: new Date()
        });
        
        if (!shouldReconnect) {
          activeConnections.delete(agentId);
          connectionStatus.delete(agentId);
        }
      } else if (connection === 'open') {
        console.log(`✅ Agente ${agentId} conectado com sucesso!`);
        connectionStatus.set(agentId, {
          ...currentStatus,
          connected: true,
          qrCode: null,
          lastUpdate: new Date()
        });
      }
    });

    socket.ev.on('creds.update', saveCreds);

    // Event para capturar número do telefone
    socket.ev.on('contacts.update', (contacts) => {
      if (contacts.length > 0) {
        const phoneNumber = contacts[0].id.split('@')[0];
        const currentStatus = connectionStatus.get(agentId) || {};
        connectionStatus.set(agentId, {
          ...currentStatus,
          phoneNumber,
          lastUpdate: new Date()
        });
      }
    });

    // Aguardar QR Code ser gerado com timeout otimizado
    let attempts = 0;
    const maxAttempts = 150; // Aumentar timeout baseado no guia
    
    while (attempts < maxAttempts) {
      const currentStatus = connectionStatus.get(agentId);
      
      if (currentStatus?.connected) {
        return NextResponse.json({
          success: true,
          message: 'WhatsApp conectado com sucesso',
          agentId,
          status: 'connected',
          phoneNumber: currentStatus.phoneNumber,
          timestamp: new Date().toISOString()
        });
      }
      
      if (currentStatus?.qrCode) {
        return NextResponse.json({
          success: true,
          message: 'QR Code real gerado',
          agentId,
          status: 'qr_pending',
          qrCode: currentStatus.qrCode,
          timestamp: new Date().toISOString()
        });
      }
      
      await new Promise(resolve => setTimeout(resolve, 1000));
      attempts++;
    }

    return NextResponse.json({
      success: false,
      message: 'Timeout aguardando conexão',
      agentId,
      status: 'timeout',
      timestamp: new Date().toISOString()
    });
    
  } catch (error) {
    console.error('Erro ao conectar Baileys FIXED:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
