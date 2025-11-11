import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'

export async function POST(request: NextRequest) {
  try {
    const supabase = createServiceClient()
    
    console.log('🔍 Debugando estrutura da tabela messages...')
    
    const contactId = 'bdde7fbc-6680-45a6-97f9-06c8d1de90c1'
    
    // Teste 1: Campos mínimos obrigatórios
    console.log('Teste 1: Campos mínimos...')
    const { data: test1, error: error1 } = await supabase
      .from('messages')
      .insert({
        contact_id: contactId,
        content: 'Teste mínimo',
        direction: 'INBOUND',
        channel: 'WHATSAPP_WEB'
      })
      .select()
      .single()
    
    console.log('Teste 1 resultado:', { data: test1, error: error1 })
    
    if (test1) {
      // Limpar teste
      await supabase.from('messages').delete().eq('id', test1.id)
    }
    
    // Teste 2: Adicionar organization_id
    console.log('Teste 2: Com organization_id...')
    const { data: test2, error: error2 } = await supabase
      .from('messages')
      .insert({
        organization_id: '00000000-0000-0000-0000-000000000001',
        contact_id: contactId,
        content: 'Teste com org',
        direction: 'INBOUND',
        channel: 'WHATSAPP_WEB'
      })
      .select()
      .single()
    
    console.log('Teste 2 resultado:', { data: test2, error: error2 })
    
    if (test2) {
      await supabase.from('messages').delete().eq('id', test2.id)
    }
    
    // Teste 3: Adicionar thread_id
    console.log('Teste 3: Com thread_id...')
    const { data: test3, error: error3 } = await supabase
      .from('messages')
      .insert({
        organization_id: '00000000-0000-0000-0000-000000000001',
        contact_id: contactId,
        content: 'Teste com thread',
        direction: 'INBOUND',
        channel: 'WHATSAPP_WEB',
        thread_id: '+5511999888777'
      })
      .select()
      .single()
    
    console.log('Teste 3 resultado:', { data: test3, error: error3 })
    
    if (test3) {
      await supabase.from('messages').delete().eq('id', test3.id)
    }
    
    // Teste 4: Adicionar status
    console.log('Teste 4: Com status...')
    const { data: test4, error: error4 } = await supabase
      .from('messages')
      .insert({
        organization_id: '00000000-0000-0000-0000-000000000001',
        contact_id: contactId,
        content: 'Teste com status',
        direction: 'INBOUND',
        channel: 'WHATSAPP_WEB',
        thread_id: '+5511999888777',
        status: 'DELIVERED'
      })
      .select()
      .single()
    
    console.log('Teste 4 resultado:', { data: test4, error: error4 })
    
    if (test4) {
      await supabase.from('messages').delete().eq('id', test4.id)
    }
    
    // Teste 5: Adicionar created_at
    console.log('Teste 5: Com created_at...')
    const { data: test5, error: error5 } = await supabase
      .from('messages')
      .insert({
        organization_id: '00000000-0000-0000-0000-000000000001',
        contact_id: contactId,
        content: 'Teste com created_at',
        direction: 'INBOUND',
        channel: 'WHATSAPP_WEB',
        thread_id: '+5511999888777',
        status: 'DELIVERED',
        created_at: new Date().toISOString()
      })
      .select()
      .single()
    
    console.log('Teste 5 resultado:', { data: test5, error: error5 })
    
    if (test5) {
      await supabase.from('messages').delete().eq('id', test5.id)
    }
    
    return NextResponse.json({
      success: true,
      message: 'Debug concluído',
      results: {
        test1: { success: !!test1, error: error1?.message },
        test2: { success: !!test2, error: error2?.message },
        test3: { success: !!test3, error: error3?.message },
        test4: { success: !!test4, error: error4?.message },
        test5: { success: !!test5, error: error5?.message }
      }
    })
    
  } catch (error) {
    console.error('❌ Erro no debug:', error)
    return NextResponse.json(
      { error: 'Erro no debug', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}

















