import { NextRequest, NextResponse } from 'next/server'
import { Pool } from 'pg'
import { readFileSync } from 'fs'
import { join } from 'path'

/**
 * Aplicar correção SQL diretamente do arquivo
 */
export async function POST() {
  try {
    const dbUrl = process.env.DATABASE_URL || 'postgresql://postgres:postgres@127.0.0.1:54322/postgres'
    const pool = new Pool({ connectionString: dbUrl })
    const client = await pool.connect()

    try {
      // Ler arquivo SQL
      const sqlPath = join(process.cwd(), 'fix-lead-trigger-now.sql')
      const sql = readFileSync(sqlPath, 'utf-8')

      console.log('📝 Aplicando SQL do arquivo fix-lead-trigger-now.sql...')
      await client.query(sql)

      // Verificar se foi aplicado
      const { rows: triggerRows } = await client.query(`
        SELECT tgname, tgenabled, pg_get_triggerdef(oid) as definition
        FROM pg_trigger 
        WHERE tgname = 'auto_create_lead_from_message_trigger';
      `)

      return NextResponse.json({
        success: true,
        message: '✅ SQL aplicado com sucesso do arquivo fix-lead-trigger-now.sql!',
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




