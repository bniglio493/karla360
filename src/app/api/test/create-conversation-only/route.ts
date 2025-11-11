import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'

export async function POST(request: NextRequest) {
  try {
    const supabase = createServiceClient()
    
    console.log('💬 Criando apenas conversa...')
    
    const contactId = 'bdde7fbc-6680-45a6-97f9-06c8d1de90c1'
    
    // Criar conversa apenas
    const { data: conversation, error: conversationError } = await supabase
      .from('conversations')
      .insert({
        contact_id: contactId,
        agent_id: '86daa29f-e088-4ceb-b328-82063e5a2eb8',
        organization_id: '00000000-0000-0000-0000-000000000001',
        status: 'active',
        created_by: '00000000-0000-0000-0000-000000000004'
      })
      .select()
      .single()
    
    console.log('Conversation result:', { data: conversation, error: conversationError })
    
    if (conversationError) {
      return NextResponse.json({ 
        error: 'Erro ao criar conversa', 
        details: conversationError.message 
      }, { status: 500 })
    }
    
    return NextResponse.json({
      success: true,
      message: 'Conversa criada com sucesso!',
      data: {
        contact: contactId,
        conversation: conversation.id
      }
    })
    
  } catch (error) {
    console.error('❌ Erro ao criar conversa:', error)
    return NextResponse.json(
      { error: 'Erro ao criar conversa', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}

















