import { NextRequest, NextResponse } from 'next/server'
import { Pool } from 'pg'
import { createServiceClient } from '@/lib/supabase/server'

/**
 * ANÁLISE PROFUNDA: Verificar TUDO sobre o trigger de leads
 */
export const runtime = 'nodejs'

export async function GET() {
  const dbUrl = process.env.DATABASE_URL || 'postgresql://postgres:postgres@127.0.0.1:54322/postgres'
  const pool = new Pool({ connectionString: dbUrl })
  const client = await pool.connect()
  const supabase = createServiceClient()

  try {
    const analysis: any = {
      timestamp: new Date().toISOString(),
      triggers: {},
      functions: {},
      recentMessages: {},
      recentLeads: {},
      contacts: {},
      schema: {},
      rls: {},
      conclusions: []
    }

    // 1. VERIFICAR TODOS OS TRIGGERS NA TABELA MESSAGES
    const { rows: allTriggers } = await client.query(`
      SELECT 
        tgname,
        tgenabled,
        tgtype,
        pg_get_triggerdef(oid) as definition
      FROM pg_trigger 
      WHERE tgrelid = 'messages'::regclass
      AND tgisinternal = false
      ORDER BY tgname;
    `)
    analysis.triggers = allTriggers

    // 2. VERIFICAR TODAS AS FUNÇÕES RELACIONADAS
    const { rows: allFunctions } = await client.query(`
      SELECT 
        proname,
        prosecdef as has_security_definer,
        prosrc as source_code
      FROM pg_proc 
      WHERE proname LIKE '%lead%message%' OR proname LIKE '%message%lead%'
      ORDER BY proname;
    `)
    analysis.functions = allFunctions

    // 3. VERIFICAR ÚLTIMAS 5 MENSAGENS INSERIDAS
    const { rows: recentMessages } = await client.query(`
      SELECT 
        id,
        contact_id,
        direction,
        channel,
        organization_id,
        agent_id,
        created_at,
        external_id
      FROM messages
      ORDER BY created_at DESC
      LIMIT 5;
    `)
    analysis.recentMessages = recentMessages

    // 4. VERIFICAR SE HÁ LEADS PARA ESSAS MENSAGENS
    if (recentMessages.length > 0) {
      const contactIds = recentMessages.map(m => m.contact_id)
      const { rows: leadsForMessages } = await client.query(`
        SELECT 
          id,
          contact_id,
          phone_whatsapp,
          full_name,
          pipeline_stage,
          created_at,
          organization_id
        FROM leads
        WHERE contact_id = ANY($1::UUID[])
        ORDER BY created_at DESC;
      `, [contactIds])
      
      analysis.recentLeads = leadsForMessages
      
      // Verificar se cada mensagem tem lead
      analysis.messageLeadMapping = recentMessages.map(msg => {
        const lead = leadsForMessages.find(l => l.contact_id === msg.contact_id)
        return {
          messageId: msg.id,
          messageCreatedAt: msg.created_at,
          messageDirection: msg.direction,
          messageChannel: msg.channel,
          hasLead: !!lead,
          leadId: lead?.id || null,
          leadCreatedAt: lead?.created_at || null,
          timeDifference: lead ? new Date(lead.created_at).getTime() - new Date(msg.created_at).getTime() : null
        }
      })
    }

    // 5. VERIFICAR CONTATO DA ÚLTIMA MENSAGEM
    if (recentMessages.length > 0) {
      const lastMessage = recentMessages[0]
      const { rows: contactInfo } = await client.query(`
        SELECT 
          id,
          name,
          phone,
          email,
          organization_id,
          created_by,
          updated_by
        FROM contacts
        WHERE id = $1;
      `, [lastMessage.contact_id])
      
      analysis.contacts.lastMessageContact = contactInfo[0] || null
    }

    // 6. VERIFICAR SCHEMA DA TABELA LEADS
    const { rows: leadsColumns } = await client.query(`
      SELECT 
        column_name,
        data_type,
        is_nullable,
        column_default
      FROM information_schema.columns
      WHERE table_name = 'leads'
      AND column_name IN ('phone_whatsapp', 'email', 'contact_id', 'organization_id', 'source', 'lead_source', 'pipeline_stage')
      ORDER BY column_name;
    `)
    analysis.schema.leadsColumns = leadsColumns

    // 7. VERIFICAR RLS NA TABELA LEADS
    const { rows: rlsPolicies } = await client.query(`
      SELECT 
        schemaname,
        tablename,
        policyname,
        permissive,
        roles,
        cmd,
        qual,
        with_check
      FROM pg_policies
      WHERE tablename = 'leads';
    `)
    analysis.rls.policies = rlsPolicies

    const { rows: rlsEnabled } = await client.query(`
      SELECT tablename, rowsecurity
      FROM pg_tables
      WHERE tablename = 'leads';
    `)
    analysis.rls.enabled = rlsEnabled[0]?.rowsecurity || false

    // 8. TESTAR SE PODE INSERIR LEAD DIRETAMENTE (testar RLS)
    if (recentMessages.length > 0 && analysis.contacts.lastMessageContact) {
      const contact = analysis.contacts.lastMessageContact
      try {
        // Tentar inserir lead diretamente via SQL (bypass RLS)
        const { rows: testInsert } = await client.query(`
          INSERT INTO leads (
            organization_id,
            contact_id,
            source,
            lead_source,
            pipeline_stage,
            phone_whatsapp,
            email,
            full_name,
            created_by,
            updated_by
          ) VALUES (
            $1::UUID,
            $2::UUID,
            'DIRECT',
            'whatsapp',
            'new',
            $3::TEXT,
            $4::TEXT,
            $5::TEXT,
            $6::UUID,
            $6::UUID
          )
          RETURNING id;
        `, [
          contact.organization_id,
          contact.id,
          contact.phone,
          contact.email,
          contact.name,
          contact.created_by || '00000000-0000-0000-0000-000000000004'::UUID
        ])
        
        analysis.testDirectInsert = {
          success: true,
          leadId: testInsert[0]?.id
        }
        
        // Limpar o lead de teste
        if (testInsert[0]?.id) {
          await client.query(`DELETE FROM leads WHERE id = $1`, [testInsert[0].id])
        }
      } catch (insertError: any) {
        analysis.testDirectInsert = {
          success: false,
          error: insertError.message,
          code: insertError.code,
          detail: insertError.detail
        }
      }
    }

    // 9. VERIFICAR SE O TRIGGER ESTÁ REALMENTE EXECUTANDO
    // Verificar logs do PostgreSQL (se possível)
    const { rows: triggerExecution } = await client.query(`
      SELECT 
        tgname,
        tgenabled,
        CASE 
          WHEN tgenabled = 'O' THEN 'ENABLED'
          WHEN tgenabled = 'D' THEN 'DISABLED'
          ELSE 'UNKNOWN'
        END as status
      FROM pg_trigger
      WHERE tgname = 'auto_create_lead_from_message_v2_trigger';
    `)
    analysis.triggerExecution = triggerExecution[0] || null

    // 10. CONCLUSÕES
    if (analysis.messageLeadMapping) {
      const messagesWithoutLeads = analysis.messageLeadMapping.filter((m: any) => !m.hasLead && m.messageDirection === 'INBOUND')
      if (messagesWithoutLeads.length > 0) {
        analysis.conclusions.push(`❌ ${messagesWithoutLeads.length} mensagens INBOUND sem lead criado`)
      } else {
        analysis.conclusions.push('✅ Todas as mensagens INBOUND têm leads')
      }
    }

    if (analysis.testDirectInsert?.success === false) {
      analysis.conclusions.push(`❌ Não é possível inserir lead diretamente: ${analysis.testDirectInsert.error}`)
    } else if (analysis.testDirectInsert?.success === true) {
      analysis.conclusions.push('✅ É possível inserir lead diretamente (RLS não está bloqueando)')
    }

    if (analysis.triggerExecution?.status === 'ENABLED') {
      analysis.conclusions.push('✅ Trigger V2 está habilitado')
    } else {
      analysis.conclusions.push('❌ Trigger V2 NÃO está habilitado')
    }

    return NextResponse.json({
      success: true,
      analysis,
      summary: {
        totalTriggers: allTriggers.length,
        totalFunctions: allFunctions.length,
        recentMessagesCount: recentMessages.length,
        recentLeadsCount: analysis.recentLeads?.length || 0,
        messagesWithoutLeads: analysis.messageLeadMapping?.filter((m: any) => !m.hasLead && m.messageDirection === 'INBOUND').length || 0,
        canInsertLeadDirectly: analysis.testDirectInsert?.success || false,
        triggerEnabled: analysis.triggerExecution?.status === 'ENABLED'
      }
    })
  } catch (error: any) {
    console.error('❌ [ANALYSIS] Erro:', error)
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




