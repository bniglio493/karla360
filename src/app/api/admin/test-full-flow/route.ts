import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'

/**
 * Teste completo do fluxo:
 * 1. Simula recebimento de mensagem via WS-Bot
 * 2. Verifica se mensagem foi inserida
 * 3. Verifica se lead foi criado
 */
export async function POST() {
  try {
    const supabase = createServiceClient()

    // 1. Criar contato de teste
    const testPhone = `+551199777${Date.now().toString().slice(-3)}`
    const { data: org } = await supabase
      .from('organizations')
      .select('id')
      .limit(1)
      .maybeSingle()

    let contactId: string
    const { data: existingContact } = await supabase
      .from('contacts')
      .select('id, phone')
      .eq('phone', testPhone)
      .maybeSingle()

    if (existingContact) {
      contactId = existingContact.id
      // Deletar lead e mensagem existentes para teste limpo
      await supabase.from('leads').delete().or(`phone_whatsapp.eq.${testPhone},contact_id.eq.${contactId}`)
      await supabase.from('messages').delete().eq('contact_id', contactId)
    } else {
      // Buscar user_id válido
      const { data: user } = await supabase
        .from('users')
        .select('id')
        .limit(1)
        .maybeSingle()

      const { data: newContact } = await supabase
        .from('contacts')
        .insert({
          phone: testPhone,
          name: `Teste Fluxo ${Date.now()}`,
          organization_id: org?.id || '00000000-0000-0000-0000-000000000001',
          created_by: user?.id || '00000000-0000-0000-0000-000000000004',
          updated_by: user?.id || '00000000-0000-0000-0000-000000000004'
        })
        .select('id')
        .single()

      if (!newContact) throw new Error('Erro ao criar contato')
      contactId = newContact.id
    }

    // 2. Buscar user_id válido para mensagem
    const { data: user } = await supabase
      .from('users')
      .select('id')
      .limit(1)
      .maybeSingle()

    // 3. Inserir mensagem INBOUND (simula WS-Bot)
    const externalId = `test-flow-${Date.now()}`
    console.log('📨 [TEST] Inserindo mensagem INBOUND...', { contactId, testPhone, externalId })

    const { data: insertedMessage, error: msgErr } = await supabase
      .from('messages')
      .insert({
        contact_id: contactId,
        external_id: externalId,
        content: `Mensagem de teste do fluxo completo - ${new Date().toISOString()}`,
        channel: 'WHATSAPP',
        direction: 'INBOUND',
        thread_id: testPhone,
        organization_id: org?.id || '00000000-0000-0000-0000-000000000001',
        created_by: user?.id || '00000000-0000-0000-0000-000000000004',
        updated_by: user?.id || '00000000-0000-0000-0000-000000000004'
      })
      .select('id, direction, channel, contact_id, created_at')
      .single()

    if (msgErr) {
      console.error('❌ [TEST] Erro ao inserir mensagem:', msgErr)
      return NextResponse.json({
        success: false,
        error: 'Erro ao inserir mensagem',
        details: msgErr
      }, { status: 500 })
    }

    console.log('✅ [TEST] Mensagem inserida:', insertedMessage)

    // 4. Aguardar 2 segundos para o trigger executar
    await new Promise(resolve => setTimeout(resolve, 2000))

    // 5. Verificar se lead foi criado
    const { data: lead, error: leadErr } = await supabase
      .from('leads')
      .select('id, phone_whatsapp, full_name, pipeline_stage, source, lead_source, created_at')
      .or(`phone_whatsapp.eq.${testPhone},contact_id.eq.${contactId}`)
      .maybeSingle()

    // 6. Verificar contato
    const { data: contact } = await supabase
      .from('contacts')
      .select('id, phone, name, organization_id')
      .eq('id', contactId)
      .single()

    return NextResponse.json({
      success: true,
      test: {
        contact: contact || null,
        message: insertedMessage,
        lead: lead || null,
        leadCreated: !!lead,
        leadCreatedAfterMessage: lead ? new Date(lead.created_at) >= new Date(insertedMessage.created_at) : false
      },
      conclusion: lead
        ? '✅ Lead criado automaticamente pelo trigger!'
        : '❌ Lead NÃO foi criado. O trigger pode não estar executando ou há um erro.',
      nextSteps: lead
        ? 'Teste completo passou! O trigger está funcionando.'
        : [
            '1. Verifique os logs do PostgreSQL para ver se o trigger executou',
            '2. Verifique se o trigger está habilitado: GET /api/admin/check-lead-trigger',
            '3. Aplique o trigger novamente: POST /api/admin/apply-fix-now'
          ]
    })
  } catch (error: any) {
    console.error('❌ [TEST] Erro no teste:', error)
    return NextResponse.json(
      {
        success: false,
        error: error?.message || String(error),
        stack: error?.stack
      },
      { status: 500 }
    )
  }
}




