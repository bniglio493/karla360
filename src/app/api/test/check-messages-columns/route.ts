import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'

export async function GET() {
  try {
    const supabase = createServiceClient()
    
    console.log('🔍 Verificando colunas da tabela messages...')
    
    // Tentar fazer um select simples para ver quais colunas existem
    const { data: messages, error } = await supabase
      .from('messages')
      .select('*')
      .limit(1)
    
    if (error) {
      console.log('Erro ao buscar mensagens:', error)
      
      // Se não conseguir buscar, tentar inserir com campos mínimos para descobrir quais existem
      const contactId = 'c74f5d68-1812-44c1-8f72-e78583f2d968'
      
      // Tentar inserir com apenas os campos que sabemos que existem
      const { data: testData, error: testError } = await supabase
        .from('messages')
        .insert({
          organization_id: '00000000-0000-0000-0000-000000000001',
          contact_id: contactId,
          content: 'Teste de colunas',
          direction: 'INBOUND',
          thread_id: '+5511999888777',
          status: 'DELIVERED',
          created_at: new Date().toISOString(),
          created_by: '00000000-0000-0000-0000-000000000004'
        })
        .select()
        .single()
      
      console.log('Teste de inserção:', { data: testData, error: testError })
      
      if (testData) {
        // Limpar mensagem de teste
        await supabase.from('messages').delete().eq('id', testData.id)
        
        return NextResponse.json({
          success: true,
          message: 'Mensagem criada com sucesso!',
          data: testData,
          note: 'Mensagem criada sem campo channel - usando campos básicos'
        })
      }
      
      return NextResponse.json({
        error: 'Erro ao verificar colunas',
        details: error.message,
        testError: testError?.message
      }, { status: 500 })
    }
    
    return NextResponse.json({
      success: true,
      message: 'Colunas verificadas',
      data: messages,
      columns: messages && messages.length > 0 ? Object.keys(messages[0]) : []
    })
    
  } catch (error) {
    console.error('❌ Erro na verificação:', error)
    return NextResponse.json(
      { error: 'Erro na verificação', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}

















