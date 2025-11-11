import { NextRequest, NextResponse } from 'next/server'
import { Pool } from 'pg'
import { createServiceClient } from '@/lib/supabase/server'

export async function POST() {
  const dbUrl = process.env.DATABASE_URL || 'postgresql://postgres:postgres@127.0.0.1:54322/postgres'
  const pool = new Pool({ connectionString: dbUrl })
  const client = await pool.connect()
  const supabase = createServiceClient()

  try {
    // 1. APLICAR TRIGGER
    console.log('📝 [FIX] Aplicando trigger...')
    const triggerSQL = `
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
        RAISE NOTICE '[LEAD_TRIGGER] Iniciado - direction: %, channel: %, contact_id: %', 
          NEW.direction, NEW.channel, NEW.contact_id;
        
        IF NEW.direction IS NOT NULL AND NEW.direction != 'INBOUND' THEN
          RAISE NOTICE '[LEAD_TRIGGER] Ignorado - direction não é INBOUND: %', NEW.direction;
          RETURN NEW;
        END IF;
        
        BEGIN
          SELECT * INTO STRICT v_contact FROM contacts WHERE id = NEW.contact_id;
        EXCEPTION WHEN NO_DATA_FOUND THEN
          RAISE WARNING '[LEAD_TRIGGER] Contato não encontrado: contact_id=%', NEW.contact_id;
          RETURN NEW;
        END;
        
        RAISE NOTICE '[LEAD_TRIGGER] Contato: phone=%, name=%, org_id=%', 
          v_contact.phone, v_contact.name, v_contact.organization_id;
        
        IF NEW.agent_id IS NOT NULL THEN
          BEGIN
            SELECT COALESCE(is_active, false) INTO v_agent_is_active
            FROM ai_agents WHERE id = NEW.agent_id LIMIT 1;
          EXCEPTION WHEN OTHERS THEN
            RAISE WARNING '[LEAD_TRIGGER] Erro ao verificar agente: %', SQLERRM;
          END;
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
            OR (v_contact.email IS NOT NULL AND v_contact.email != '' AND email = v_contact.email)
            OR contact_id = v_contact.id
          )
            AND organization_id = COALESCE(v_contact.organization_id, NEW.organization_id)
        ) INTO v_lead_exists;
        
        IF v_lead_exists THEN
          RAISE NOTICE '[LEAD_TRIGGER] Lead já existe, não criando';
          RETURN NEW;
        END IF;
        
        IF (v_contact.phone IS NULL OR v_contact.phone = '') 
           AND (v_contact.email IS NULL OR v_contact.email = '') THEN
          RAISE WARNING '[LEAD_TRIGGER] Contato sem phone e sem email, não criando';
          RETURN NEW;
        END IF;
        
        RAISE NOTICE '[LEAD_TRIGGER] Criando lead...';
        
        BEGIN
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
            COALESCE(NEW.created_by, '00000000-0000-0000-0000-000000000004'::UUID)
          );
          RAISE NOTICE '[LEAD_TRIGGER] ✅ Lead criado com sucesso!';
        EXCEPTION WHEN OTHERS THEN
          RAISE WARNING '[LEAD_TRIGGER] ❌ Erro ao inserir lead: % (SQLSTATE: %)', SQLERRM, SQLSTATE;
        END;
        
        RETURN NEW;
      EXCEPTION WHEN OTHERS THEN
        RAISE WARNING '[LEAD_TRIGGER] ❌ Erro geral: % (SQLSTATE: %)', SQLERRM, SQLSTATE;
        RETURN NEW;
      END;
      $$;

      DROP TRIGGER IF EXISTS auto_create_lead_from_message_trigger ON messages;
      CREATE TRIGGER auto_create_lead_from_message_trigger
        AFTER INSERT ON messages
        FOR EACH ROW
        WHEN (NEW.direction = 'INBOUND' OR NEW.direction IS NULL)
        EXECUTE FUNCTION auto_create_lead_from_message();
    `
    await client.query(triggerSQL)
    console.log('✅ [FIX] Trigger aplicado!')

    // 2. TESTE: Criar contato e mensagem
    const testPhone = `+551199999${Date.now().toString().slice(-4)}`
    const { data: org } = await supabase.from('organizations').select('id').limit(1).maybeSingle()
    const { data: user } = await supabase.from('users').select('id').limit(1).maybeSingle()

    // Limpar dados de teste anteriores
    const { data: oldContacts } = await supabase
      .from('contacts')
      .select('id')
      .eq('phone', testPhone)
      .maybeSingle()
    
    if (oldContacts) {
      await supabase.from('leads').delete().or(`phone_whatsapp.eq.${testPhone},contact_id.eq.${oldContacts.id}`)
      await supabase.from('messages').delete().eq('contact_id', oldContacts.id)
      await supabase.from('contacts').delete().eq('id', oldContacts.id)
    }

    // Criar contato
    const { data: contact } = await supabase
      .from('contacts')
      .insert({
        phone: testPhone,
        name: `Teste Trigger ${Date.now()}`,
        organization_id: org?.id || '00000000-0000-0000-0000-000000000001',
        created_by: user?.id || '00000000-0000-0000-0000-000000000004',
        updated_by: user?.id || '00000000-0000-0000-0000-000000000004'
      })
      .select('id, phone, name')
      .single()

    if (!contact) throw new Error('Erro ao criar contato')

    // Inserir mensagem via SQL direto
    const externalId = `test-${Date.now()}`
    const orgId = org?.id || '00000000-0000-0000-0000-000000000001'
    const userId = user?.id || '00000000-0000-0000-0000-000000000004'

    console.log('📨 [TEST] Inserindo mensagem...', { contactId: contact.id, testPhone })

    const { rows: msgRows } = await client.query(`
      INSERT INTO messages (
        contact_id, external_id, content, channel, direction,
        thread_id, organization_id, created_by, updated_by
      ) VALUES (
        $1::UUID, $2::TEXT, $3::TEXT, 'WHATSAPP'::message_channel,
        'INBOUND'::message_direction, $4::TEXT, $5::UUID, $6::UUID, $6::UUID
      )
      RETURNING id, direction, channel, contact_id, created_at;
    `, [contact.id, externalId, `Teste do trigger - ${new Date().toISOString()}`, testPhone, orgId, userId])

    console.log('✅ [TEST] Mensagem inserida:', msgRows[0])

    // Aguardar trigger executar
    await new Promise(resolve => setTimeout(resolve, 2000))

    // Verificar lead
    const { data: lead } = await supabase
      .from('leads')
      .select('id, phone_whatsapp, full_name, pipeline_stage, created_at')
      .or(`phone_whatsapp.eq.${testPhone},contact_id.eq.${contact.id}`)
      .maybeSingle()

    return NextResponse.json({
      success: true,
      triggerApplied: true,
      test: {
        contact: contact,
        message: msgRows[0],
        lead: lead,
        leadCreated: !!lead,
        leadCreatedAfterMessage: lead ? new Date(lead.created_at) >= new Date(msgRows[0]?.created_at || 0) : false
      },
      conclusion: lead
        ? '✅ SUCESSO! Lead criado automaticamente pelo trigger!'
        : '❌ FALHA! Lead NÃO foi criado. Verifique logs do PostgreSQL.'
    })
  } catch (error: any) {
    console.error('❌ [FIX] Erro:', error)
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




