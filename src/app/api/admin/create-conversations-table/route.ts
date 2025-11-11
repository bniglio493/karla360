import { NextRequest, NextResponse } from 'next/server'
import { Pool } from 'pg'
import { readFileSync } from 'fs'
import { join } from 'path'

/**
 * API Route para criar tabela conversations e adicionar colunas extras
 * Aplica a migração 035_fix_ai_agents_inbox.sql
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
      // Ler o arquivo de migração
      const migrationPath = join(process.cwd(), 'supabase', 'migrations', '035_fix_ai_agents_inbox.sql')
      let migrationSQL: string
      
      try {
        migrationSQL = readFileSync(migrationPath, 'utf-8')
      } catch (fileError) {
        throw new Error(`Não foi possível ler o arquivo de migração: ${migrationPath}`)
      }

      // Executar o SQL completo de uma vez (mais confiável)
      try {
        await client.query(migrationSQL)
      } catch (err: any) {
        // Se der erro, tentar executar comando por comando
        console.log('⚠️  Erro ao executar SQL completo, tentando comando por comando...')
        
        // Remover comentários e separar comandos
        const cleanSQL = migrationSQL
          .replace(/--.*$/gm, '') // Remove comentários de linha
          .replace(/\/\*[\s\S]*?\*\//g, '') // Remove comentários de bloco
        
        // Dividir por ponto e vírgula final
        const commands = cleanSQL
          .split(';')
          .map(cmd => cmd.trim())
          .filter(cmd => cmd.length > 0)

        for (const command of commands) {
          try {
            await client.query(command + ';')
          } catch (cmdErr: any) {
            // Ignorar apenas erros de "já existe"
            if (
              cmdErr.message?.includes('already exists') ||
              cmdErr.message?.includes('duplicate') ||
              cmdErr.code === '42P07' ||
              cmdErr.code === '42710' ||
              cmdErr.code === '42723'
            ) {
              continue
            }
            
            console.error(`❌ Erro no comando: ${cmdErr.message}`)
            console.error(`Comando: ${command.substring(0, 200)}...`)
          }
        }
      }

      // Verificar se a tabela foi criada
      const { rows: tables } = await client.query(`
        SELECT table_name 
        FROM information_schema.tables 
        WHERE table_schema = 'public' 
          AND table_name = 'conversations';
      `)

      // Verificar colunas em messages
      const { rows: messageColumns } = await client.query(`
        SELECT column_name
        FROM information_schema.columns 
        WHERE table_name = 'messages' 
          AND column_name IN ('agent_id', 'escalation_reason', 'transfer_timestamp');
      `)

      // Verificar colunas em ai_agent_channels
      const { rows: channelColumns } = await client.query(`
        SELECT column_name
        FROM information_schema.columns 
        WHERE table_name = 'ai_agent_channels' 
          AND column_name IN ('is_processing', 'last_activity', 'processing_stats');
      `)

      if (tables.length === 0) {
        return NextResponse.json({
          success: false,
          message: 'Tabela conversations não foi criada',
          created: {
            conversations: false,
            messageColumns: messageColumns.map(c => c.column_name),
            channelColumns: channelColumns.map(c => c.column_name)
          }
        }, { status: 500 })
      }

      return NextResponse.json({
        success: true,
        message: '✅ Tabela conversations e colunas extras criadas com sucesso!',
        created: {
          conversations: true,
          messageColumns: messageColumns.map(c => c.column_name),
          channelColumns: channelColumns.map(c => c.column_name)
        }
      })

    } finally {
      client.release()
    }

  } catch (error) {
    console.error('❌ Erro ao criar tabela conversations:', error)
    return NextResponse.json(
      {
        success: false,
        error: 'Erro ao criar tabela conversations',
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




