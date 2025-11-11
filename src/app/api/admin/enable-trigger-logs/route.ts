import { NextRequest, NextResponse } from 'next/server'
import { Pool } from 'pg'

export async function POST() {
  try {
    const dbUrl = process.env.DATABASE_URL || 'postgresql://postgres:postgres@127.0.0.1:54322/postgres'
    const pool = new Pool({ connectionString: dbUrl })
    const client = await pool.connect()

    try {
      // Recriar função com logs detalhados
      const sql = `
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
          v_org_id UUID;
        BEGIN
          RAISE NOTICE '🔔 TRIGGER EXECUTADO! direction=%, channel=%, contact_id=%', 
            NEW.direction, NEW.channel, NEW.contact_id;
          
          -- Buscar dados do contato
          SELECT * INTO v_contact
          FROM contacts
          WHERE id = NEW.contact_id;
          
          IF v_contact.id IS NULL THEN
            RAISE WARNING '⚠️ Contato não encontrado: contact_id=%', NEW.contact_id;
            RETURN NEW;
          END IF;
          
          RAISE NOTICE '📞 Contato encontrado: phone=%, name=%, org_id=%', 
            v_contact.phone, v_contact.name, v_contact.organization_id;
          
          -- Verificar se há agente IA ativo
          IF NEW.agent_id IS NOT NULL THEN
            SELECT COALESCE(is_active, false) INTO v_agent_is_active
            FROM ai_agents
            WHERE id = NEW.agent_id
            LIMIT 1;
          END IF;
          
          -- Determinar pipeline_stage
          IF v_agent_is_active AND NEW.agent_id IS NOT NULL THEN
            v_pipeline_stage := 'new_ai';
          ELSE
            v_pipeline_stage := 'new';
          END IF;
          
          v_org_id := COALESCE(v_contact.organization_id, NEW.organization_id);
          
          RAISE NOTICE '📊 Verificando lead existente: phone=%, org_id=%', 
            v_contact.phone, v_org_id;
          
          -- Verificar se já existe lead
          SELECT EXISTS(
            SELECT 1 FROM leads 
            WHERE (
              phone_whatsapp = v_contact.phone 
              OR (v_contact.email IS NOT NULL AND email = v_contact.email)
              OR contact_id = v_contact.id
            )
              AND organization_id = v_org_id
          ) INTO v_lead_exists;
          
          IF v_lead_exists THEN
            RAISE NOTICE 'ℹ️ Lead já existe, não criando novo';
            RETURN NEW;
          END IF;
          
          IF v_contact.phone IS NULL AND v_contact.email IS NULL THEN
            RAISE WARNING '⚠️ Contato sem phone ou email, não criando lead';
            RETURN NEW;
          END IF;
          
          RAISE NOTICE '✅ Criando lead: phone=%, email=%, name=%, stage=%', 
            v_contact.phone, v_contact.email, v_contact.name, v_pipeline_stage;
          
          -- Criar lead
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
            v_org_id,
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
          
          RAISE NOTICE '✅ Lead criado com sucesso!';
          
          RETURN NEW;
          
        EXCEPTION WHEN OTHERS THEN
          RAISE WARNING '❌ ERRO ao criar lead: % (SQLSTATE: %)', SQLERRM, SQLSTATE;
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

      await client.query(sql)

      return NextResponse.json({
        success: true,
        message: '✅ Trigger atualizado com logs detalhados!'
      })

    } finally {
      client.release()
    }
  } catch (error: any) {
    console.error('❌ Erro:', error)
    return NextResponse.json(
      {
        success: false,
        error: error?.message || String(error)
      },
      { status: 500 }
    )
  }
}

