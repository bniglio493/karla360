import { NextRequest, NextResponse } from 'next/server'
import { Pool } from 'pg'
import { createServiceClient } from '@/lib/supabase/server'

/**
 * Teste DIRETO: Inserir mensagem via SQL e verificar se trigger cria lead
 */
export async function POST() {
  try {
    const dbUrl = process.env.DATABASE_URL || 'postgresql://postgres:postgres@127.0.0.1:54322/postgres'
    const pool = new Pool({ connectionString: dbUrl })
    const client = await pool.connect()
    const supabase = createServiceClient()

    try {
      // 1. Criar contato de teste
      const testPhone = `+551199666${Date.now().toString().slice(-3)}`
      const { data: org } = await supabase
        .from('organizations')
        .select('id')
        .limit(1)
        .maybeSingle()

      const { data: user } = await supabase
        .from('users')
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
        // Limpar dados de teste
        await supabase.from('leads').delete().or(`phone_whatsapp.eq.${testPhone},contact_id.eq.${contactId}`)
        await supabase.from('messages').delete().eq('contact_id', contactId)
      } else {
        const { data: newContact } = await supabase
          .from('contacts')
          .insert({
            phone: testPhone,
            name: `Teste Trigger ${Date.now()}`,
            organization_id: org?.id || '00000000-0000-0000-0000-000000000001',
            created_by: user?.id || '00000000-0000-0000-0000-000000000004',
            updated_by: user?.id || '00000000-0000-0000-0000-000000000004'
          })
          .select('id')
          .single()
        
        if (!newContact) throw new Error('Erro ao criar contato')
        contactId = newContact.id
      }

      // 2. Inserir mensagem DIRETAMENTE via SQL (bypass qualquer trigger que possa estar bloqueando)
      const externalId = `test-direct-${Date.now()}`
      const orgId = org?.id || '00000000-0000-0000-0000-000000000001'
      const userId = user?.id || '00000000-0000-0000-0000-000000000004'
      
      console.log('📨 [TEST] Inserindo mensagem via SQL direto...', { contactId, testPhone, externalId })

      const { rows: msgRows } = await client.query(`
        INSERT INTO messages (
          contact_id,
          external_id,
          content,
          channel,
          direction,
          thread_id,
          organization_id,
          created_by,
          updated_by
        ) VALUES (
          $1::UUID,
          $2::TEXT,
          $3::TEXT,
          'WHATSAPP'::message_channel,
          'INBOUND'::message_direction,
          $4::TEXT,
          $5::UUID,
          $6::UUID,
          $6::UUID
        )
        RETURNING id, direction, channel, contact_id, created_at;
      `, [contactId, externalId, `Teste direto do trigger - ${new Date().toISOString()}`, testPhone, orgId, userId])

      console.log('✅ [TEST] Mensagem inserida:', msgRows[0])

      // 3. Aguardar 2 segundos para o trigger executar
      await new Promise(resolve => setTimeout(resolve, 2000))

      // 4. Verificar se lead foi criado
      const { data: lead, error: leadErr } = await supabase
        .from('leads')
        .select('id, phone_whatsapp, full_name, pipeline_stage, source, lead_source, created_at')
        .or(`phone_whatsapp.eq.${testPhone},contact_id.eq.${contactId}`)
        .maybeSingle()

      // 5. Verificar contato
      const { data: contact } = await supabase
        .from('contacts')
        .select('id, phone, name, organization_id')
        .eq('id', contactId)
        .single()

      // 6. Verificar se trigger está habilitado
      const { rows: triggerCheck } = await client.query(`
        SELECT 
          tgname,
          tgenabled,
          pg_get_triggerdef(oid) as definition
        FROM pg_trigger 
        WHERE tgname = 'auto_create_lead_from_message_trigger'
      `)

      // 7. Verificar função
      const { rows: funcCheck } = await client.query(`
        SELECT 
          proname,
          prosecdef as has_security_definer
        FROM pg_proc 
        WHERE proname = 'auto_create_lead_from_message'
      `)

      return NextResponse.json({
        success: true,
        test: {
          contact: contact || null,
          message: msgRows[0] || null,
          lead: lead || null,
          leadCreated: !!lead,
          leadCreatedAfterMessage: lead ? new Date(lead.created_at) >= new Date(msgRows[0]?.created_at || 0) : false,
          trigger: triggerCheck[0] || null,
          function: funcCheck[0] || null
        },
        conclusion: lead
          ? '✅ Lead criado automaticamente pelo trigger!'
          : '❌ Lead NÃO foi criado. O trigger pode não estar executando ou há um erro.',
        diagnostics: {
          messageInserted: !!msgRows[0],
          contactExists: !!contact,
          triggerExists: triggerCheck.length > 0,
          triggerEnabled: triggerCheck[0]?.tgenabled === 'O',
          functionHasSecurityDefiner: funcCheck[0]?.has_security_definer === true
        }
      })
    } finally {
      client.release()
    }
  } catch (error: any) {
    console.error('❌ [TEST] Erro:', error)
    return NextResponse.json(
      {
        success: false,
        error: error?.message || String(error),
        code: error?.code,
        detail: error?.detail,
        hint: error?.hint
      },
      { status: 500 }
    )
  }
}




