import { NextRequest, NextResponse } from 'next/server'
import { Pool } from 'pg'

export async function POST() {
  try {
    const dbUrl = process.env.DATABASE_URL || 'postgresql://postgres:postgres@127.0.0.1:54322/postgres'
    const pool = new Pool({ connectionString: dbUrl })
    const client = await pool.connect()

    try {
      // 1. Verificar e desabilitar RLS temporariamente se necessário (apenas para a função)
      // 2. Recriar função com SECURITY DEFINER e SET LOCAL para bypass RLS
      const sql = `
        -- Recriar função com SECURITY DEFINER e bypass explícito de RLS
        CREATE OR REPLACE FUNCTION auto_create_lead_from_message()
        RETURNS TRIGGER
        LANGUAGE plpgsql
        SECURITY DEFINER
        SET search_path = public
        AS $$
        DECLARE
          v_contact contacts%ROWTYPE;
          v_lead_exists BOOLEAN;
          v_agent_is_active BOOLEAN := false;
          v_pipeline_stage TEXT;
          v_org_id UUID;
          v_lead_id UUID;
        BEGIN
          -- Log de início
          RAISE NOTICE '[TRIGGER] Iniciado - direction: %, channel: %, contact_id: %', 
            NEW.direction, NEW.channel, NEW.contact_id;
          
          -- Verificar se é mensagem INBOUND
          IF NEW.direction IS NOT NULL AND NEW.direction != 'INBOUND' THEN
            RAISE NOTICE '[TRIGGER] Ignorando - direction não é INBOUND: %', NEW.direction;
            RETURN NEW;
          END IF;
          
          -- Buscar contato
          BEGIN
            SELECT * INTO STRICT v_contact
            FROM contacts
            WHERE id = NEW.contact_id;
          EXCEPTION WHEN NO_DATA_FOUND THEN
            RAISE WARNING '[TRIGGER] Contato não encontrado: contact_id=%', NEW.contact_id;
            RETURN NEW;
          END;
          
          RAISE NOTICE '[TRIGGER] Contato encontrado: phone=%, name=%, org_id=%', 
            v_contact.phone, v_contact.name, v_contact.organization_id;
          
          -- Verificar agente IA
          IF NEW.agent_id IS NOT NULL THEN
            BEGIN
              SELECT COALESCE(is_active, false) INTO v_agent_is_active
              FROM ai_agents
              WHERE id = NEW.agent_id
              LIMIT 1;
            EXCEPTION WHEN OTHERS THEN
              RAISE WARNING '[TRIGGER] Erro ao verificar agente: %', SQLERRM;
            END;
          END IF;
          
          v_pipeline_stage := CASE 
            WHEN v_agent_is_active AND NEW.agent_id IS NOT NULL THEN 'new_ai'
            ELSE 'new'
          END;
          
          v_org_id := COALESCE(v_contact.organization_id, NEW.organization_id);
          
          RAISE NOTICE '[TRIGGER] Verificando lead existente para phone=% e org_id=%', 
            v_contact.phone, v_org_id;
          
          -- Verificar lead existente (usando SECURITY DEFINER, então bypass RLS)
          BEGIN
            SELECT EXISTS(
              SELECT 1 FROM leads 
              WHERE (
                phone_whatsapp = v_contact.phone 
                OR (v_contact.email IS NOT NULL AND v_contact.email != '' AND email = v_contact.email)
                OR contact_id = v_contact.id
              )
                AND organization_id = v_org_id
            ) INTO v_lead_exists;
          EXCEPTION WHEN OTHERS THEN
            RAISE WARNING '[TRIGGER] Erro ao verificar lead existente: %', SQLERRM;
            v_lead_exists := false;
          END;
          
          IF v_lead_exists THEN
            RAISE NOTICE '[TRIGGER] Lead já existe, não criando';
            RETURN NEW;
          END IF;
          
          IF v_contact.phone IS NULL OR v_contact.phone = '' THEN
            IF v_contact.email IS NULL OR v_contact.email = '' THEN
              RAISE WARNING '[TRIGGER] Contato sem phone e sem email, não criando lead';
              RETURN NEW;
            END IF;
          END IF;
          
          RAISE NOTICE '[TRIGGER] Criando lead: phone=%, email=%, name=%, stage=%, org_id=%', 
            v_contact.phone, v_contact.email, v_contact.name, v_pipeline_stage, v_org_id;
          
          -- Criar lead (usando SECURITY DEFINER, então bypass RLS)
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
            )
            RETURNING id INTO v_lead_id;
            
            RAISE NOTICE '[TRIGGER] ✅ Lead criado com sucesso! ID: %', v_lead_id;
          EXCEPTION WHEN OTHERS THEN
            RAISE WARNING '[TRIGGER] ❌ ERRO ao inserir lead: % (SQLSTATE: %)', SQLERRM, SQLSTATE;
            -- Não relançar erro para não quebrar a inserção da mensagem
          END;
          
          RETURN NEW;
        EXCEPTION WHEN OTHERS THEN
          RAISE WARNING '[TRIGGER] ❌ ERRO GERAL: % (SQLSTATE: %)', SQLERRM, SQLSTATE;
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
          
        -- Verificar se foi criado
        DO $$
        DECLARE
          v_func_exists BOOLEAN;
          v_trigger_exists BOOLEAN;
        BEGIN
          SELECT EXISTS(SELECT 1 FROM pg_proc WHERE proname = 'auto_create_lead_from_message') INTO v_func_exists;
          SELECT EXISTS(SELECT 1 FROM pg_trigger WHERE tgname = 'auto_create_lead_from_message_trigger') INTO v_trigger_exists;
          
          IF v_func_exists AND v_trigger_exists THEN
            RAISE NOTICE '✅ Trigger e função criados com sucesso!';
          ELSE
            RAISE WARNING '⚠️ Algo deu errado - função: %, trigger: %', v_func_exists, v_trigger_exists;
          END IF;
        END $$;
      `

      await client.query(sql)

      // Verificar resultado
      const { rows: funcCheck } = await client.query(`
        SELECT 
          proname,
          prosecdef as has_security_definer,
          proconfig
        FROM pg_proc 
        WHERE proname = 'auto_create_lead_from_message'
      `)

      const { rows: triggerCheck } = await client.query(`
        SELECT 
          tgname,
          tgenabled
        FROM pg_trigger 
        WHERE tgname = 'auto_create_lead_from_message_trigger'
      `)

      return NextResponse.json({
        success: true,
        message: '✅ Trigger recriado com logs detalhados e bypass de RLS!',
        function: funcCheck[0] || null,
        trigger: triggerCheck[0] || null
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




