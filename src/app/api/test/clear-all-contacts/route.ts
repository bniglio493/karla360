import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'

export async function POST(request: NextRequest) {
  try {
    const supabase = createServiceClient()
    
    console.log('🧹 Removendo todos os contatos...')
    
    // Remover todas as mensagens primeiro
    const { error: messagesError } = await supabase
      .from('messages')
      .delete()
      .neq('id', '00000000-0000-0000-0000-000000000000') // Delete all
    
    if (messagesError) {
      console.error('Erro ao limpar mensagens:', messagesError)
    } else {
      console.log('✅ Mensagens removidas')
    }
    
    // Remover todas as conversas
    const { error: conversationsError } = await supabase
      .from('conversations')
      .delete()
      .neq('id', '00000000-0000-0000-0000-000000000000') // Delete all
    
    if (conversationsError) {
      console.error('Erro ao limpar conversas:', conversationsError)
    } else {
      console.log('✅ Conversas removidas')
    }
    
    // Remover todos os contatos
    const { error: contactsError } = await supabase
      .from('contacts')
      .delete()
      .neq('id', '00000000-0000-0000-0000-000000000000') // Delete all
    
    if (contactsError) {
      console.error('Erro ao limpar contatos:', contactsError)
    } else {
      console.log('✅ Contatos removidos')
    }
    
    console.log('🎉 Todos os dados limpos!')
    
    return NextResponse.json({
      success: true,
      message: 'Todos os dados foram limpos com sucesso!'
    })
    
  } catch (error) {
    console.error('❌ Erro ao limpar dados:', error)
    return NextResponse.json(
      { error: 'Erro ao limpar dados' },
      { status: 500 }
    )
  }
}

















