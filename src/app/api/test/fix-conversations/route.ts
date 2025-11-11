import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'

export async function POST(request: NextRequest) {
  try {
    const supabase = createServiceClient()
    
    console.log('🔧 Corrigindo estrutura da tabela conversations...')
    
    // Verificar estrutura atual da tabela conversations
    const { data: conversations, error: conversationsError } = await supabase
      .from('conversations')
      .select('*')
      .limit(1)
    
    console.log('Conversations structure:', { data: conversations, error: conversationsError })
    
    // Tentar buscar sem a coluna channel
    const { data: conversationsSimple, error: conversationsSimpleError } = await supabase
      .from('conversations')
      .select('id, contact_id, agent_id, status, created_at, updated_at')
      .limit(5)
    
    console.log('Conversations simple:', { data: conversationsSimple, error: conversationsSimpleError })
    
    return NextResponse.json({
      success: true,
      message: 'Estrutura da tabela conversations verificada',
      conversations: {
        withChannel: { data: conversations, error: conversationsError?.message },
        withoutChannel: { data: conversationsSimple, error: conversationsSimpleError?.message }
      }
    })
    
  } catch (error) {
    console.error('❌ Erro ao verificar tabela conversations:', error)
    return NextResponse.json(
      { error: 'Erro ao verificar tabela conversations' },
      { status: 500 }
    )
  }
}

















