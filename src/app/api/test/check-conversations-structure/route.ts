import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'

export async function GET(request: NextRequest) {
  try {
    const supabase = createServiceClient()
    
    console.log('🔍 Verificando estrutura da tabela conversations...')
    
    // Tentar buscar uma conversa existente para ver a estrutura
    const { data: conversations, error: conversationsError } = await supabase
      .from('conversations')
      .select('*')
      .limit(1)
    
    console.log('Conversations query result:', { data: conversations, error: conversationsError })
    
    // Tentar inserir uma conversa mínima
    const { data: newConversation, error: insertError } = await supabase
      .from('conversations')
      .insert({
        contact_id: 'bdde7fbc-6680-45a6-97f9-06c8d1de90c1',
        agent_id: '86daa29f-e088-4ceb-b328-82063e5a2eb8',
        status: 'active'
      })
      .select()
      .single()
    
    console.log('Conversation insert result:', { data: newConversation, error: insertError })
    
    return NextResponse.json({
      success: true,
      message: 'Estrutura verificada',
      results: {
        query: { data: conversations, error: conversationsError },
        insert: { data: newConversation, error: insertError }
      }
    })
    
  } catch (error) {
    console.error('❌ Erro ao verificar estrutura:', error)
    return NextResponse.json(
      { error: 'Erro ao verificar estrutura', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}

















