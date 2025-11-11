import { NextRequest, NextResponse } from 'next/server'
import { Pool } from 'pg'
import { createServiceClient } from '@/lib/supabase/server'

/**
 * Teste REAL do trigger - insere mensagem e verifica se cria lead
 */
export async function POST() {
  try {
    const dbUrl = process.env.DATABASE_URL || 'postgresql://postgres:postgres@127.0.0.1:54322/postgres'
    const pool = new Pool({
      connectionString: dbUrl,
    })

    const client = await pool.connect()
    const supabase = createServiceClient()
    
    try {
      // 1. Primeiro, aplicar correção com SECURITY DEFINER
      console.log('🔧 Aplicando correção com SECURITY DEFINER...')
      const fixSQL = `
        CREATE OR REPLACE FUNCTION auto_create_lead_from_message()
        RETURNS TRIGGER
        LANGUAGE plpgsql
        SECURITY DEFINER
        AS $$
        DECLARE
          v_contact contacts%ROWTYPE;
          v_lead_exists BOOLEAN;
          v_agent_is_active BOOLEAN := false;
          v_pipeline_stage TEXT;
        BEGIN
          SELECT * INTO v_contact FROM contacts WHERE id = NEW.contact_id;
          
          IF NEW.agent_id IS NOT NULL THEN
            SELECT COALESCE(is_active, false) INTO v_agent_is_active
            FROM ai_agents WHERE id = NEW.agent_id LIMIT 1;
          END IF;
          
          IF v_agent_is_active AND NEW.agent_id IS NOT NULL THEN
            v_pipeline_stage := 'new_ai';
          ELSE
            v_pipeline_stage := 'new';
          END IF;
          
          SELECT EXISTS(
            SELECT 1 FROM leads 
            WHERE (
              phone_whatsapp = v_contact.phone 
              OR (v_contact.email IS NOT NULL AND email = v_contact.email)
              OR contact_id = v_contact.id
            )
              AND organization_id = COALESCE(v_contact.organization_id, NEW.organization_id)
          ) INTO v_lead_exists;
          
          IF NOT v_lead_exists AND (v_contact.phone IS NOT NULL OR v_contact.email IS NOT NULL) THEN
            INSERT INTO leads (
              organization_id, contact_id, source, lead_source, pipeline_stage,
              phone_whatsapp, email, full_name, created_by, updated_by
            ) VALUES (
              COALESCE(v_contact.organization_id, NEW.organization_id),
              NEW.contact_id,
              'DIRECT',
              CASE 
                WHEN NEW.channel::text = 'WHATSAPP' THEN 'whatsapp'
                WHEN NEW.channel::text = 'INSTAGRAM' THEN 'instagram'
                WHEN NEW.channel::text = 'MESSENGER' THEN 'messenger'
                WHEN NEW.channel::text = 'EMAIL' THEN 'email'
                WHEN NEW.channel::text = 'SMS' THEN 'sms'
                ELSE 'inbox'
              END,
              v_pipeline_stage,
              v_contact.phone,
              v_contact.email,
              v_contact.name,
              COALESCE(NEW.created_by, '00000000-0000-0000-0000-000000000004'::UUID),
              COALESCE(NEW.updated_by, '00000000-0000-0000-0000-000000000004'::UUID)
            );
            
            RAISE NOTICE '✅ Lead criado automaticamente para contato %', v_contact.phone;
          END IF;
          
          RETURN NEW;
        EXCEPTION WHEN OTHERS THEN
          RAISE WARNING '⚠️ Erro ao criar lead: %', SQLERRM;
          RETURN NEW;
        END;
        $$;
      `

      await client.query(fixSQL)
      console.log('✅ Função corrigida com SECURITY DEFINER')

      // 2. Buscar um contato de teste (ou usar o mais recente)
      const { data: contacts } = await supabase
        .from('contacts')
        .select('id, phone, name, organization_id, email')
        .order('created_at', { ascending: false })
        .limit(1)

      if (!contacts || contacts.length === 0) {
        return NextResponse.json({
          success: false,
          error: 'Nenhum contato encontrado para teste'
        }, { status: 400 })
      }

      const contact = contacts[0]
      console.log('📞 Contato para teste:', contact.phone)

      // 3. Verificar se já existe lead
      const { data: existingLead, count: leadsBefore } = await supabase
        .from('leads')
        .select('*', { count: 'exact' })
        .eq('contact_id', contact.id)

      console.log('📊 Leads antes:', leadsBefore || 0)

      // 4. Inserir mensagem de teste (INBOUND)
      const testMessage = {
        contact_id: contact.id,
        external_id: `test-trigger-${Date.now()}`,
        channel: 'WHATSAPP',
        direction: 'INBOUND', // ✅ CRÍTICO: Deve ser INBOUND
        content: 'Teste de trigger - ' + new Date().toISOString(),
        thread_id: contact.phone,
        organization_id: contact.organization_id || '00000000-0000-0000-0000-000000000001',
        created_by: '00000000-0000-0000-0000-000000000004',
        updated_by: '00000000-0000-0000-0000-000000000004'
      }

      console.log('📨 Inserindo mensagem de teste...')
      const { data: message, error: msgError } = await supabase
        .from('messages')
        .insert(testMessage)
        .select('id')
        .single()

      if (msgError) {
        return NextResponse.json({
          success: false,
          error: 'Erro ao inserir mensagem',
          details: msgError
        }, { status: 500 })
      }

      console.log('✅ Mensagem inserida:', message.id)

      // 5. Aguardar 3 segundos para o trigger executar
      await new Promise(resolve => setTimeout(resolve, 3000))

      // 6. Verificar se lead foi criado
      const { data: leadsAfter, count: leadsAfterCount } = await supabase
        .from('leads')
        .select('*', { count: 'exact' })
        .eq('contact_id', contact.id)

      const leadWasCreated = (leadsAfterCount || 0) > (leadsBefore || 0)
      const newLead = leadsAfter?.find(l => !existingLead?.some(el => el.id === l.id))

      // 7. Verificar função no banco
      const { rows: funcRows } = await client.query(`
        SELECT 
          proname,
          prosecdef as is_security_definer
        FROM pg_proc 
        WHERE proname = 'auto_create_lead_from_message';
      `)

      // 8. Verificar trigger
      const { rows: triggerRows } = await client.query(`
        SELECT 
          tgname,
          tgenabled,
          pg_get_triggerdef(oid) as definition
        FROM pg_trigger 
        WHERE tgname = 'auto_create_lead_from_message_trigger';
      `)

      return NextResponse.json({
        success: true,
        test: {
          contact: {
            id: contact.id,
            phone: contact.phone,
            name: contact.name,
            organization_id: contact.organization_id
          },
          message: {
            id: message.id,
            direction: testMessage.direction,
            channel: testMessage.channel
          },
          leadsBefore: leadsBefore || 0,
          leadsAfter: leadsAfterCount || 0,
          leadWasCreated,
          newLead: newLead ? {
            id: newLead.id,
            phone_whatsapp: newLead.phone_whatsapp,
            full_name: newLead.full_name,
            pipeline_stage: newLead.pipeline_stage,
            lead_source: newLead.lead_source,
            created_at: newLead.created_at
          } : null
        },
        function: {
          exists: funcRows.length > 0,
          hasSecurityDefiner: funcRows[0]?.is_security_definer || false
        },
        trigger: {
          exists: triggerRows.length > 0,
          enabled: triggerRows[0]?.tgenabled === 'O',
          definition: triggerRows[0]?.definition || null
        },
        result: leadWasCreated 
          ? '✅ SUCESSO! Lead foi criado automaticamente!'
          : existingLead && existingLead.length > 0
            ? '⚠️ Lead já existia antes, trigger não cria duplicado (correto)'
            : '❌ FALHA! Lead NÃO foi criado. Verifique logs do PostgreSQL.'
      })

    } finally {
      client.release()
    }
  } catch (error) {
    console.error('❌ Erro no teste:', error)
    return NextResponse.json(
      {
        success: false,
        error: 'Erro no teste',
        message: error instanceof Error ? error.message : 'Erro desconhecido',
        stack: error instanceof Error ? error.stack : undefined
      },
      { status: 500 }
    )
  }
}




