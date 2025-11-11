import { NextRequest, NextResponse } from 'next/server';
import { makeWASocket, DisconnectReason, useMultiFileAuthState } from '@whiskeysockets/baileys';
import { Boom } from '@hapi/boom';
import '@/lib/baileys-polyfill';

// Armazenar instâncias ativas baseado no Baileys-2025-Rest-API
const activeConnections = new Map<string, any>();
const connectionStatus = new Map<string, any>();

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const agentId = searchParams.get('agentId');

    if (!agentId) {
      return NextResponse.json({ error: 'agentId é obrigatório' }, { status: 400 });
    }

    console.log(`🚀 Conectando Baileys REST API funcional para agente: ${agentId}`);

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

    // Criar nova conexão baseada no Baileys-2025-Rest-API
    const { state, saveCreds } = await useMultiFileAuthState(`whatsapp_sessions/session-${agentId}`);
    
    // Criar socket com configurações do Baileys-2025-Rest-API
    const socket = makeWASocket({
      auth: state,
      printQRInTerminal: false,
      browser: ['Fokus360', 'Chrome', '1.0.0'],
      // Configurações baseadas no Baileys-2025-Rest-API
      defaultQueryTimeoutMs: 60000,
      keepAliveIntervalMs: 30000,
      connectTimeoutMs: 60000,
      retryRequestDelayMs: 250,
      markOnlineOnConnect: false,
      generateHighQualityLinkPreview: false,
      // Configurações adicionais do Baileys-2025-Rest-API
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

    // Configurar event listeners baseados no Baileys-2025-Rest-API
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

    // Aguardar QR Code ser gerado baseado no Baileys-2025-Rest-API
    let attempts = 0;
    const maxAttempts = 120;
    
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
    console.error('Erro ao conectar Baileys REST API funcional:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

// Endpoint para obter QR Code (baseado no Baileys-2025-Rest-API)
export async function POST(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const agentId = searchParams.get('agentId');

    if (!agentId) {
      return NextResponse.json({ error: 'agentId é obrigatório' }, { status: 400 });
    }

    const status = connectionStatus.get(agentId);
    
    if (!status) {
      return NextResponse.json({ error: 'Sessão não encontrada' }, { status: 404 });
    }

    if (status.qrCode) {
      return NextResponse.json({
        success: true,
        message: 'QR Code obtido com sucesso',
        agentId,
        qrCode: status.qrCode,
        timestamp: new Date().toISOString()
      });
    }

    return NextResponse.json({
      success: false,
      message: 'QR Code não disponível',
      agentId,
      timestamp: new Date().toISOString()
    });
    
  } catch (error) {
    console.error('Erro ao obter QR Code:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

