import { NextRequest, NextResponse } from 'next/server'
import { Pool } from 'pg'
import { readFileSync } from 'fs'
import { join } from 'path'

/**
 * API Route para aplicar o trigger V2 do zero
 * NÃO mexe em nenhum outro lugar do sistema
 */
export async function POST() {
  try {
    const dbUrl = process.env.DATABASE_URL || 'postgresql://postgres:postgres@127.0.0.1:54322/postgres'
    const pool = new Pool({ connectionString: dbUrl })
    const client = await pool.connect()

    try {
      // Ler migration SQL
      const migrationPath = join(process.cwd(), 'supabase/migrations/036_create_lead_trigger_v2.sql')
      const sql = readFileSync(migrationPath, 'utf-8')

      console.log('📝 [APPLY_V2] Aplicando migration 036_create_lead_trigger_v2.sql...')
      await client.query(sql)

      // Verificar se foi aplicado
      const { rows: functionRows } = await client.query(`
        SELECT proname, prosecdef as has_security_definer
        FROM pg_proc 
        WHERE proname = 'auto_create_lead_from_message_v2';
      `)

      const { rows: triggerRows } = await client.query(`
        SELECT tgname, tgenabled, pg_get_triggerdef(oid) as definition
        FROM pg_trigger 
        WHERE tgname = 'auto_create_lead_from_message_v2_trigger';
      `)

      return NextResponse.json({
        success: true,
        message: '✅ Trigger V2 aplicado com sucesso!',
        function: {
          exists: functionRows.length > 0,
          hasSecurityDefiner: functionRows[0]?.has_security_definer || false
        },
        trigger: {
          exists: triggerRows.length > 0,
          enabled: triggerRows[0]?.tgenabled || null,
          hasWhen: triggerRows[0]?.definition?.includes('WHEN') || false
        }
      })

    } finally {
      client.release()
    }
  } catch (error: any) {
    console.error('❌ [APPLY_V2] Erro:', error)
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




