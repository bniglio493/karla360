import { NextRequest, NextResponse } from 'next/server'
import { Pool } from 'pg'
import { readFileSync } from 'fs'
import { join } from 'path'

export async function POST() {
  try {
    const dbUrl = process.env.DATABASE_URL || 'postgresql://postgres:postgres@127.0.0.1:54322/postgres'
    const pool = new Pool({ connectionString: dbUrl })
    const client = await pool.connect()

    try {
      // Aplicar a correção que estava funcionando antes (com mapeamento manual e cast)
      const sql = `
        CREATE OR REPLACE FUNCTION create_conversation_from_message()
        RETURNS TRIGGER
        LANGUAGE plpgsql
        SECURITY DEFINER
        AS $$
        DECLARE
            existing_conversation_id UUID;
            agent_id_for_conversation UUID;
        BEGIN
            -- Check if conversation already exists for this contact
            SELECT id INTO existing_conversation_id
            FROM conversations
            WHERE contact_id = NEW.contact_id
            ORDER BY last_activity DESC
            LIMIT 1;
            
            -- If no conversation exists, create one
            IF existing_conversation_id IS NULL THEN
                -- Try to find an active agent for this channel
                -- ✅ Mapeamento manual + cast para texto (como estava funcionando antes)
                SELECT aac.agent_id INTO agent_id_for_conversation
                FROM ai_agent_channels aac
                WHERE (
                    (NEW.channel::text = 'WHATSAPP' AND aac.channel_type::text IN ('WHATSAPP_META', 'WHATSAPP_WEB')) OR
                    (NEW.channel::text = 'INSTAGRAM' AND aac.channel_type::text = 'INSTAGRAM') OR
                    (NEW.channel::text = 'MESSENGER' AND aac.channel_type::text = 'MESSENGER') OR
                    (NEW.channel::text = 'SMS' AND aac.channel_type::text = 'SMS') OR
                    (NEW.channel::text = 'EMAIL' AND aac.channel_type::text = 'EMAIL')
                )
                AND aac.is_active = true
                AND aac.is_processing = false
                ORDER BY aac.last_activity ASC
                LIMIT 1;
                
                INSERT INTO conversations (
                    contact_id,
                    agent_id,
                    status,
                    priority,
                    last_activity,
                    created_by,
                    updated_by
                ) VALUES (
                    NEW.contact_id,
                    agent_id_for_conversation,
                    CASE WHEN agent_id_for_conversation IS NOT NULL THEN 'ai_handling' ELSE 'human_handling' END,
                    'normal',
                    NEW.created_at,
                    COALESCE(NEW.created_by, '00000000-0000-0000-0000-000000000000'::UUID),
                    COALESCE(NEW.created_by, '00000000-0000-0000-0000-000000000000'::UUID)
                );
            ELSE
                -- Update existing conversation
                UPDATE conversations
                SET 
                    last_activity = NEW.created_at,
                    updated_at = NOW(),
                    updated_by = COALESCE(NEW.created_by, '00000000-0000-0000-0000-000000000000'::UUID)
                WHERE id = existing_conversation_id;
            END IF;
            
            RETURN NEW;
        EXCEPTION WHEN OTHERS THEN
            RAISE WARNING 'Erro ao criar/atualizar conversa: %', SQLERRM;
            RETURN NEW;
        END;
        $$;

        -- Recriar trigger
        DROP TRIGGER IF EXISTS trigger_create_conversation_from_message ON messages;
        CREATE TRIGGER trigger_create_conversation_from_message
            AFTER INSERT ON messages
            FOR EACH ROW
            EXECUTE FUNCTION create_conversation_from_message();
      `

      await client.query(sql)

      return NextResponse.json({
        success: true,
        message: '✅ Migration 20251103_fix_conversation_trigger_final.sql aplicada! Esta é a versão que estava funcionando.'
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
        details: error?.detail,
        hint: error?.hint
      },
      { status: 500 }
    )
  }
}

