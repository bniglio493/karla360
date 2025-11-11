import { NextRequest, NextResponse } from 'next/server'
import { Pool } from 'pg'

export async function GET() {
  try {
    const dbUrl = process.env.DATABASE_URL || 'postgresql://postgres:postgres@127.0.0.1:54322/postgres'
    const pool = new Pool({
      connectionString: dbUrl,
    })

    const client = await pool.connect()
    
    try {
      // Verificar se a função existe
      const { rows: functionRows } = await client.query(`
        SELECT proname, prosrc 
        FROM pg_proc 
        WHERE proname = 'auto_create_lead_from_message';
      `)

      // Verificar se o trigger existe
      const { rows: triggerRows } = await client.query(`
        SELECT tgname, tgenabled, tgrelid::regclass as table_name
        FROM pg_trigger 
        WHERE tgname = 'auto_create_lead_from_message_trigger';
      `)

      return NextResponse.json({
        success: true,
        function: {
          exists: functionRows.length > 0,
          name: functionRows[0]?.proname || null
        },
        trigger: {
          exists: triggerRows.length > 0,
          name: triggerRows[0]?.tgname || null,
          enabled: triggerRows[0]?.tgenabled || null,
          table: triggerRows[0]?.table_name || null
        }
      })

    } finally {
      client.release()
    }
  } catch (error) {
    console.error('❌ Erro ao verificar trigger:', error)
    return NextResponse.json(
      {
        success: false,
        error: 'Erro ao verificar trigger',
        message: error instanceof Error ? error.message : 'Erro desconhecido'
      },
      { status: 500 }
    )
  }
}

export async function POST() {
  try {
    const dbUrl = process.env.DATABASE_URL || 'postgresql://postgres:postgres@127.0.0.1:54322/postgres'
    const pool = new Pool({
      connectionString: dbUrl,
    })

    const client = await pool.connect()
    
    try {
      // Aplicar a migração do trigger
      // ✅ GARANTIR que a função antiga foi removida antes de criar (evita erro de concorrência)
      await client.query(`
        DROP FUNCTION IF EXISTS auto_create_lead_from_message() CASCADE;
      `)
      
      const migrationSQL = `
        -- Recriar função com SECURITY DEFINER (CRÍTICO para funcionar com RLS)
        CREATE FUNCTION auto_create_lead_from_message()
        RETURNS TRIGGER
        LANGUAGE plpgsql
        SECURITY DEFINER  -- ✅ Permite que o trigger funcione mesmo com RLS habilitado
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
          
          -- Buscar dados do contato
          SELECT * INTO v_contact
          FROM contacts
          WHERE id = NEW.contact_id;
          
          -- Verificar se há agente IA ativo associado à mensagem
          IF NEW.agent_id IS NOT NULL THEN
            SELECT COALESCE(is_active, false) INTO v_agent_is_active
            FROM ai_agents
            WHERE id = NEW.agent_id
            LIMIT 1;
          END IF;
          
          -- Determinar pipeline_stage baseado na presença de agente IA ativo
          IF v_agent_is_active AND NEW.agent_id IS NOT NULL THEN
            v_pipeline_stage := 'new_ai';
          ELSE
            v_pipeline_stage := 'new';
          END IF;
          
          -- Verificar se já existe lead para este contato
          SELECT EXISTS(
            SELECT 1 FROM leads 
            WHERE (
              phone_whatsapp = v_contact.phone 
              OR (v_contact.email IS NOT NULL AND email = v_contact.email)
              OR contact_id = v_contact.id
            )
              AND organization_id = COALESCE(v_contact.organization_id, NEW.organization_id)
          ) INTO v_lead_exists;
          
          -- Se não existe lead, criar
          IF NOT v_lead_exists AND (v_contact.phone IS NOT NULL OR v_contact.email IS NOT NULL) THEN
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
              COALESCE(v_contact.organization_id, NEW.organization_id),
              NEW.contact_id,
              'DIRECT',
              CASE 
                WHEN NEW.channel::text = 'WHATSAPP' THEN 'whatsapp'
                WHEN NEW.channel::text = 'INSTAGRAM' THEN 'instagram'
                WHEN NEW.channel::text = 'MESSENGER' THEN 'messenger'
                WHEN NEW.channel::text = 'EMAIL' THEN 'email'
                WHEN NEW.channel::text = 'SMS' THEN 'sms'
                WHEN NEW.channel IS NULL THEN 'inbox'
                ELSE 'inbox'
              END,
              v_pipeline_stage,
              v_contact.phone,
              v_contact.email,
              v_contact.name,
              COALESCE(NEW.created_by, '00000000-0000-0000-0000-000000000004'::UUID),
              COALESCE(NEW.updated_by, '00000000-0000-0000-0000-000000000004'::UUID)
            );
            
            RAISE NOTICE '✅ Lead criado automaticamente para contato % (phone: %, email: %, stage: %)', 
              v_contact.name, v_contact.phone, v_contact.email, v_pipeline_stage;
          END IF;
          
          RETURN NEW;
          
        EXCEPTION WHEN OTHERS THEN
          RAISE WARNING '⚠️ Erro ao criar lead: %', SQLERRM;
          RETURN NEW;
        END;
        $$;

        -- ✅ REMOVER CONDIÇÃO WHEN - deixar trigger executar sempre, verificação dentro da função
        DROP TRIGGER IF EXISTS auto_create_lead_from_message_trigger ON messages;

        -- Criar trigger (SEM condição WHEN)
        CREATE TRIGGER auto_create_lead_from_message_trigger
          AFTER INSERT ON messages
          FOR EACH ROW
          EXECUTE FUNCTION auto_create_lead_from_message();
      `

      // ✅ Executar em transação para evitar concorrência
      await client.query('BEGIN')
      try {
        await client.query(migrationSQL)
        await client.query('COMMIT')
      } catch (error: any) {
        await client.query('ROLLBACK')
        // Se erro for de função já existe ou tuple concurrently updated, ignorar (pode ser concorrência)
        if (error?.code === '23505' || error?.code === 'XX000' || 
            error?.message?.includes('already exists') || 
            error?.message?.includes('concurrently updated')) {
          console.log('ℹ️ Função/trigger já existe ou foi atualizado concorrentemente, continuando...')
        } else {
          throw error
        }
      }

      // Verificar se foi criado
      const { rows: triggerRows } = await client.query(`
        SELECT tgname, tgenabled
        FROM pg_trigger 
        WHERE tgname = 'auto_create_lead_from_message_trigger';
      `)

      return NextResponse.json({
        success: true,
        message: '✅ Trigger criado/atualizado com sucesso!',
        trigger: {
          exists: triggerRows.length > 0,
          enabled: triggerRows[0]?.tgenabled || null
        }
      })

    } finally {
      client.release()
    }
  } catch (error) {
    console.error('❌ Erro ao aplicar trigger:', error)
    return NextResponse.json(
      {
        success: false,
        error: 'Erro ao aplicar trigger',
        message: error instanceof Error ? error.message : 'Erro desconhecido'
      },
      { status: 500 }
    )
  }
}

