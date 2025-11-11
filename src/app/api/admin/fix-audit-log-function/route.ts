import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'
import { Pool } from 'pg'

/**
 * API Route para corrigir a função create_audit_log
 * A função estava usando organization_id fixo ao invés do ID real
 */
export async function POST(request: NextRequest) {
  let pool: Pool | null = null
  
  try {
    const dbUrl = process.env.DATABASE_URL || 'postgresql://postgres:postgres@127.0.0.1:54322/postgres'
    
    pool = new Pool({
      connectionString: dbUrl,
      max: 1,
    })

    const client = await pool.connect()
    
    try {
      // Corrigir a função create_audit_log para usar o organization_id correto
      const fixFunctionSQL = `
        CREATE OR REPLACE FUNCTION public.create_audit_log()
        RETURNS TRIGGER AS $$
        DECLARE
            old_record JSONB;
            new_record JSONB;
            org_id UUID;
        BEGIN
            -- Convert OLD and NEW to JSONB
            IF TG_OP = 'DELETE' THEN
                old_record = to_jsonb(OLD);
                new_record = NULL;
            ELSIF TG_OP = 'INSERT' THEN
                old_record = NULL;
                new_record = to_jsonb(NEW);
            ELSIF TG_OP = 'UPDATE' THEN
                old_record = to_jsonb(OLD);
                new_record = to_jsonb(NEW);
            END IF;

            -- Determinar organization_id baseado na tabela
            IF TG_TABLE_NAME = 'organizations' THEN
                -- Para tabela organizations, usar o próprio ID da organização
                org_id = COALESCE(NEW.id, OLD.id);
            ELSIF TG_TABLE_NAME IN ('contacts', 'leads', 'properties', 'messages', 'tasks', 'memberships') THEN
                -- Para outras tabelas, usar o campo organization_id
                org_id = COALESCE(NEW.organization_id, OLD.organization_id);
            ELSE
                -- Fallback: tentar pegar organization_id do registro
                IF TG_OP = 'INSERT' THEN
                    org_id = (new_record->>'organization_id')::uuid;
                ELSIF TG_OP = 'UPDATE' THEN
                    org_id = COALESCE((new_record->>'organization_id')::uuid, (old_record->>'organization_id')::uuid);
                ELSE
                    org_id = (old_record->>'organization_id')::uuid;
                END IF;
            END IF;

            -- Se ainda não tem organization_id, usar NULL (será tratado como erro se necessário)
            -- Mas para organizations, sempre terá o ID
            IF org_id IS NULL AND TG_TABLE_NAME != 'organizations' THEN
                -- Para outras tabelas sem organization_id, pular o audit log
                RETURN COALESCE(NEW, OLD);
            END IF;

            -- Insert audit log entry
            INSERT INTO audit_logs (
                organization_id,
                table_name,
                record_id,
                action,
                old_values,
                new_values,
                created_by,
                ip_address,
                user_agent
            ) VALUES (
                org_id,
                TG_TABLE_NAME,
                COALESCE(NEW.id, OLD.id),
                TG_OP::audit_action,
                old_record,
                new_record,
                COALESCE(NEW.updated_by, OLD.updated_by, auth.uid()),
                inet_client_addr(),
                current_setting('request.headers', true)::json->>'user-agent'
            );

            RETURN COALESCE(NEW, OLD);
        END;
        $$ LANGUAGE plpgsql SECURITY DEFINER;
      `

      await client.query(fixFunctionSQL)

      return NextResponse.json({
        success: true,
        message: '✅ Função create_audit_log corrigida com sucesso!'
      })

    } finally {
      client.release()
    }

  } catch (error) {
    console.error('❌ Erro ao corrigir função audit_log:', error)
    return NextResponse.json(
      {
        success: false,
        error: 'Erro ao corrigir função audit_log',
        message: error instanceof Error ? error.message : 'Erro desconhecido'
      },
      { status: 500 }
    )
  } finally {
    if (pool) {
      await pool.end()
    }
  }
}




