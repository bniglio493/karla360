import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'

export async function GET() {
  try {
    const supabase = createServiceClient()
    
    console.log('🔍 Testando valores de enum para channel...')
    
    const contactId = 'c74f5d68-1812-44c1-8f72-e78583f2d968'
    
    const channelValues = [
      'WHATSAPP',
      'WHATSAPP_WEB', 
      'SMS',
      'EMAIL',
      'TELEGRAM',
      'whatsapp',
      'whatsapp_web',
      'sms',
      'email',
      'telegram'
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
            direction: 'INBOUND',
            channel: channel as any,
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
      message: 'Teste de enum concluído',
      results
    })
    
  } catch (error) {
    console.error('❌ Erro no teste:', error)
    return NextResponse.json(
      { error: 'Erro no teste', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}

















