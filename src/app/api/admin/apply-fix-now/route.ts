import { NextRequest, NextResponse } from 'next/server'
import { Pool } from 'pg'

/**
 * Aplicar correção AGORA - força aplicação mesmo se já foi aplicada
 */
export async function POST() {
  try {
    const dbUrl = process.env.DATABASE_URL || 'postgresql://postgres:postgres@127.0.0.1:54322/postgres'
    const pool = new Pool({
      connectionString: dbUrl,
    })

    const client = await pool.connect()
    
    try {
      // Aplicar correção completa
      const fixSQL = `
        -- Recriar função com SECURITY DEFINER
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

        -- Recriar trigger
        DROP TRIGGER IF EXISTS auto_create_lead_from_message_trigger ON messages;
        CREATE TRIGGER auto_create_lead_from_message_trigger
          AFTER INSERT ON messages
          FOR EACH ROW
          WHEN (NEW.direction = 'INBOUND' OR NEW.direction IS NULL)
          EXECUTE FUNCTION auto_create_lead_from_message();
      `

      await client.query(fixSQL)

      // Verificar se foi aplicado
      const { rows: funcRows } = await client.query(`
        SELECT prosecdef as is_security_definer
        FROM pg_proc 
        WHERE proname = 'auto_create_lead_from_message';
      `)

      const { rows: triggerRows } = await client.query(`
        SELECT tgname, tgenabled
        FROM pg_trigger 
        WHERE tgname = 'auto_create_lead_from_message_trigger';
      `)

      return NextResponse.json({
        success: true,
        message: '✅ Correção aplicada com sucesso!',
        function: {
          hasSecurityDefiner: funcRows[0]?.is_security_definer || false
        },
        trigger: {
          exists: triggerRows.length > 0,
          enabled: triggerRows[0]?.tgenabled === 'O'
        }
      })

    } finally {
      client.release()
    }
  } catch (error) {
    console.error('❌ Erro ao aplicar correção:', error)
    return NextResponse.json(
      {
        success: false,
        error: 'Erro ao aplicar correção',
        message: error instanceof Error ? error.message : 'Erro desconhecido'
      },
      { status: 500 }
    )
  }
}




