import { NextRequest, NextResponse } from 'next/server'
import { Pool } from 'pg'
import { createServiceClient } from '@/lib/supabase/server'

/**
 * Teste DIRETO via SQL: Inserir mensagem e verificar se trigger cria lead
 */
export async function POST() {
  const dbUrl = process.env.DATABASE_URL || 'postgresql://postgres:postgres@127.0.0.1:54322/postgres'
  const pool = new Pool({ connectionString: dbUrl })
  const client = await pool.connect()
  const supabase = createServiceClient()

  try {
    // Usar o contato real que foi usado na mensagem
    const contactId = '277605c0-677a-4cf7-adaf-2e175191b32a'
    const orgId = '344c7995-c78c-42ce-8249-6218c8da232a'
    const userId = '3bcc5901-379d-454b-ba68-2eefbbd87733'

    // Verificar contato
    const { data: contact } = await supabase
      .from('contacts')
      .select('id, phone, name, organization_id')
      .eq('id', contactId)
      .single()

    if (!contact) {
      return NextResponse.json({ success: false, error: 'Contato não encontrado' }, { status: 404 })
    }

    // Limpar leads existentes para este contato (para teste)
    await supabase.from('leads').delete().or(`phone_whatsapp.eq.${contact.phone},contact_id.eq.${contactId}`)

    // Inserir mensagem DIRETAMENTE via SQL (bypass qualquer problema de tipo)
    const externalId = `test-direct-${Date.now()}`
    console.log('📨 [TEST] Inserindo mensagem via SQL direto...', { contactId, phone: contact.phone })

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
    `, [contactId, externalId, `Teste direto SQL - ${new Date().toISOString()}`, contact.phone, orgId, '271152d3-dfb7-4b31-b800-9cddbfc803f1', userId])

    console.log('✅ [TEST] Mensagem inserida:', msgRows[0])

    // Aguardar trigger executar
    await new Promise(resolve => setTimeout(resolve, 3000))

    // Verificar se lead foi criado
    const { data: lead } = await supabase
      .from('leads')
      .select('id, phone_whatsapp, full_name, pipeline_stage, created_at')
      .or(`phone_whatsapp.eq.${contact.phone},contact_id.eq.${contactId}`)
      .maybeSingle()

    // Verificar logs do trigger (se possível)
    const { rows: triggerLogs } = await client.query(`
      SELECT 
        tgname,
        tgenabled,
        pg_get_triggerdef(oid) as definition
      FROM pg_trigger 
      WHERE tgname = 'auto_create_lead_from_message_trigger'
    `)

    return NextResponse.json({
      success: true,
      test: {
        contact: contact,
        message: msgRows[0],
        lead: lead,
        leadCreated: !!lead,
        leadCreatedAfterMessage: lead ? new Date(lead.created_at) >= new Date(msgRows[0]?.created_at || 0) : false,
        trigger: triggerLogs[0] || null
      },
      conclusion: lead
        ? '✅ SUCESSO! Lead criado pelo trigger!'
        : '❌ FALHA! Lead NÃO foi criado. Verifique logs do PostgreSQL.',
      instructions: lead
        ? null
        : 'Execute no PostgreSQL: SELECT * FROM pg_stat_statements WHERE query LIKE \'%LEAD_TRIGGER%\' OR verifique logs do Supabase para ver RAISE NOTICE do trigger'
    })
  } catch (error: any) {
    console.error('❌ [TEST] Erro:', error)
    return NextResponse.json(
      {
        success: false,
        error: error?.message || String(error),
        code: error?.code,
        detail: error?.detail
      },
      { status: 500 }
    )
  } finally {
    client.release()
  }
}




