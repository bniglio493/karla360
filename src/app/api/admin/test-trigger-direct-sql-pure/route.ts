import { NextRequest, NextResponse } from 'next/server'
import { Pool } from 'pg'
import { createServiceClient } from '@/lib/supabase/server'

/**
 * Teste DIRETO via SQL puro - bypass Supabase client
 * Garante que o trigger execute
 */
export const runtime = 'nodejs'

export async function POST() {
  const dbUrl = process.env.DATABASE_URL || 'postgresql://postgres:postgres@127.0.0.1:54322/postgres'
  const pool = new Pool({ connectionString: dbUrl })
  const client = await pool.connect()
  const supabase = createServiceClient()

  try {
    // Usar o contato real que acabou de enviar mensagem
    const contactId = '277605c0-677a-4cf7-adaf-2e175191b32a'
    const orgId = '344c7995-c78c-42ce-8249-6218c8da232a'
    const userId = '3bcc5901-379d-454b-ba68-2eefbbd87733'
    const agentId = '271152d3-dfb7-4b31-b800-9cddbfc803f1'

    // Verificar contato
    const { data: contact } = await supabase
      .from('contacts')
      .select('id, phone, name, email, organization_id')
      .eq('id', contactId)
      .single()

    if (!contact) {
      return NextResponse.json({ success: false, error: 'Contato não encontrado' }, { status: 404 })
    }

    // Limpar leads existentes para este contato (para teste)
    await supabase.from('leads').delete().or(`phone_whatsapp.eq.${contact.phone},contact_id.eq.${contactId}`)

    // Verificar quantos leads existem ANTES
    const { count: leadsBefore } = await supabase
      .from('leads')
      .select('*', { count: 'exact', head: true })
      .or(`phone_whatsapp.eq.${contact.phone},contact_id.eq.${contactId}`)

    console.log('📊 [TEST_PURE] Leads antes:', leadsBefore)

    // Inserir mensagem DIRETAMENTE via SQL puro (bypass Supabase, garante trigger)
    const externalId = `test-pure-sql-${Date.now()}`
    console.log('📨 [TEST_PURE] Inserindo mensagem via SQL PURO...', { contactId, phone: contact.phone })

    const { rows: msgRows } = await client.query(`
      INSERT INTO messages (
        contact_id, external_id, content, channel, direction,
        thread_id, organization_id, agent_id, created_by, updated_by
      ) VALUES (
        $1::UUID, $2::TEXT, $3::TEXT, 
        'WHATSAPP'::message_channel,
        'INBOUND'::message_direction,
        $4::TEXT, $5::UUID, $6::UUID, $7::UUID, $7::UUID
      )
      RETURNING id, direction, channel, contact_id, created_at;
    `, [contactId, externalId, `Teste SQL PURO - ${new Date().toISOString()}`, contact.phone, orgId, agentId, userId])

    console.log('✅ [TEST_PURE] Mensagem inserida:', msgRows[0])

    // Aguardar trigger executar
    console.log('⏳ [TEST_PURE] Aguardando 3 segundos para trigger executar...')
    await new Promise(resolve => setTimeout(resolve, 3000))

    // Verificar quantos leads existem DEPOIS
    const { data: leadsAfter, count: leadsAfterCount } = await supabase
      .from('leads')
      .select('id, phone_whatsapp, full_name, pipeline_stage, created_at', { count: 'exact' })
      .or(`phone_whatsapp.eq.${contact.phone},contact_id.eq.${contactId}`)

    console.log('📊 [TEST_PURE] Leads depois:', leadsAfterCount, leadsAfter)

    // Verificar trigger
    const { rows: triggerCheck } = await client.query(`
      SELECT tgname, tgenabled, pg_get_triggerdef(oid) as definition
      FROM pg_trigger 
      WHERE tgname = 'auto_create_lead_from_message_v2_trigger'
    `)

    // Verificar última mensagem inserida
    const { rows: lastMessage } = await client.query(`
      SELECT id, direction, channel, contact_id, created_at
      FROM messages
      WHERE external_id = $1
    `, [externalId])

    return NextResponse.json({
      success: true,
      test: {
        contact: contact,
        message: msgRows[0],
        lastMessage: lastMessage[0] || null,
        leadsBefore: leadsBefore || 0,
        leadsAfter: leadsAfterCount || 0,
        leadsCreated: (leadsAfterCount || 0) - (leadsBefore || 0),
        leads: leadsAfter || [],
        trigger: {
          exists: triggerCheck.length > 0,
          enabled: triggerCheck[0]?.tgenabled || null,
          hasWhen: triggerCheck[0]?.definition?.includes('WHEN') || false
        }
      },
      conclusion: (leadsAfterCount || 0) > (leadsBefore || 0)
        ? '✅✅✅ SUCESSO! Lead foi criado pelo Trigger V2!'
        : '❌ FALHA! Lead NÃO foi criado. O trigger pode não estar executando ou está falhando silenciosamente.',
      nextSteps: (leadsAfterCount || 0) <= (leadsBefore || 0)
        ? [
            '1. Verifique os logs do PostgreSQL para RAISE NOTICE/WARNING do trigger',
            '2. Verifique se há erros de RLS bloqueando a inserção',
            '3. Verifique se o contato tem phone ou email válido',
            '4. Verifique se já existe lead para este contato'
          ]
        : null
    })
  } catch (error: any) {
    console.error('❌ [TEST_PURE] Erro:', error)
    return NextResponse.json(
      {
        success: false,
        error: error?.message || String(error),
        code: error?.code,
        detail: error?.detail,
        stack: error?.stack
      },
      { status: 500 }
    )
  } finally {
    client.release()
  }
}




