import { NextRequest, NextResponse } from 'next/server'
import { Pool } from 'pg'

/**
 * Verificar status do Trigger V2
 */
export const runtime = 'nodejs'

export async function GET() {
  try {
    const dbUrl = process.env.DATABASE_URL || 'postgresql://postgres:postgres@127.0.0.1:54322/postgres'
    const pool = new Pool({ connectionString: dbUrl })
    const client = await pool.connect()

    try {
      // Verificar função V2
      const { rows: functionRows } = await client.query(`
        SELECT 
          proname,
          prosecdef as has_security_definer,
          prosrc as source_code
        FROM pg_proc 
        WHERE proname = 'auto_create_lead_from_message_v2';
      `)

      // Verificar trigger V2
      const { rows: triggerRows } = await client.query(`
        SELECT 
          tgname,
          tgenabled,
          pg_get_triggerdef(oid) as definition
        FROM pg_trigger 
        WHERE tgname = 'auto_create_lead_from_message_v2_trigger';
      `)

      // Verificar trigger antigo (se ainda existe)
      const { rows: oldTriggerRows } = await client.query(`
        SELECT tgname, tgenabled
        FROM pg_trigger 
        WHERE tgname = 'auto_create_lead_from_message_trigger';
      `)

      return NextResponse.json({
        success: true,
        functionV2: {
          exists: functionRows.length > 0,
          hasSecurityDefiner: functionRows[0]?.has_security_definer || false,
          hasSource: functionRows[0]?.source_code ? functionRows[0].source_code.length > 0 : false
        },
        triggerV2: {
          exists: triggerRows.length > 0,
          enabled: triggerRows[0]?.tgenabled || null,
          hasWhen: triggerRows[0]?.definition?.includes('WHEN') || false,
          definition: triggerRows[0]?.definition || null
        },
        oldTrigger: {
          exists: oldTriggerRows.length > 0,
          enabled: oldTriggerRows[0]?.tgenabled || null
        },
        conclusion: triggerRows.length > 0 && triggerRows[0]?.tgenabled === 'O'
          ? '✅ Trigger V2 está ativo e habilitado!'
          : '❌ Trigger V2 NÃO está ativo!'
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




