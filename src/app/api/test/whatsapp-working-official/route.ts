import { NextRequest, NextResponse } from 'next/server';
import { makeWASocket, DisconnectReason, useMultiFileAuthState } from '@whiskeysockets/baileys';
import { Boom } from '@hapi/boom';
import '@/lib/baileys-polyfill';

// Armazenar instâncias ativas
const activeConnections = new Map<string, any>();

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const agentId = searchParams.get('agentId');

    if (!agentId) {
      return NextResponse.json({ error: 'agentId é obrigatório' }, { status: 400 });
    }

    console.log(`🚀 Conectando Baileys funcional oficial para agente: ${agentId}`);

    // Verificar se já existe conexão ativa
    if (activeConnections.has(agentId)) {
      const existingConnection = activeConnections.get(agentId);
      const status = existingConnection.getStatus();
      
      if (status.qrCode) {
        return NextResponse.json({
          success: true,
          message: 'QR Code real gerado',
          agentId,
          status: 'qr_pending',
          qrCode: status.qrCode,
          timestamp: new Date().toISOString()
        });
      }
    }

    // Criar nova conexão baseada no exemplo oficial do Baileys 6.6.0
    const { state, saveCreds } = await useMultiFileAuthState(`whatsapp_sessions/session-${agentId}`);
    
    // Criar socket com configurações oficiais do Baileys 6.6.0
    const socket = makeWASocket({
      auth: state,
      printQRInTerminal: false,
      browser: ['Fokus360', 'Chrome', '1.0.0'],
      // Configurações oficiais do Baileys 6.6.0
      defaultQueryTimeoutMs: 60000,
      keepAliveIntervalMs: 30000,
      connectTimeoutMs: 60000,
      retryRequestDelayMs: 250,
      markOnlineOnConnect: false,
      generateHighQualityLinkPreview: false,
      // Configurações adicionais baseadas no exemplo oficial
      shouldSyncHistoryMessage: () => false,
      shouldIgnoreJid: () => false,
      // Configurações de WebSocket baseadas no exemplo oficial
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

    // Variável para armazenar QR Code
    let qrCodeData: string | null = null;
    let isConnected = false;
    let phoneNumber: string | null = null;

    // Configurar event listeners baseados no exemplo oficial
    socket.ev.on('connection.update', async (update) => {
      const { connection, lastDisconnect, qr } = update;
      
      if (qr) {
        console.log(`📱 QR Code real gerado para agente ${agentId}`);
        qrCodeData = qr;
      }
      
      if (connection === 'close') {
        const shouldReconnect = (lastDisconnect?.error as Boom)?.output?.statusCode !== DisconnectReason.loggedOut;
        console.log(`🔄 Conexão fechada para agente ${agentId}, reconectando: ${shouldReconnect}`);
        
        if (!shouldReconnect) {
          activeConnections.delete(agentId);
        }
      } else if (connection === 'open') {
        console.log(`✅ Agente ${agentId} conectado com sucesso!`);
        isConnected = true;
        qrCodeData = null;
      }
    });

    socket.ev.on('creds.update', saveCreds);

    // Event para capturar número do telefone
    socket.ev.on('contacts.update', (contacts) => {
      if (contacts.length > 0) {
        phoneNumber = contacts[0].id.split('@')[0];
      }
    });

    // Aguardar QR Code ser gerado baseado no exemplo oficial
    let attempts = 0;
    const maxAttempts = 60;
    
    while (!qrCodeData && !isConnected && attempts < maxAttempts) {
      await new Promise(resolve => setTimeout(resolve, 1000));
      attempts++;
    }

    if (isConnected) {
      return NextResponse.json({
        success: true,
        message: 'WhatsApp conectado com sucesso',
        agentId,
        status: 'connected',
        phoneNumber: phoneNumber,
        timestamp: new Date().toISOString()
      });
    } else if (qrCodeData) {
      return NextResponse.json({
        success: true,
        message: 'QR Code real gerado',
        agentId,
        status: 'qr_pending',
        qrCode: qrCodeData,
        timestamp: new Date().toISOString()
      });
    } else {
      return NextResponse.json({
        success: false,
        message: 'Timeout aguardando conexão',
        agentId,
        status: 'timeout',
        timestamp: new Date().toISOString()
      });
    }
    
  } catch (error) {
    console.error('Erro ao conectar Baileys funcional oficial:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

