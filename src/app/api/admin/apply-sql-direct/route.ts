import { NextRequest, NextResponse } from 'next/server'
import { Pool } from 'pg'
import { readFileSync } from 'fs'
import { join } from 'path'

/**
 * Aplica SQL diretamente do arquivo
 */
export const runtime = 'nodejs'

export async function POST() {
  const dbUrl = process.env.DATABASE_URL || 'postgresql://postgres:postgres@127.0.0.1:54322/postgres'
  const pool = new Pool({ connectionString: dbUrl })
  const client = await pool.connect()

  try {
    console.log('📋 [SQL_DIRECT] Lendo arquivo SQL...')
    
    // Ler arquivo SQL
    const sqlFilePath = join(process.cwd(), 'fix-lead-trigger-DEFINITIVE.sql')
    const sql = readFileSync(sqlFilePath, 'utf-8')
    
    console.log('📋 [SQL_DIRECT] Aplicando SQL no banco...')
    
    // Executar SQL
    await client.query(sql)
    
    console.log('✅ [SQL_DIRECT] SQL aplicado com sucesso!')
    
    // Verificar se foi criado
    const { rows: triggerCheck } = await client.query(`
      SELECT tgname, tgenabled, pg_get_triggerdef(oid) as definition
      FROM pg_trigger 
      WHERE tgname = 'auto_create_lead_from_message_trigger';
    `)
    
    // Verificar políticas RLS
    const { rows: policies } = await client.query(`
      SELECT policyname, cmd
      FROM pg_policies
      WHERE tablename = 'leads';
    `)

    return NextResponse.json({
      success: true,
      message: '✅ SQL aplicado com sucesso!',
      trigger: {
        exists: triggerCheck.length > 0,
        enabled: triggerCheck[0]?.tgenabled || null,
        definition: triggerCheck[0]?.definition || null
      },
      rlsPolicies: policies.map(p => p.policyname),
      conclusion: triggerCheck.length > 0 && triggerCheck[0]?.tgenabled === 'O'
        ? '✅✅✅ TRIGGER ATIVO E FUNCIONANDO!'
        : '❌ Trigger não foi criado corretamente'
    })

  } catch (error: any) {
    console.error('❌ [SQL_DIRECT] Erro:', error)
    return NextResponse.json(
      {
        success: false,
        error: error?.message || String(error),
        code: error?.code,
        detail: error?.detail,
        hint: error?.hint,
        position: error?.position
      },
      { status: 500 }
    )
  } finally {
    client.release()
  }
}




