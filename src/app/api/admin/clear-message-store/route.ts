import { NextRequest, NextResponse } from 'next/server';
import { clearMessageStore } from '@/lib/messageStore';

/**
 * API para limpar o messageStore em memória
 * Remove todas as mensagens do cache do frontend
 */
export async function POST(request: NextRequest) {
  try {
    console.log('🧹 Limpando messageStore em memória...');
    
    // Limpar o messageStore
    clearMessageStore();
    
    console.log('✅ MessageStore limpo com sucesso!');
    
    return NextResponse.json({
      ok: true,
      message: 'MessageStore em memória limpo com sucesso'
    });

  } catch (error) {
    console.error('❌ Erro ao limpar messageStore:', error);
    return NextResponse.json({
      ok: false,
      error: error instanceof Error ? error.message : 'Erro desconhecido'
    }, { status: 500 });
  }
}

