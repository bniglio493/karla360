import { NextRequest, NextResponse } from 'next/server'
import { Pool } from 'pg'

export async function GET() {
  try {
    const dbUrl = process.env.DATABASE_URL || 'postgresql://postgres:postgres@127.0.0.1:54322/postgres'
    const pool = new Pool({ connectionString: dbUrl })
    const client = await pool.connect()

    try {
      // Listar todos os triggers na tabela messages
      const { rows: triggers } = await client.query(`
        SELECT 
          tgname as trigger_name,
          tgenabled as enabled,
          pg_get_triggerdef(oid) as definition
        FROM pg_trigger 
        WHERE tgrelid = 'messages'::regclass
        AND tgisinternal = false
        ORDER BY tgname;
      `)

      // Listar constraints na tabela messages
      const { rows: constraints } = await client.query(`
        SELECT 
          conname as constraint_name,
          contype as constraint_type,
          pg_get_constraintdef(oid) as definition
        FROM pg_constraint
        WHERE conrelid = 'messages'::regclass
        ORDER BY conname;
      `)

      // Verificar tipos ENUM relacionados
      const { rows: enums } = await client.query(`
        SELECT 
          t.typname as enum_name,
          array_agg(e.enumlabel ORDER BY e.enumsortorder) as enum_values
        FROM pg_type t 
        JOIN pg_enum e ON t.oid = e.enumtypid  
        WHERE t.typname IN ('message_channel', 'channel_type')
        GROUP BY t.typname
        ORDER BY t.typname;
      `)

      return NextResponse.json({
        success: true,
        triggers: triggers || [],
        constraints: constraints || [],
        enums: enums || [],
        summary: {
          totalTriggers: triggers.length,
          totalConstraints: constraints.length,
          totalEnums: enums.length
        }
      })
    } finally {
      client.release()
    }
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        error: error?.message || String(error)
      },
      { status: 500 }
    )
  }
}




