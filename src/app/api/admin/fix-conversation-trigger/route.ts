import { NextRequest, NextResponse } from 'next/server'
import { Pool } from 'pg'

export async function POST() {
  try {
    const dbUrl = process.env.DATABASE_URL || 'postgresql://postgres:postgres@127.0.0.1:54322/postgres'
    const pool = new Pool({ connectionString: dbUrl })
    const client = await pool.connect()

    try {
      // Corrigir a função create_conversation_from_message para usar cast de texto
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
                -- ✅ CORREÇÃO: Mapear message_channel para channel_type (como estava funcionando antes)
                -- message_channel: WHATSAPP, INSTAGRAM, MESSENGER, EMAIL, SMS
                -- channel_type: WHATSAPP_META, WHATSAPP_WEB, INSTAGRAM, MESSENGER, SMS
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
        message: '✅ Trigger de conversação corrigido! Agora usa cast para texto na comparação de ENUMs.'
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
        details: error?.detail
      },
      { status: 500 }
    )
  }
}

