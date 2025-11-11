import { NextRequest, NextResponse } from 'next/server'
import { Pool } from 'pg'

/**
 * FORÇA aplicação do Trigger V2 - remove tudo e recria do zero
 */
export const runtime = 'nodejs'

export async function POST() {
  try {
    const dbUrl = process.env.DATABASE_URL || 'postgresql://postgres:postgres@127.0.0.1:54322/postgres'
    const pool = new Pool({ connectionString: dbUrl })
    const client = await pool.connect()

    try {
      console.log('🔧 [FORCE] Removendo triggers antigos...')
      
      // Remover TODOS os triggers relacionados
      await client.query(`
        DROP TRIGGER IF EXISTS auto_create_lead_from_message_trigger ON messages;
        DROP TRIGGER IF EXISTS auto_create_lead_from_message_v2_trigger ON messages;
        DROP FUNCTION IF EXISTS auto_create_lead_from_message() CASCADE;
        DROP FUNCTION IF EXISTS auto_create_lead_from_message_v2() CASCADE;
      `)

      console.log('🔧 [FORCE] Criando função V2 do zero...')
      
      // Criar função V2 do zero
      const sql = `
        CREATE OR REPLACE FUNCTION auto_create_lead_from_message_v2()
        RETURNS TRIGGER
        LANGUAGE plpgsql
        SECURITY DEFINER
        SET search_path = public
        AS $$
        DECLARE
          v_contact RECORD;
          v_lead_exists BOOLEAN;
          v_agent_is_active BOOLEAN := false;
          v_pipeline_stage TEXT;
          v_lead_source TEXT;
          v_organization_id UUID;
          v_created_by UUID;
          v_updated_by UUID;
        BEGIN
          RAISE NOTICE '[LEAD_TRIGGER_V2] ✅ Iniciado para message_id=% direction=% channel=%', 
            NEW.id, NEW.direction, NEW.channel;
          
          IF NEW.direction IS NULL OR NEW.direction::text != 'INBOUND' THEN
            RAISE NOTICE '[LEAD_TRIGGER_V2] ⏭️ Ignorado - direction não é INBOUND: %', NEW.direction;
            RETURN NEW;
          END IF;
          
          BEGIN
            SELECT 
              id, name, phone, email, organization_id, created_by, updated_by
            INTO v_contact
            FROM contacts
            WHERE id = NEW.contact_id;
            
            IF NOT FOUND THEN
              RAISE WARNING '[LEAD_TRIGGER_V2] ❌ Contato não encontrado: contact_id=%', NEW.contact_id;
              RETURN NEW;
            END IF;
            
            RAISE NOTICE '[LEAD_TRIGGER_V2] ✅ Contato encontrado: id=% name=% phone=% email=%', 
              v_contact.id, v_contact.name, v_contact.phone, v_contact.email;
              
          EXCEPTION WHEN OTHERS THEN
            RAISE WARNING '[LEAD_TRIGGER_V2] ❌ Erro ao buscar contato: % (SQLSTATE: %)', SQLERRM, SQLSTATE;
            RETURN NEW;
          END;
          
          IF (v_contact.phone IS NULL OR v_contact.phone = '') 
             AND (v_contact.email IS NULL OR v_contact.email = '') THEN
            RAISE WARNING '[LEAD_TRIGGER_V2] ❌ Contato sem phone e sem email, não criando lead';
            RETURN NEW;
          END IF;
          
          v_organization_id := COALESCE(v_contact.organization_id, NEW.organization_id);
          
          IF v_organization_id IS NULL THEN
            RAISE WARNING '[LEAD_TRIGGER_V2] ❌ organization_id não encontrado, não criando lead';
            RETURN NEW;
          END IF;
          
          RAISE NOTICE '[LEAD_TRIGGER_V2] ✅ Organization_id: %', v_organization_id;
          
          IF NEW.agent_id IS NOT NULL THEN
            BEGIN
              SELECT COALESCE(is_active, false) INTO v_agent_is_active
              FROM ai_agents
              WHERE id = NEW.agent_id;
              
              IF FOUND THEN
                RAISE NOTICE '[LEAD_TRIGGER_V2] ✅ Agente encontrado: id=% is_active=%', NEW.agent_id, v_agent_is_active;
              END IF;
            EXCEPTION WHEN OTHERS THEN
              RAISE WARNING '[LEAD_TRIGGER_V2] ⚠️ Erro ao verificar agente: %', SQLERRM;
            END;
          END IF;
          
          IF v_agent_is_active AND NEW.agent_id IS NOT NULL THEN
            v_pipeline_stage := 'new_ai';
          ELSE
            v_pipeline_stage := 'new';
          END IF;
          
          RAISE NOTICE '[LEAD_TRIGGER_V2] ✅ Pipeline stage: % (agent_active: %)', v_pipeline_stage, v_agent_is_active;
          
          v_lead_source := CASE 
            WHEN NEW.channel::text = 'WHATSAPP' THEN 'whatsapp'
            WHEN NEW.channel::text = 'INSTAGRAM' THEN 'instagram'
            WHEN NEW.channel::text = 'MESSENGER' THEN 'messenger'
            WHEN NEW.channel::text = 'EMAIL' THEN 'email'
            WHEN NEW.channel::text = 'SMS' THEN 'sms'
            ELSE 'inbox'
          END;
          
          RAISE NOTICE '[LEAD_TRIGGER_V2] ✅ Lead source: % (channel: %)', v_lead_source, NEW.channel::text;
          
          BEGIN
            SELECT EXISTS(
              SELECT 1
              FROM leads
              WHERE (
                (phone_whatsapp IS NOT NULL AND v_contact.phone IS NOT NULL AND v_contact.phone != '' 
                 AND phone_whatsapp = v_contact.phone)
                OR
                (email IS NOT NULL AND v_contact.email IS NOT NULL AND v_contact.email != '' 
                 AND email = v_contact.email)
                OR
                contact_id = v_contact.id
              )
              AND organization_id = v_organization_id
            ) INTO v_lead_exists;
            
            IF v_lead_exists THEN
              RAISE NOTICE '[LEAD_TRIGGER_V2] ℹ️ Lead já existe para este contato, não criando';
              RETURN NEW;
            END IF;
          EXCEPTION WHEN OTHERS THEN
            RAISE WARNING '[LEAD_TRIGGER_V2] ⚠️ Erro ao verificar lead existente: %', SQLERRM;
          END;
          
          v_created_by := COALESCE(
            NEW.created_by, 
            v_contact.created_by, 
            '00000000-0000-0000-0000-000000000004'::UUID
          );
          
          v_updated_by := COALESCE(
            NEW.updated_by, 
            v_contact.updated_by, 
            '00000000-0000-0000-0000-000000000004'::UUID
          );
          
          RAISE NOTICE '[LEAD_TRIGGER_V2] ✅ User IDs: created_by=% updated_by=%', v_created_by, v_updated_by;
          
          BEGIN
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
              v_organization_id,
              v_contact.id,
              'DIRECT',
              v_lead_source,
              v_pipeline_stage,
              v_contact.phone,
              v_contact.email,
              v_contact.name,
              v_created_by,
              v_updated_by
            );
            
            RAISE NOTICE '[LEAD_TRIGGER_V2] ✅✅✅ Lead criado com SUCESSO! contact_id=% phone=% pipeline_stage=%', 
              v_contact.id, v_contact.phone, v_pipeline_stage;
              
          EXCEPTION WHEN OTHERS THEN
            RAISE WARNING '[LEAD_TRIGGER_V2] ❌❌❌ Erro ao criar lead: % (SQLSTATE: %)', SQLERRM, SQLSTATE;
            RAISE WARNING '[LEAD_TRIGGER_V2] Detalhes: org_id=% contact_id=% phone=% email=%', 
              v_organization_id, v_contact.id, v_contact.phone, v_contact.email;
          END;
          
          RETURN NEW;
          
        EXCEPTION WHEN OTHERS THEN
          RAISE WARNING '[LEAD_TRIGGER_V2] ❌ Erro geral na função: % (SQLSTATE: %)', SQLERRM, SQLSTATE;
          RETURN NEW;
        END;
        $$;

        CREATE TRIGGER auto_create_lead_from_message_v2_trigger
          AFTER INSERT ON messages
          FOR EACH ROW
          EXECUTE FUNCTION auto_create_lead_from_message_v2();
      `

      await client.query(sql)

      console.log('✅ [FORCE] Trigger V2 criado!')

      // Verificar
      const { rows: triggerRows } = await client.query(`
        SELECT tgname, tgenabled, pg_get_triggerdef(oid) as definition
        FROM pg_trigger 
        WHERE tgname = 'auto_create_lead_from_message_v2_trigger';
      `)

      return NextResponse.json({
        success: true,
        message: '✅ Trigger V2 FORÇADO e aplicado!',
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
    console.error('❌ [FORCE] Erro:', error)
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




