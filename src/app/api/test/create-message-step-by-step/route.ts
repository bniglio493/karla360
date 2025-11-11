import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'

export async function POST() {
  try {
    const supabase = createServiceClient()
    
    console.log('🔍 Criando mensagem passo a passo...')
    
    const contactId = 'c74f5d68-1812-44c1-8f72-e78583f2d968'
    
    // Passo 1: Inserir mensagem com channel como NULL primeiro
    console.log('Passo 1: Inserindo mensagem com channel NULL...')
    const { data: messageData, error: messageError } = await supabase
      .from('messages')
      .insert({
        organization_id: '00000000-0000-0000-0000-000000000001',
        contact_id: contactId,
        content: 'Teste passo a passo',
        direction: 'INBOUND',
        thread_id: '+5511999888777',
        status: 'DELIVERED',
        created_at: new Date().toISOString(),
        created_by: '00000000-0000-0000-0000-000000000004',
        channel: null // Tentar NULL primeiro
      })
      .select()
      .single()
    
    console.log('Passo 1 resultado:', { data: messageData, error: messageError })
    
    if (messageError) {
      return NextResponse.json({
        error: 'Erro no Passo 1',
        details: messageError.message
      }, { status: 500 })
    }
    
    // Passo 2: Atualizar o channel depois
    console.log('Passo 2: Atualizando channel...')
    const { data: updateData, error: updateError } = await supabase
      .from('messages')
      .update({ channel: 'WHATSAPP' })
      .eq('id', messageData.id)
      .select()
      .single()
    
    console.log('Passo 2 resultado:', { data: updateData, error: updateError })
    
    if (updateError) {
      // Limpar mensagem se falhou
      await supabase.from('messages').delete().eq('id', messageData.id)
      return NextResponse.json({
        error: 'Erro no Passo 2',
        details: updateError.message
      }, { status: 500 })
    }
    
    // Limpar mensagem de teste
    await supabase.from('messages').delete().eq('id', messageData.id)
    
    return NextResponse.json({
      success: true,
      message: 'Mensagem criada com sucesso passo a passo!',
      data: updateData
    })
    
  } catch (error) {
    console.error('❌ Erro na criação passo a passo:', error)
    return NextResponse.json(
      { error: 'Erro na criação', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}

















