import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'

export async function GET() {
  try {
    const supabase = createServiceClient()
    
    console.log('🔍 Verificando mensagens existentes...')
    
    // Buscar mensagens existentes para ver os valores de channel usados
    const { data: messages, error } = await supabase
      .from('messages')
      .select('id, channel, direction, status')
      .limit(10)
    
    if (error) {
      console.error('Erro ao buscar mensagens:', error)
      return NextResponse.json({ error: 'Erro ao buscar mensagens', details: error.message }, { status: 500 })
    }
    
    console.log('Mensagens encontradas:', messages)
    
    // Tentar descobrir o enum testando valores comuns
    const testValues = [
      'WHATSAPP',
      'SMS', 
      'EMAIL',
      'TELEGRAM',
      'FACEBOOK',
      'INSTAGRAM',
      'whatsapp',
      'sms',
      'email',
      'telegram',
      'facebook',
      'instagram',
      'WhatsApp',
      'Sms',
      'Email',
      'Telegram',
      'Facebook',
      'Instagram'
    ]
    
    const results = []
    
    for (const channel of testValues) {
      try {
        // Apenas testar se o valor é válido sem inserir
        const { error: testError } = await supabase
          .from('messages')
          .select('id')
          .eq('channel', channel as any)
          .limit(1)
        
        results.push({
          channel,
          isValid: !testError || !testError.message.includes('invalid input value'),
          error: testError ? testError.message : null
        })
        
      } catch (err) {
        results.push({
          channel,
          isValid: false,
          error: err instanceof Error ? err.message : 'Unknown error'
        })
      }
    }
    
    return NextResponse.json({
      success: true,
      message: 'Verificação concluída',
      existingMessages: messages,
      channelTests: results
    })
    
  } catch (error) {
    console.error('❌ Erro na verificação:', error)
    return NextResponse.json(
      { error: 'Erro na verificação', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}

















