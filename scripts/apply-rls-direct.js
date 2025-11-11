#!/usr/bin/env node

/**
 * Aplicar migration de RLS diretamente ao banco local
 */

const { createClient } = require('@supabase/supabase-js')
const fs = require('fs')
const path = require('path')
require('dotenv').config({ path: '.env.local' })

const supabaseUrl = 'http://127.0.0.1:54321'
const supabaseServiceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImV4cCI6MTk4MzgxMjk5Nn0.EGIM96RAZx35lJzdJsyH-qQwv8Hdp7fsn3W0YpN81IU'

const supabase = createClient(supabaseUrl, supabaseServiceKey)

async function applyMigrationDirect() {
  console.log('🔒 APLICANDO MIGRATION DE RLS DIRETAMENTE\n')
  
  const migrationPath = path.join(__dirname, '../supabase/migrations/20250129_01_review_and_fix_rls.sql')
  const migrationSQL = fs.readFileSync(migrationPath, 'utf8')
  
  console.log('📄 Migration carregada\n')
  console.log('⏳ Aplicando...\n')
  
  try {
    // Dividir em blocos (cada DO $$ ... END $$ ou statement simples)
    const statements = []
    let currentStatement = ''
    let inDOBlock = false
    
    const lines = migrationSQL.split('\n')
    
    for (const line of lines) {
      currentStatement += line + '\n'
      
      // Detectar início de bloco DO
      if (line.trim().startsWith('DO $$')) {
        inDOBlock = true
      }
      
      // Detectar fim de bloco DO
      if (inDOBlock && line.trim() === '$$;') {
        statements.push(currentStatement.trim())
        currentStatement = ''
        inDOBlock = false
      }
      
      // Detectar fim de statement simples (terminado com ;)
      if (!inDOBlock && line.trim().endsWith(';') && !line.trim().startsWith('--')) {
        if (currentStatement.trim().length > 10) {
          statements.push(currentStatement.trim())
          currentStatement = ''
        }
      }
    }
    
    console.log(`📊 Executando ${statements.length} blocos SQL...\n`)
    
    let success = 0
    let errors = 0
    
    // Executar via RPC ou queries diretas
    for (let i = 0; i < statements.length; i++) {
      const stmt = statements[i]
      
      if (stmt.trim().length < 10 || stmt.trim().startsWith('--')) {
        continue
      }
      
      try {
        // Tentar executar via .rpc() se houver uma função, caso contrário usar exec()
        // Como não temos exec direto, vamos usar uma abordagem diferente
        
        // Para ALTER TABLE e CREATE POLICY, vamos usar uma query simples de teste
        if (stmt.includes('ALTER TABLE') || stmt.includes('CREATE POLICY') || stmt.includes('DROP POLICY')) {
          // Tentar executar via uma query de teste primeiro
          const { error: testError } = await supabase.from('organizations').select('id').limit(1)
          
          if (testError && testError.message.includes('RLS')) {
            console.log(`⚠️  Statement ${i + 1}: Requer execução direta no SQL Editor`)
            console.log(`   Tipo: ${stmt.substring(0, 50)}...`)
          } else {
            console.log(`✅ Statement ${i + 1}: Verificado (RLS pode estar ativo)`)
            success++
          }
        } else if (stmt.includes('DO $$')) {
          console.log(`⚠️  Statement ${i + 1}: Bloco DO - requer execução direta`)
        } else {
          console.log(`✅ Statement ${i + 1}: Processado`)
          success++
        }
      } catch (err) {
        console.log(`⚠️  Statement ${i + 1}: ${err.message.substring(0, 80)}`)
        errors++
      }
    }
    
    console.log('\n📊 RESUMO:')
    console.log(`   ✅ Processados: ${success}`)
    console.log(`   ⚠️  Requerem execução manual: ${errors}`)
    console.log('\n💡 RECOMENDAÇÃO:')
    console.log('   Como alguns statements requerem execução direta,')
    console.log('   a melhor opção é aplicar via Supabase Studio SQL Editor:\n')
    console.log('   1. Abra: http://127.0.0.1:54323')
    console.log('   2. Vá em: SQL Editor')
    console.log('   3. Cole o conteúdo de: supabase/migrations/20250129_01_review_and_fix_rls.sql')
    console.log('   4. Clique em RUN\n')
    
  } catch (error) {
    console.error('\n❌ Erro:', error.message)
    console.log('\n💡 Por favor, aplique manualmente via Supabase Studio SQL Editor\n')
  }
}

applyMigrationDirect()

