import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'

export async function POST(request: NextRequest) {
  try {
    const supabase = createServiceClient()
    
    console.log('🔧 Desabilitando triggers da tabela messages...')
    
    // Desabilitar todos os triggers da tabela messages
    const { data, error } = await supabase
      .rpc('exec_sql', {
        sql: `
          DROP TRIGGER IF EXISTS trigger_create_conversation_from_message ON messages;
          DROP TRIGGER IF EXISTS trigger_update_conversation_on_agent_response ON messages;
          DROP TRIGGER IF EXISTS set_messages_updated_by_trigger ON messages;
        `
      })
    
    console.log('Triggers disabled:', { data, error })
    
    return NextResponse.json({
      success: true,
      message: 'Triggers desabilitados',
      data,
      error
    })
    
  } catch (error) {
    console.error('❌ Erro ao desabilitar triggers:', error)
    return NextResponse.json(
      { error: 'Erro ao desabilitar triggers', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}

















