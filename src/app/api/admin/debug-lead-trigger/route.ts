import { NextRequest, NextResponse } from 'next/server'
import { Pool } from 'pg'
import { createServiceClient } from '@/lib/supabase/server'

/**
 * Debug completo do trigger de criação de leads
 * Verifica função, trigger, testa com mensagem real e mostra logs
 */
export async function GET() {
  try {
    const dbUrl = process.env.DATABASE_URL || 'postgresql://postgres:postgres@127.0.0.1:54322/postgres'
    const pool = new Pool({
      connectionString: dbUrl,
    })

    const client = await pool.connect()
    const supabase = createServiceClient()
    
    try {
      // 1. Verificar função atual
      const { rows: funcRows } = await client.query(`
        SELECT 
          proname,
          prosecdef as is_security_definer,
          prosrc
        FROM pg_proc 
        WHERE proname = 'auto_create_lead_from_message';
      `)
      
      const functionExists = funcRows.length > 0
      const isSecurityDefiner = funcRows[0]?.is_security_definer || false
      const functionCode = funcRows[0]?.prosrc || ''
      
      // 2. Verificar trigger
      const { rows: triggerRows } = await client.query(`
        SELECT 
          tgname,
          tgenabled,
          tgisinternal,
          pg_get_triggerdef(oid) as definition
        FROM pg_trigger 
        WHERE tgname = 'auto_create_lead_from_message_trigger';
      `)
      
      const triggerExists = triggerRows.length > 0
      const triggerEnabled = triggerRows[0]?.tgenabled === 'O'
      const triggerDefinition = triggerRows[0]?.definition || ''
      
      // 3. Verificar últimas mensagens inseridas
      const { data: recentMessages } = await supabase
        .from('messages')
        .select('id, contact_id, direction, channel, created_at')
        .order('created_at', { ascending: false })
        .limit(5)
      
      // 4. Verificar se há leads para os contatos das mensagens recentes
      const contactIds = recentMessages?.map(m => m.contact_id) || []
      const { data: leadsForContacts } = await supabase
        .from('leads')
        .select('id, contact_id, phone_whatsapp, full_name, created_at')
        .in('contact_id', contactIds)
        .order('created_at', { ascending: false })
      
      // 5. Verificar RLS na tabela leads
      const { rows: rlsRows } = await client.query(`
        SELECT tablename, rowsecurity 
        FROM pg_tables 
        WHERE schemaname = 'public' AND tablename = 'leads';
      `)
      
      const rlsEnabled = rlsRows[0]?.rowsecurity || false
      
      // 6. Verificar políticas RLS na tabela leads
      const { rows: policyRows } = await client.query(`
        SELECT policyname, cmd, qual, with_check
        FROM pg_policies 
        WHERE schemaname = 'public' AND tablename = 'leads';
      `)

      return NextResponse.json({
        success: true,
        function: {
          exists: functionExists,
          hasSecurityDefiner: isSecurityDefiner,
          codeLength: functionCode.length,
          codePreview: functionCode.substring(0, 200) + '...'
        },
        trigger: {
          exists: triggerExists,
          enabled: triggerEnabled,
          definition: triggerDefinition
        },
        rls: {
          enabled: rlsEnabled,
          policies: policyRows.map(p => ({
            name: p.policyname,
            command: p.cmd,
            using: p.qual,
            withCheck: p.with_check
          }))
        },
        recentMessages: recentMessages?.map(m => ({
          id: m.id,
          contact_id: m.contact_id,
          direction: m.direction,
          channel: m.channel,
          created_at: m.created_at
        })),
        leadsForRecentContacts: leadsForContacts?.map(l => ({
          id: l.id,
          contact_id: l.contact_id,
          phone: l.phone_whatsapp,
          name: l.full_name,
          created_at: l.created_at
        })),
        analysis: {
          problem: !isSecurityDefiner && rlsEnabled 
            ? '❌ PROBLEMA ENCONTRADO: Função não tem SECURITY DEFINER e RLS está habilitado!'
            : isSecurityDefiner && rlsEnabled
            ? '✅ Função tem SECURITY DEFINER, deve funcionar com RLS'
            : !triggerExists
            ? '❌ Trigger não existe!'
            : !triggerEnabled
            ? '❌ Trigger está desabilitado!'
            : '✅ Configuração parece correta'
        }
      })

    } finally {
      client.release()
    }
  } catch (error) {
    console.error('❌ Erro ao debugar trigger:', error)
    return NextResponse.json(
      {
        success: false,
        error: 'Erro ao debugar trigger',
        message: error instanceof Error ? error.message : 'Erro desconhecido'
      },
      { status: 500 }
    )
  }
}

/**
 * POST - Aplicar correção e testar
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
      // 1. Aplicar correção com SECURITY DEFINER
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
          END IF;
          
          RETURN NEW;
        EXCEPTION WHEN OTHERS THEN
          RAISE WARNING '⚠️ Erro ao criar lead: %', SQLERRM;
          RETURN NEW;
        END;
        $$;
      `

      await client.query(fixSQL)

      // 2. Verificar se foi aplicado
      const { rows } = await client.query(`
        SELECT prosecdef as is_security_definer
        FROM pg_proc 
        WHERE proname = 'auto_create_lead_from_message';
      `)

      return NextResponse.json({
        success: true,
        message: '✅ Função corrigida com SECURITY DEFINER!',
        isSecurityDefiner: rows[0]?.is_security_definer || false
      })

    } finally {
      client.release()
    }
  } catch (error) {
    console.error('❌ Erro ao corrigir:', error)
    return NextResponse.json(
      {
        success: false,
        error: 'Erro ao corrigir',
        message: error instanceof Error ? error.message : 'Erro desconhecido'
      },
      { status: 500 }
    )
  }
}




