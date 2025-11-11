// ============================================
// API ROUTE PARA SOCKET.IO
// Sistema: Karla360
// ============================================

import { NextRequest, NextResponse } from 'next/server';
import { getWebSocketManager } from '@/lib/websocket/server';

export async function GET(req: NextRequest) {
  try {
    const webSocketManager = getWebSocketManager();
    const io = webSocketManager.getIO();

    // Retornar informações sobre o servidor WebSocket
    return NextResponse.json({
      status: 'WebSocket server running',
      namespace: '/whatsapp',
      connectedClients: io.engine.clientsCount,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    return NextResponse.json(
      { error: 'WebSocket server error' },
      { status: 500 }
    );
  }
}

export async function OPTIONS(req: NextRequest) {
  return new NextResponse(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  });
}
