import { NextRequest, NextResponse } from 'next/server'
import { Pool } from 'pg'
import { createServiceClient } from '@/lib/supabase/server'

export async function GET() {
  try {
    const dbUrl = process.env.DATABASE_URL || 'postgresql://postgres:postgres@127.0.0.1:54322/postgres'
    const pool = new Pool({ connectionString: dbUrl })
    const client = await pool.connect()
    const supabase = createServiceClient()

    try {
      // 1. Verificar últimas 5 mensagens INBOUND
      const { data: recentMessages, error: msgErr } = await supabase
        .from('messages')
        .select('id, direction, channel, contact_id, created_at, organization_id, agent_id')
        .eq('direction', 'INBOUND')
        .order('created_at', { ascending: false })
        .limit(5)

      // 2. Para cada mensagem, verificar se tem lead correspondente
      const messagesWithLeads = await Promise.all(
        (recentMessages || []).map(async (msg) => {
          const { data: contact } = await supabase
            .from('contacts')
            .select('id, phone, email, name, organization_id')
            .eq('id', msg.contact_id)
            .maybeSingle()

          const { data: lead } = await supabase
            .from('leads')
            .select('id, phone_whatsapp, full_name, pipeline_stage, created_at')
            .or(`contact_id.eq.${msg.contact_id}${contact?.phone ? `,phone_whatsapp.eq.${contact.phone}` : ''}`)
            .maybeSingle()

          return {
            message: msg,
            contact: contact || null,
            lead: lead || null,
            hasLead: !!lead,
            leadCreatedAfter: lead ? new Date(lead.created_at) > new Date(msg.created_at) : false
          }
        })
      )

      // 3. Verificar função e trigger
      const { rows: funcRows } = await client.query(`
        SELECT 
          proname,
          prosecdef as has_security_definer,
          proconfig
        FROM pg_proc 
        WHERE proname = 'auto_create_lead_from_message'
      `)

      const { rows: triggerRows } = await client.query(`
        SELECT 
          tgname,
          tgenabled,
          pg_get_triggerdef(oid) as definition
        FROM pg_trigger 
        WHERE tgname = 'auto_create_lead_from_message_trigger'
      `)

      // 4. Verificar se há mensagens recentes sem lead
      const messagesWithoutLeads = messagesWithLeads.filter(m => !m.hasLead)

      // 5. Tentar criar lead manualmente para a última mensagem sem lead (se houver)
      let manualLeadTest: any = null
      if (messagesWithoutLeads.length > 0) {
        const testMsg = messagesWithoutLeads[0]
        if (testMsg.contact) {
          try {
            const { data: testLead, error: testErr } = await supabase
              .from('leads')
              .insert({
                organization_id: testMsg.message.organization_id || testMsg.contact.organization_id,
                contact_id: testMsg.message.contact_id,
                source: 'DIRECT',
                lead_source: 'whatsapp',
                pipeline_stage: 'new',
                phone_whatsapp: testMsg.contact.phone,
                email: testMsg.contact.email,
                full_name: testMsg.contact.name,
                created_by: '00000000-0000-0000-0000-000000000004',
                updated_by: '00000000-0000-0000-0000-000000000004'
              })
              .select('id')
              .single()

            if (!testErr) {
              manualLeadTest = {
                success: true,
                leadId: testLead?.id,
                message: 'Lead criado manualmente com sucesso'
              }
              // Deletar o lead de teste
              await supabase.from('leads').delete().eq('id', testLead.id)
            } else {
              manualLeadTest = {
                success: false,
                error: testErr.message,
                code: testErr.code,
                details: testErr.details,
                hint: testErr.hint
              }
            }
          } catch (e: any) {
            manualLeadTest = {
              success: false,
              error: e?.message || String(e)
            }
          }
        }
      }

      return NextResponse.json({
        success: true,
        summary: {
          totalMessages: recentMessages?.length || 0,
          messagesWithLeads: messagesWithLeads.filter(m => m.hasLead).length,
          messagesWithoutLeads: messagesWithoutLeads.length
        },
        function: funcRows[0] || null,
        trigger: triggerRows[0] || null,
        messages: messagesWithLeads,
        manualLeadTest,
        conclusion: messagesWithoutLeads.length > 0
          ? `⚠️ Encontradas ${messagesWithoutLeads.length} mensagens INBOUND sem lead correspondente. O trigger pode não estar executando.`
          : '✅ Todas as mensagens recentes têm leads correspondentes.'
      })

    } finally {
      client.release()
    }
  } catch (error: any) {
    console.error('❌ Erro no debug:', error)
    return NextResponse.json(
      {
        success: false,
        error: error?.message || String(error),
        code: error?.code,
        details: error?.details
      },
      { status: 500 }
    )
  }
}




