import { NextRequest, NextResponse } from 'next/server'
import { Pool } from 'pg'
import { readFileSync } from 'fs'
import { join } from 'path'

/**
 * API Route para adicionar coluna updated_by à tabela ai_agent_channels
 */
export async function POST(request: NextRequest) {
  try {
    const dbUrl = process.env.DATABASE_URL || 'postgresql://postgres:postgres@127.0.0.1:54322/postgres'
    const pool = new Pool({
      connectionString: dbUrl,
    })

    const client = await pool.connect()
    
    try {
      // Verificar se coluna já existe
      const { rows: columns } = await client.query(`
        SELECT column_name 
        FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'ai_agent_channels' 
        AND column_name = 'updated_by';
      `)

      if (columns.length > 0) {
        return NextResponse.json({
          success: true,
          message: '✅ Coluna updated_by já existe!',
          alreadyExists: true
        })
      }

      // Aplicar migração
      const migrationSQL = `
        -- Add updated_by column to ai_agent_channels table
        ALTER TABLE ai_agent_channels 
        ADD COLUMN updated_by UUID NOT NULL DEFAULT '00000000-0000-0000-0000-000000000000';

        -- Update existing records to use created_by as updated_by
        UPDATE ai_agent_channels 
        SET updated_by = created_by 
        WHERE updated_by = '00000000-0000-0000-0000-000000000000';

        -- Make updated_by NOT NULL without default
        ALTER TABLE ai_agent_channels 
        ALTER COLUMN updated_by SET NOT NULL,
        ALTER COLUMN updated_by DROP DEFAULT;
      `

      await client.query(migrationSQL)

      return NextResponse.json({
        success: true,
        message: '✅ Coluna updated_by adicionada com sucesso!'
      })

    } finally {
      client.release()
    }
  } catch (error) {
    console.error('❌ Erro ao adicionar coluna updated_by:', error)
    return NextResponse.json(
      {
        error: 'Erro ao adicionar coluna updated_by',
        message: error instanceof Error ? error.message : 'Erro desconhecido'
      },
      { status: 500 }
    )
  }
}




