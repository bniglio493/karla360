import { NextRequest, NextResponse } from 'next/server'
import { Pool } from 'pg'
import { createServiceClient } from '@/lib/supabase/server'

/**
 * TESTE DIRETO: Insere mensagem via SQL puro e verifica se lead é criado
 */
export const runtime = 'nodejs'

export async function POST() {
  const dbUrl = process.env.DATABASE_URL || 'postgresql://postgres:postgres@127.0.0.1:54322/postgres'
  const pool = new Pool({ connectionString: dbUrl })
  const client = await pool.connect()
  const supabase = createServiceClient()

  try {
    // Usar dados reais da última mensagem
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

    // Contar leads ANTES
    const { count: leadsBefore } = await supabase
      .from('leads')
      .select('*', { count: 'exact', head: true })
      .or(`phone_whatsapp.eq.${contact.phone},contact_id.eq.${contactId}`)

    console.log('📊 Leads antes:', leadsBefore)

    // Verificar função atual
    const { rows: funcCheck } = await client.query(`
      SELECT proname, prosecdef, prosrc
      FROM pg_proc
      WHERE proname = 'auto_create_lead_from_message';
    `)

    console.log('🔍 Função:', funcCheck[0]?.proname, 'SECURITY DEFINER:', funcCheck[0]?.prosecdef)

    // Verificar trigger
    const { rows: triggerCheck } = await client.query(`
      SELECT tgname, tgenabled, pg_get_triggerdef(oid) as definition
      FROM pg_trigger
      WHERE tgname = 'auto_create_lead_from_message_trigger';
    `)

    console.log('🔍 Trigger:', triggerCheck[0]?.tgname, 'Enabled:', triggerCheck[0]?.tgenabled)

    // Verificar políticas RLS
    const { rows: policies } = await client.query(`
      SELECT policyname, cmd, qual, with_check
      FROM pg_policies
      WHERE tablename = 'leads';
    `)

    console.log('🔍 Políticas RLS:', policies.map(p => p.policyname))

    // INSERIR MENSAGEM VIA SQL PURO (garante que trigger execute)
    const externalId = `test-direct-${Date.now()}`
    console.log('📨 Inserindo mensagem via SQL PURO...')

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
    `, [contactId, externalId, `Teste direto - ${new Date().toISOString()}`, contact.phone, orgId, agentId, userId])

    console.log('✅ Mensagem inserida:', msgRows[0]?.id)

    // Aguardar trigger executar
    await new Promise(resolve => setTimeout(resolve, 3000))

    // Contar leads DEPOIS
    const { data: leadsAfter, count: leadsAfterCount } = await supabase
      .from('leads')
      .select('id, phone_whatsapp, full_name, pipeline_stage, created_at', { count: 'exact' })
      .or(`phone_whatsapp.eq.${contact.phone},contact_id.eq.${contactId}`)

    console.log('📊 Leads depois:', leadsAfterCount)

    // Verificar se trigger executou (verificar logs)
    const { rows: recentLogs } = await client.query(`
      SELECT *
      FROM pg_stat_activity
      WHERE query LIKE '%LEAD_TRIGGER%'
      ORDER BY query_start DESC
      LIMIT 5;
    `)

    return NextResponse.json({
      success: true,
      test: {
        contact: contact,
        message: msgRows[0],
        leadsBefore: leadsBefore || 0,
        leadsAfter: leadsAfterCount || 0,
        leadsCreated: (leadsAfterCount || 0) - (leadsBefore || 0),
        leads: leadsAfter || [],
        function: {
          exists: funcCheck.length > 0,
          hasSecurityDefiner: funcCheck[0]?.prosecdef || false,
          sourceLength: funcCheck[0]?.prosrc?.length || 0
        },
        trigger: {
          exists: triggerCheck.length > 0,
          enabled: triggerCheck[0]?.tgenabled || null,
          definition: triggerCheck[0]?.definition || null
        },
        rlsPolicies: policies.map(p => ({
          name: p.policyname,
          cmd: p.cmd,
          hasWithCheck: !!p.with_check
        }))
      },
      conclusion: (leadsAfterCount || 0) > (leadsBefore || 0)
        ? '✅✅✅ SUCESSO! Lead foi criado!'
        : '❌ FALHA! Lead NÃO foi criado. Verifique os detalhes acima.',
      diagnostics: {
        functionHasSecurityDefiner: funcCheck[0]?.prosecdef || false,
        triggerEnabled: triggerCheck[0]?.tgenabled === 'O',
        hasPermissiveRLS: policies.some(p => p.with_check === 'true' || p.cmd === 'INSERT')
      }
    })
  } catch (error: any) {
    console.error('❌ Erro:', error)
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




