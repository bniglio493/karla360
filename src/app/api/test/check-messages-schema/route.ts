import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'

export async function GET() {
  try {
    const supabase = createServiceClient()
    
    console.log('🔍 Verificando schema da tabela messages...')
    
    // Tentar inserir com diferentes valores de channel para descobrir o correto
    const contactId = 'c74f5d68-1812-44c1-8f72-e78583f2d968'
    
    // Teste com valores em minúsculas (mais comum em enums)
    const channelValues = [
      'whatsapp',
      'sms', 
      'email',
      'telegram',
      'facebook',
      'instagram'
    ]
    
    const results = []
    
    for (const channel of channelValues) {
      try {
        const { data, error } = await supabase
          .from('messages')
          .insert({
            organization_id: '00000000-0000-0000-0000-000000000001',
            contact_id: contactId,
            content: `Teste com channel: ${channel}`,
            direction: 'inbound', // Também testando em minúsculas
            channel: channel as any,
            thread_id: '+5511999888777',
            status: 'delivered' // Também testando em minúsculas
          })
          .select()
          .single()
        
        results.push({
          channel,
          success: !error,
          error: error ? error.message : null,
          data: data ? data.id : null
        })
        
        // Limpar se sucesso
        if (data) {
          await supabase.from('messages').delete().eq('id', data.id)
        }
        
      } catch (err) {
        results.push({
          channel,
          success: false,
          error: err instanceof Error ? err.message : 'Unknown error',
          data: null
        })
      }
    }
    
    return NextResponse.json({
      success: true,
      message: 'Verificação de schema concluída',
      results
    })
    
  } catch (error) {
    console.error('❌ Erro na verificação:', error)
    return NextResponse.json(
      { error: 'Erro na verificação', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}

















