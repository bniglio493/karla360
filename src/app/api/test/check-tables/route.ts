import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'

export async function GET(request: NextRequest) {
  try {
    const supabase = createServiceClient()
    
    console.log('🔍 Verificando tabelas do banco de dados...')
    
    // Verificar se a tabela conversations existe
    const { data: conversations, error: conversationsError } = await supabase
      .from('conversations')
      .select('*')
      .limit(1)
    
    console.log('Conversations table check:', { data: conversations, error: conversationsError })
    
    // Verificar se a tabela messages existe
    const { data: messages, error: messagesError } = await supabase
      .from('messages')
      .select('*')
      .limit(1)
    
    console.log('Messages table check:', { data: messages, error: messagesError })
    
    // Verificar se a tabela contacts existe
    const { data: contacts, error: contactsError } = await supabase
      .from('contacts')
      .select('*')
      .limit(1)
    
    console.log('Contacts table check:', { data: contacts, error: contactsError })
    
    return NextResponse.json({
      success: true,
      tables: {
        conversations: {
          exists: !conversationsError,
          error: conversationsError?.message
        },
        messages: {
          exists: !messagesError,
          error: messagesError?.message
        },
        contacts: {
          exists: !contactsError,
          error: contactsError?.message
        }
      }
    })
    
  } catch (error) {
    console.error('❌ Erro ao verificar tabelas:', error)
    return NextResponse.json(
      { error: 'Erro ao verificar tabelas' },
      { status: 500 }
    )
  }
}

















