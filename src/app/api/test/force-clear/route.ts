import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'

export async function POST(request: NextRequest) {
  try {
    const supabase = createServiceClient()
    
    console.log('🧹 Forçando limpeza completa...')
    
    // 1. Remover mensagens
    const { error: messagesError } = await supabase
      .from('messages')
      .delete()
      .gte('created_at', '1900-01-01')
    
    console.log('Messages error:', messagesError)
    
    // 2. Remover conversas
    const { error: conversationsError } = await supabase
      .from('conversations')
      .delete()
      .gte('created_at', '1900-01-01')
    
    console.log('Conversations error:', conversationsError)
    
    // 3. Remover contatos
    const { error: contactsError } = await supabase
      .from('contacts')
      .delete()
      .gte('created_at', '1900-01-01')
    
    console.log('Contacts error:', contactsError)
    
    // 4. Verificar resultado
    const { data: contacts, error: contactsCheckError } = await supabase
      .from('contacts')
      .select('id, name, phone')
      .limit(10)
    
    console.log('Remaining contacts:', contacts)
    
    return NextResponse.json({
      success: true,
      message: 'Limpeza forçada concluída',
      remaining_contacts: contacts?.length || 0
    })
    
  } catch (error) {
    console.error('❌ Erro na limpeza forçada:', error)
    return NextResponse.json(
      { error: 'Erro na limpeza forçada' },
      { status: 500 }
    )
  }
}

















