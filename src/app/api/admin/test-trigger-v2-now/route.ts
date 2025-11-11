import { NextRequest, NextResponse } from 'next/server'
import { Pool } from 'pg'
import { createServiceClient } from '@/lib/supabase/server'

/**
 * Teste DIRETO: Inserir mensagem e verificar se trigger V2 cria lead
 * SEM autenticação para facilitar teste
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

    // Verificar se trigger V2 existe
    const { rows: triggerCheck } = await client.query(`
      SELECT tgname, tgenabled, pg_get_triggerdef(oid) as definition
      FROM pg_trigger 
      WHERE tgname = 'auto_create_lead_from_message_v2_trigger'
    `)

    if (triggerCheck.length === 0) {
      return NextResponse.json({
        success: false,
        error: 'Trigger V2 não encontrado! Execute primeiro: /api/admin/apply-migration-direct',
        triggerExists: false
      }, { status: 400 })
    }

    // Inserir mensagem DIRETAMENTE via SQL
    const externalId = `test-v2-${Date.now()}`
    console.log('📨 [TEST_V2] Inserindo mensagem via SQL direto...', { contactId, phone: contact.phone })

    const { rows: msgRows } = await client.query(`
      INSERT INTO messages (
        contact_id, external_id, content, channel, direction,
        thread_id, organization_id, agent_id, created_by, updated_by
      ) VALUES (
        $1::UUID, $2::TEXT, $3::TEXT, 'WHATSAPP'::message_channel,
        'INBOUND'::message_direction, $4::TEXT, $5::UUID, $6::UUID, $7::UUID, $7::UUID
      )
      RETURNING id, direction, channel, contact_id, created_at;
    `, [contactId, externalId, `Teste Trigger V2 - ${new Date().toISOString()}`, contact.phone, orgId, agentId, userId])

    console.log('✅ [TEST_V2] Mensagem inserida:', msgRows[0])

    // Aguardar trigger executar
    await new Promise(resolve => setTimeout(resolve, 3000))

    // Verificar se lead foi criado
    const { data: lead } = await supabase
      .from('leads')
      .select('id, phone_whatsapp, full_name, pipeline_stage, created_at')
      .or(`phone_whatsapp.eq.${contact.phone},contact_id.eq.${contactId}`)
      .maybeSingle()

    return NextResponse.json({
      success: true,
      test: {
        contact: contact,
        message: msgRows[0],
        lead: lead,
        leadCreated: !!lead,
        leadCreatedAfterMessage: lead ? new Date(lead.created_at) >= new Date(msgRows[0]?.created_at || 0) : false,
        trigger: {
          exists: triggerCheck.length > 0,
          enabled: triggerCheck[0]?.tgenabled || null,
          hasWhen: triggerCheck[0]?.definition?.includes('WHEN') || false
        }
      },
      conclusion: lead
        ? '✅✅✅ SUCESSO! Lead criado pelo Trigger V2!'
        : '❌ FALHA! Lead NÃO foi criado. Verifique logs do PostgreSQL para [LEAD_TRIGGER_V2]'
    })
  } catch (error: any) {
    console.error('❌ [TEST_V2] Erro:', error)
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




