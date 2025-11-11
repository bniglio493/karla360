#!/usr/bin/env node

/**
 * Script para verificar status do RLS (Row Level Security) no banco
 * 
 * Este script verifica quais tabelas têm RLS habilitado e quais políticas existem
 * 
 * Como usar:
 * 1. Configurar SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY no .env.local
 * 2. Executar: node scripts/check-rls-status.js
 */

const { createClient } = require('@supabase/supabase-js')
require('dotenv').config({ path: '.env.local' })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ Erro: SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY devem estar configurados')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseServiceKey)

async function checkRLSStatus() {
  console.log('\n🔒 Verificando status do RLS (Row Level Security)...\n')
  
  try {
    // Buscar todas as tabelas do schema public
    const { data: tables, error: tablesError } = await supabase
      .from('information_schema.tables')
      .select('table_name')
      .eq('table_schema', 'public')
      .eq('table_type', 'BASE TABLE')
    
    if (tablesError) {
      // Tentar query direta no PostgreSQL
      const { data, error } = await supabase.rpc('exec_sql', {
        query: `
          SELECT 
            schemaname,
            tablename,
            rowsecurity as rls_enabled
          FROM pg_tables 
          WHERE schemaname = 'public'
          ORDER BY tablename;
        `
      })
      
      if (error) {
        console.error('❌ Erro ao buscar tabelas:', error.message)
        return
      }
      
      console.log('📊 Status do RLS por Tabela:\n')
      console.log('┌─────────────────────────────────┬──────────────┐')
      console.log('│ Tabela                           │ RLS Enabled  │')
      console.log('├─────────────────────────────────┼──────────────┤')
      
      // Mapear tabelas críticas esperadas
      const criticalTables = [
        'organizations', 'users', 'memberships', 'contacts', 'leads', 
        'properties', 'messages', 'tasks', 'subscriptions', 'conversations',
        'ai_agents', 'leadership_groups'
      ]
      
      if (data && Array.isArray(data) && data.length > 0) {
        data.forEach(row => {
          const status = row.rls_enabled ? '✅ SIM' : '❌ NÃO'
          const tableName = row.tablename.padEnd(31)
          console.log(`│ ${tableName} │ ${status.padEnd(12)} │`)
        })
      } else {
        console.log('│ Nenhuma tabela encontrada        │              │')
      }
      
      console.log('└─────────────────────────────────┴──────────────┘\n')
      
      // Buscar políticas RLS
      console.log('📋 Verificando políticas RLS...\n')
      
      const { data: policies, error: policiesError } = await supabase.rpc('exec_sql', {
        query: `
          SELECT 
            schemaname,
            tablename,
            policyname,
            permissive,
            roles,
            cmd,
            qual,
            with_check
          FROM pg_policies
          WHERE schemaname = 'public'
          ORDER BY tablename, policyname;
        `
      })
      
      if (policiesError) {
        console.warn('⚠️  Não foi possível buscar políticas RLS:', policiesError.message)
      } else if (policies && policies.length > 0) {
        console.log(`✅ Encontradas ${policies.length} políticas RLS\n`)
        
        // Agrupar por tabela
        const policiesByTable = {}
        policies.forEach(policy => {
          if (!policiesByTable[policy.tablename]) {
            policiesByTable[policy.tablename] = []
          }
          policiesByTable[policy.tablename].push(policy)
        })
        
        Object.entries(policiesByTable).forEach(([table, tablePolicies]) => {
          console.log(`📌 ${table}:`)
          tablePolicies.forEach(p => {
            console.log(`   - ${p.policyname} (${p.cmd})`)
          })
          console.log('')
        })
      } else {
        console.log('⚠️  Nenhuma política RLS encontrada\n')
      }
      
    } else {
      console.log('✅ Tabelas encontradas:', tables.length)
    }
    
  } catch (error) {
    console.error('❌ Erro ao verificar RLS:', error.message)
    console.error('\n💡 Dica: Verifique se SUPABASE_SERVICE_ROLE_KEY está configurada')
  }
}

checkRLSStatus()

