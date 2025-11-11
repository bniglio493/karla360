import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'

export async function GET(request: NextRequest) {
  try {
    const supabase = createServiceClient()
    
    console.log('🧪 Testando integração WhatsApp Web com Inbox...')
    
    // 1. Verificar se há agentes WhatsApp Web ativos
    const { data: agents, error: agentsError } = await supabase
      .from('ai_agent_channels')
      .select(`
        agent_id,
        channel_type,
        is_active,
        config,
        ai_agents!inner(name, role, opening_message, is_active)
      `)
      .eq('is_active', true)
      .eq('ai_agents.is_active', true) // Verificar se o agente também está ativo
      .eq('channel_type', 'WHATSAPP_WEB')
    
    if (agentsError) {
      console.error('❌ Erro ao buscar agentes:', agentsError)
      return NextResponse.json({ error: 'Erro ao buscar agentes' }, { status: 500 })
    }
    
    console.log(`✅ Encontrados ${agents?.length || 0} agentes WhatsApp Web ativos`)
    
    // 2. Verificar conversas existentes (consulta simplificada)
    const { data: conversations, error: conversationsError } = await supabase
      .from('conversations')
      .select('*')
      .order('updated_at', { ascending: false })
      .limit(10)
    
    if (conversationsError) {
      console.error('❌ Erro ao buscar conversas:', conversationsError)
      return NextResponse.json({ error: 'Erro ao buscar conversas' }, { status: 500 })
    }
    
    console.log(`✅ Encontradas ${conversations?.length || 0} conversas WhatsApp Web`)
    
    // 3. Verificar mensagens recentes (consulta simplificada)
    const { data: messages, error: messagesError } = await supabase
      .from('messages')
      .select('*')
      .eq('channel', 'WHATSAPP_WEB')
      .order('created_at', { ascending: false })
      .limit(10)
    
    if (messagesError) {
      console.error('❌ Erro ao buscar mensagens:', messagesError)
      return NextResponse.json({ error: 'Erro ao buscar mensagens' }, { status: 500 })
    }
    
    console.log(`✅ Encontradas ${messages?.length || 0} mensagens WhatsApp Web`)
    
    // 4. Retornar resumo
    const summary = {
      agents: {
        count: agents?.length || 0,
        data: agents || []
      },
      conversations: {
        count: conversations?.length || 0,
        data: conversations || []
      },
      messages: {
        count: messages?.length || 0,
        data: messages || []
      }
    }
    
    console.log('\n🎉 Teste de integração concluído!')
    
    return NextResponse.json({
      success: true,
      message: 'Teste de integração concluído com sucesso!',
      summary
    })
    
  } catch (error) {
    console.error('❌ Erro no teste de integração:', error)
    return NextResponse.json(
      { error: 'Erro no teste de integração' },
      { status: 500 }
    )
  }
}
