import { NextRequest, NextResponse } from 'next/server'
import { Pool } from 'pg'
import { readFileSync } from 'fs'
import { join } from 'path'

/**
 * API Route para criar todas as tabelas de AI Agents
 * Aplica a migração 022_create_ai_agents_table.sql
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
      const migrationPath = join(process.cwd(), 'supabase', 'migrations', '022_create_ai_agents_table.sql')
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
        
        // Dividir por ponto e vírgula final (não dentro de strings)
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
            
            // Log erro mas continua
            console.error(`❌ Erro no comando: ${cmdErr.message}`)
            console.error(`Comando: ${command.substring(0, 200)}...`)
          }
        }
      }

      // Verificar se as tabelas foram criadas
      const { rows: tables } = await client.query(`
        SELECT table_name 
        FROM information_schema.tables 
        WHERE table_schema = 'public' 
          AND table_name IN (
            'ai_agents',
            'ai_agent_channels',
            'ai_agent_trainings',
            'ai_agent_intentions',
            'ai_agent_integrations',
            'ai_agent_mcp_servers'
          )
        ORDER BY table_name;
      `)

      const createdTables = tables.map(t => t.table_name)
      const expectedTables = [
        'ai_agents',
        'ai_agent_channels',
        'ai_agent_trainings',
        'ai_agent_intentions',
        'ai_agent_integrations',
        'ai_agent_mcp_servers'
      ]

      const missingTables = expectedTables.filter(t => !createdTables.includes(t))

      if (missingTables.length > 0) {
        return NextResponse.json({
          success: false,
          message: 'Algumas tabelas não foram criadas',
          created: createdTables,
          missing: missingTables
        }, { status: 500 })
      }

      return NextResponse.json({
        success: true,
        message: '✅ Todas as tabelas de AI Agents criadas com sucesso!',
        tables: createdTables
      })

    } finally {
      client.release()
    }

  } catch (error) {
    console.error('❌ Erro ao criar tabelas de AI Agents:', error)
    return NextResponse.json(
      {
        success: false,
        error: 'Erro ao criar tabelas de AI Agents',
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

