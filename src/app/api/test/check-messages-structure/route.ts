import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'

export async function GET(request: NextRequest) {
  try {
    const supabase = createServiceClient()
    
    console.log('🔍 Verificando estrutura da tabela messages...')
    
    // Tentar inserir uma mensagem simples
    const { data: messageData, error: messageError } = await supabase
      .from('messages')
      .insert({
        organization_id: '00000000-0000-0000-0000-000000000001',
        contact_id: 'bdde7fbc-6680-45a6-97f9-06c8d1de90c1',
        channel: 'WHATSAPP_WEB',
        direction: 'INBOUND',
        content: 'Teste',
        thread_id: '+5511999888777',
        created_at: new Date().toISOString(),
        created_by: null,
        status: 'DELIVERED'
      })
      .select()
      .single()
    
    console.log('Message insert result:', { data: messageData, error: messageError })
    
    return NextResponse.json({
      success: true,
      message: 'Estrutura verificada',
      result: { data: messageData, error: messageError }
    })
    
  } catch (error) {
    console.error('❌ Erro ao verificar estrutura:', error)
    return NextResponse.json(
      { error: 'Erro ao verificar estrutura', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}

















