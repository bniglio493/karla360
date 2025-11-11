import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'

export async function GET(request: NextRequest) {
  try {
    const supabase = createServiceClient()
    
    console.log('🔍 Verificando dados nas tabelas...')
    
    // Verificar contatos
    const { data: contacts, error: contactsError } = await supabase
      .from('contacts')
      .select('id, name, phone, source')
      .limit(5)
    
    console.log('Contacts:', { count: contacts?.length, error: contactsError })
    
    // Verificar mensagens
    const { data: messages, error: messagesError } = await supabase
      .from('messages')
      .select('id, content, channel, direction')
      .limit(5)
    
    console.log('Messages:', { count: messages?.length, error: messagesError })
    
    // Verificar conversas
    const { data: conversations, error: conversationsError } = await supabase
      .from('conversations')
      .select('id, contact_id, agent_id, channel')
      .limit(5)
    
    console.log('Conversations:', { count: conversations?.length, error: conversationsError })
    
    // Verificar agentes
    const { data: agents, error: agentsError } = await supabase
      .from('ai_agents')
      .select('id, name, role')
      .limit(5)
    
    console.log('Agents:', { count: agents?.length, error: agentsError })
    
    return NextResponse.json({
      success: true,
      data: {
        contacts: {
          count: contacts?.length || 0,
          data: contacts || [],
          error: contactsError?.message
        },
        messages: {
          count: messages?.length || 0,
          data: messages || [],
          error: messagesError?.message
        },
        conversations: {
          count: conversations?.length || 0,
          data: conversations || [],
          error: conversationsError?.message
        },
        agents: {
          count: agents?.length || 0,
          data: agents || [],
          error: agentsError?.message
        }
      }
    })
    
  } catch (error) {
    console.error('❌ Erro ao verificar dados:', error)
    return NextResponse.json(
      { error: 'Erro ao verificar dados' },
      { status: 500 }
    )
  }
}

















