import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'

export async function GET(request: NextRequest) {
  try {
    const supabase = createServiceClient()
    
    console.log('🔍 Verificando valores de enum message_channel...')
    
    const contactId = '7f454737-9568-43b9-864a-a3e0b9d945c0'
    
    // Testar diferentes valores de channel
    const channelValues = ['WHATSAPP_WEB', 'WHATSAPP', 'EMAIL', 'SMS', 'PHONE', 'CHAT', 'whatsapp_web', 'whatsapp']
    
    const results = []
    
    for (const channel of channelValues) {
      try {
        const { data, error } = await supabase
          .from('messages')
          .insert({
            organization_id: '00000000-0000-0000-0000-000000000001',
            contact_id: contactId,
            content: `Teste ${channel}`,
            direction: 'INBOUND',
            channel: channel,
            thread_id: '+5511999888777',
            status: 'DELIVERED',
            created_at: new Date().toISOString(),
            created_by: '00000000-0000-0000-0000-000000000004'
          })
          .select()
          .single()
        
        results.push({
          channel,
          success: !error,
          error: error?.message || null
        })
        
        // Se funcionou, deletar para não poluir
        if (!error && data) {
          await supabase
            .from('messages')
            .delete()
            .eq('id', data.id)
        }
      } catch (err) {
        results.push({
          channel,
          success: false,
          error: err instanceof Error ? err.message : 'Unknown error'
        })
      }
    }
    
    return NextResponse.json({
      success: true,
      message: 'Valores de enum testados',
      results
    })
    
  } catch (error) {
    console.error('❌ Erro ao verificar enum:', error)
    return NextResponse.json(
      { error: 'Erro ao verificar enum', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}

















