import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'

export async function POST() {
  try {
    const supabase = createServiceClient()
    
    console.log('🔍 Criando mensagem apenas com campos essenciais...')
    
    const contactId = 'c74f5d68-1812-44c1-8f72-e78583f2d968'
    
    // Tentar inserir com apenas os campos que sabemos que funcionam
    const { data: messageData, error: messageError } = await supabase
      .from('messages')
      .insert({
        organization_id: '00000000-0000-0000-0000-000000000001',
        contact_id: contactId,
        content: 'Mensagem essencial - teste de funcionalidade',
        direction: 'INBOUND',
        thread_id: '+5511999888777',
        status: 'DELIVERED',
        created_at: new Date().toISOString(),
        created_by: '00000000-0000-0000-0000-000000000004'
        // Sem campo channel - vamos ver se funciona
      })
      .select()
      .single()
    
    console.log('Resultado essencial:', { data: messageData, error: messageError })
    
    if (messageError) {
      return NextResponse.json({
        error: 'Erro ao criar mensagem essencial',
        details: messageError.message,
        code: messageError.code,
        hint: messageError.hint
      }, { status: 500 })
    }
    
    // Se funcionou, vamos tentar adicionar o channel depois
    console.log('Mensagem criada! Tentando adicionar channel...')
    
    const { data: updateData, error: updateError } = await supabase
      .from('messages')
      .update({ 
        channel: 'WHATSAPP' as any,
        external_id: `test-${Date.now()}`,
        agent_id: '86daa29f-e088-4ceb-b328-82063e5a2eb8'
      })
      .eq('id', messageData.id)
      .select()
      .single()
    
    console.log('Resultado da atualização:', { data: updateData, error: updateError })
    
    // Limpar mensagem de teste
    await supabase.from('messages').delete().eq('id', messageData.id)
    
    return NextResponse.json({
      success: true,
      message: 'Mensagem essencial criada com sucesso!',
      data: messageData,
      updateResult: updateData,
      updateError: updateError?.message,
      note: 'Mensagem criada sem campo channel inicialmente'
    })
    
  } catch (error) {
    console.error('❌ Erro na criação:', error)
    return NextResponse.json(
      { error: 'Erro na criação', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}

















