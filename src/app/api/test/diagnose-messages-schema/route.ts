import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'

export async function GET() {
  try {
    const supabase = createServiceClient()
    
    console.log('🔍 Diagnosticando schema da tabela messages...')
    
    // Verificar se conseguimos fazer um SELECT simples
    const { data: selectData, error: selectError } = await supabase
      .from('messages')
      .select('*')
      .limit(1)
    
    console.log('SELECT simples:', { data: selectData, error: selectError })
    
    // Tentar descobrir o tipo exato do campo channel
    const { data: columnInfo, error: columnError } = await supabase
      .rpc('get_column_info', { table_name: 'messages', column_name: 'channel' })
    
    console.log('Info da coluna channel:', { data: columnInfo, error: columnError })
    
    // Tentar inserir com diferentes abordagens para entender o problema
    const contactId = 'c74f5d68-1812-44c1-8f72-e78583f2d968'
    
    // Teste 1: Tentar com cast explícito
    const { data: test1, error: error1 } = await supabase
      .from('messages')
      .insert({
        organization_id: '00000000-0000-0000-0000-000000000001',
        contact_id: contactId,
        content: 'Teste cast explícito',
        direction: 'INBOUND',
        channel: 'WHATSAPP' as any, // Tentar sem cast
        thread_id: '+5511999888777',
        status: 'DELIVERED',
        created_at: new Date().toISOString(),
        created_by: '00000000-0000-0000-0000-000000000004'
      })
      .select()
      .single()
    
    console.log('Teste cast explícito:', { data: test1, error: error1 })
    
    // Teste 2: Tentar com valor numérico (se for enum numérico)
    const { data: test2, error: error2 } = await supabase
      .from('messages')
      .insert({
        organization_id: '00000000-0000-0000-0000-000000000001',
        contact_id: contactId,
        content: 'Teste valor numérico',
        direction: 'INBOUND',
        channel: 1 as any, // Tentar valor numérico
        thread_id: '+5511999888777',
        status: 'DELIVERED',
        created_at: new Date().toISOString(),
        created_by: '00000000-0000-0000-0000-000000000004'
      })
      .select()
      .single()
    
    console.log('Teste valor numérico:', { data: test2, error: error2 })
    
    return NextResponse.json({
      success: true,
      message: 'Diagnóstico concluído',
      results: {
        selectTest: { success: !selectError, error: selectError?.message },
        columnInfo: { data: columnInfo, error: columnError?.message },
        castTest: { success: !!test1, error: error1?.message },
        numericTest: { success: !!test2, error: error2?.message }
      }
    })
    
  } catch (error) {
    console.error('❌ Erro no diagnóstico:', error)
    return NextResponse.json(
      { error: 'Erro no diagnóstico', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}
