import { NextRequest, NextResponse } from 'next/server'
import { Pool } from 'pg'

/**
 * CORREÇÃO FINAL: Remover condição WHEN do trigger e fazer verificação dentro da função
 * Isso garante que o trigger SEMPRE executa e a função decide se deve criar o lead
 */
export async function POST() {
  try {
    const dbUrl = process.env.DATABASE_URL || 'postgresql://postgres:postgres@127.0.0.1:54322/postgres'
    const pool = new Pool({ connectionString: dbUrl })
    const client = await pool.connect()

    try {
      const sql = `
        -- Recriar função com SECURITY DEFINER e verificação de direction dentro da função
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
          -- ✅ VERIFICAÇÃO DE DIRECTION DENTRO DA FUNÇÃO (mais seguro que WHEN)
          IF NEW.direction IS NOT NULL AND NEW.direction::text != 'INBOUND' THEN
            RETURN NEW;
          END IF;
          
          RAISE NOTICE '[LEAD_TRIGGER] ✅ Executando - direction: %, channel: %, contact_id: %', 
            NEW.direction, NEW.channel, NEW.contact_id;
          
          -- Buscar dados do contato
          BEGIN
            SELECT * INTO STRICT v_contact FROM contacts WHERE id = NEW.contact_id;
          EXCEPTION WHEN NO_DATA_FOUND THEN
            RAISE WARNING '[LEAD_TRIGGER] ❌ Contato não encontrado: contact_id=%', NEW.contact_id;
            RETURN NEW;
          END;
          
          RAISE NOTICE '[LEAD_TRIGGER] Contato encontrado: phone=%, name=%, org_id=%', 
            v_contact.phone, v_contact.name, v_contact.organization_id;
          
          -- Verificar se há agente IA ativo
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
          
          -- Verificar se já existe lead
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
          
          RAISE NOTICE '[LEAD_TRIGGER] 🚀 Criando lead...';
          
          -- Criar lead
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
              COALESCE(NEW.updated_by, '00000000-0000-0000-0000-000000000004'::UUID)
            );
            RAISE NOTICE '[LEAD_TRIGGER] ✅✅✅ Lead criado com SUCESSO!';
          EXCEPTION WHEN OTHERS THEN
            RAISE WARNING '[LEAD_TRIGGER] ❌❌❌ Erro ao inserir lead: % (SQLSTATE: %)', SQLERRM, SQLSTATE;
            RAISE WARNING '[LEAD_TRIGGER] Detalhes: organization_id=%, contact_id=%, phone=%', 
              COALESCE(v_contact.organization_id, NEW.organization_id), NEW.contact_id, v_contact.phone;
          END;
          
          RETURN NEW;
        EXCEPTION WHEN OTHERS THEN
          RAISE WARNING '[LEAD_TRIGGER] ❌ Erro geral na função: % (SQLSTATE: %)', SQLERRM, SQLSTATE;
          RETURN NEW;
        END;
        $$;

        -- ✅ REMOVER CONDIÇÃO WHEN - deixar trigger executar sempre
        DROP TRIGGER IF EXISTS auto_create_lead_from_message_trigger ON messages;
        CREATE TRIGGER auto_create_lead_from_message_trigger
          AFTER INSERT ON messages
          FOR EACH ROW
          EXECUTE FUNCTION auto_create_lead_from_message();
      `

      await client.query(sql)

      // Verificar se foi criado
      const { rows: triggerRows } = await client.query(`
        SELECT tgname, tgenabled, pg_get_triggerdef(oid) as definition
        FROM pg_trigger 
        WHERE tgname = 'auto_create_lead_from_message_trigger';
      `)

      return NextResponse.json({
        success: true,
        message: '✅ Trigger corrigido! Agora SEM condição WHEN - verificação dentro da função',
        trigger: {
          exists: triggerRows.length > 0,
          enabled: triggerRows[0]?.tgenabled || null,
          definition: triggerRows[0]?.definition || null
        }
      })

    } finally {
      client.release()
    }
  } catch (error: any) {
    console.error('❌ Erro:', error)
    return NextResponse.json(
      {
        success: false,
        error: error?.message || String(error),
        code: error?.code,
        detail: error?.detail
      },
      { status: 500 }
    )
  }
}




