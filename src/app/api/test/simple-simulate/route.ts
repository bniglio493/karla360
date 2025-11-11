import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'

export async function POST(request: NextRequest) {
  try {
    const supabase = createServiceClient()
    
    console.log('🧪 Simulação simples...')
    
    // 1. Criar contato simples
    const { data: contact, error: contactError } = await supabase
      .from('contacts')
      .insert({
        name: 'Teste WhatsApp',
        phone: '+5511999888777',
        source: 'whatsapp_web',
        organization_id: '00000000-0000-0000-0000-000000000001',
        created_by: '00000000-0000-0000-0000-000000000004',
        updated_by: '00000000-0000-0000-0000-000000000004'
      })
      .select()
      .single()
    
    console.log('Contact result:', { data: contact, error: contactError })
    
    if (contactError) {
      return NextResponse.json({ 
        error: 'Erro ao criar contato', 
        details: contactError.message,
        code: contactError.code 
      }, { status: 500 })
    }
    
    return NextResponse.json({
      success: true,
      message: 'Contato criado com sucesso!',
      contact: contact
    })
    
  } catch (error) {
    console.error('❌ Erro na simulação simples:', error)
    return NextResponse.json(
      { error: 'Erro na simulação simples', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}

















