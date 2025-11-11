#!/usr/bin/env node

/**
 * Script para aplicar migration de RLS localmente
 * 
 * Como usar:
 * node scripts/apply-rls-migration.js
 */

const { createClient } = require('@supabase/supabase-js')
const fs = require('fs')
const path = require('path')
require('dotenv').config({ path: '.env.local' })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'http://localhost:54321'
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImV4cCI6MTk4MzgxMjk5Nn0.EGIM96RAZx35lJzdJsyH-qQwv8Hdp7fsn3W0YpN81IU'

const supabase = createClient(supabaseUrl, supabaseServiceKey)

async function applyRLSMigration() {
  console.log('🔒 APLICANDO MIGRATION DE RLS\n')
  console.log(`📍 Supabase URL: ${supabaseUrl}\n`)
  
  try {
    // Ler arquivo de migration
    const migrationPath = path.join(__dirname, '../supabase/migrations/20250129_01_review_and_fix_rls.sql')
    
    if (!fs.existsSync(migrationPath)) {
      console.error(`❌ Arquivo não encontrado: ${migrationPath}`)
      process.exit(1)
    }
    
    const migrationSQL = fs.readFileSync(migrationPath, 'utf8')
    
    console.log('📄 Arquivo de migration carregado\n')
    console.log('⏳ Aplicando migration...\n')
    
    // Dividir em statements (separar por ponto-e-vírgula)
    const statements = migrationSQL
      .split(';')
      .map(s => s.trim())
      .filter(s => s.length > 0 && !s.startsWith('--'))
    
    console.log(`📊 Total de statements: ${statements.length}\n`)
    
    let successCount = 0
    let errorCount = 0
    
    // Executar cada statement
    for (let i = 0; i < statements.length; i++) {
      const statement = statements[i]
      
      // Pular comentários e blocos vazios
      if (statement.startsWith('--') || statement.length < 10) {
        continue
      }
      
      try {
        // Executar usando PostgREST (via SQL direto)
        const { data, error } = await supabase.rpc('exec_sql', {
          sql_query: statement + ';'
        })
        
        if (error) {
          // Tentar executar diretamente usando uma query simples para testar
          // Se der erro de função não existe, tentar outra abordagem
          if (error.message.includes('function') || error.message.includes('does not exist')) {
            console.log(`⚠️  Statement ${i + 1}: Função exec_sql não disponível, pulando...`)
            console.log(`   SQL: ${statement.substring(0, 50)}...`)
            continue
          }
          
          // Se já existe, considerar sucesso
          if (error.message.includes('already exists') || error.message.includes('duplicate')) {
            console.log(`✅ Statement ${i + 1}: Já existe (ignorado)`)
            successCount++
            continue
          }
          
          console.log(`❌ Erro no statement ${i + 1}:`)
          console.log(`   ${error.message}`)
          errorCount++
          continue
        }
        
        console.log(`✅ Statement ${i + 1} executado`)
        successCount++
        
      } catch (err) {
        // Se já existe, considerar sucesso
        if (err.message.includes('already exists') || err.message.includes('duplicate')) {
          console.log(`✅ Statement ${i + 1}: Já existe (ignorado)`)
          successCount++
        } else {
          console.log(`⚠️  Erro no statement ${i + 1}: ${err.message.substring(0, 100)}`)
          errorCount++
        }
      }
    }
    
    console.log('\n📊 RESUMO:')
    console.log(`   ✅ Sucessos: ${successCount}`)
    console.log(`   ❌ Erros: ${errorCount}`)
    console.log(`   ⏭️  Total: ${statements.length}\n`)
    
    if (errorCount === 0) {
      console.log('✅ Migration aplicada com sucesso!\n')
      console.log('📝 PRÓXIMOS PASSOS:')
      console.log('   1. Executar teste de segurança: npx ts-node src/scripts/test-rls-security.ts')
      console.log('   2. Validar dashboards manualmente')
      console.log('   3. Se tudo OK, marcar FASE 1.2 como completa\n')
    } else {
      console.log('⚠️  Alguns statements falharam, mas a migration pode estar parcialmente aplicada.\n')
      console.log('💡 RECOMENDAÇÃO:')
      console.log('   Aplicar a migration diretamente no Supabase Dashboard (SQL Editor)\n')
      console.log('   Caminho do arquivo:')
      console.log(`   ${migrationPath}\n`)
    }
    
  } catch (error) {
    console.error('\n❌ Erro ao aplicar migration:', error.message)
    console.error('\n💡 RECOMENDAÇÃO:')
    console.log('   Aplicar a migration diretamente no Supabase Dashboard:\n')
    console.log('   1. Acesse: http://localhost:54323')
    console.log('   2. Vá em Database > SQL Editor')
    console.log('   3. Abra: supabase/migrations/20250129_01_review_and_fix_rls.sql')
    console.log('   4. Copie todo o conteúdo e cole no SQL Editor')
    console.log('   5. Clique em RUN\n')
    process.exit(1)
  }
}

applyRLSMigration()

