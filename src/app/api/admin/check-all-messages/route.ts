import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'

export async function GET() {
  try {
    const supabase = createServiceClient()

    // Verificar TODAS as mensagens recentes (qualquer direction)
    const { data: allMessages, error: msgErr } = await supabase
      .from('messages')
      .select('id, direction, channel, contact_id, created_at, organization_id, agent_id, content')
      .order('created_at', { ascending: false })
      .limit(10)

    // Verificar apenas INBOUND
    const { data: inboundMessages } = await supabase
      .from('messages')
      .select('id, direction, channel, contact_id, created_at')
      .eq('direction', 'INBOUND')
      .order('created_at', { ascending: false })
      .limit(10)

    // Verificar contatos recentes
    const { data: recentContacts } = await supabase
      .from('contacts')
      .select('id, phone, name, organization_id, created_at')
      .order('created_at', { ascending: false })
      .limit(10)

    return NextResponse.json({
      success: true,
      summary: {
        totalMessages: allMessages?.length || 0,
        inboundMessages: inboundMessages?.length || 0,
        recentContacts: recentContacts?.length || 0
      },
      allMessages: allMessages || [],
      inboundMessages: inboundMessages || [],
      recentContacts: recentContacts || [],
      conclusion: allMessages?.length === 0
        ? '⚠️ NENHUMA mensagem foi inserida no banco! O WS-Bot pode não estar chamando a API /api/messages/ingest ou há um erro silencioso.'
        : inboundMessages?.length === 0
        ? '⚠️ Há mensagens no banco, mas NENHUMA é INBOUND. Verifique se o WS-Bot está enviando direction="in" corretamente.'
        : '✅ Há mensagens INBOUND no banco. Verifique se o trigger está executando.'
    })
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        error: error?.message || String(error)
      },
      { status: 500 }
    )
  }
}




