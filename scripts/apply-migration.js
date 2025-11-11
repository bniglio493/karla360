#!/usr/bin/env node

/**
 * Script para aplicar a migration insert_message_safe no banco local
 */

const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

// Configuração do Supabase local
const SUPABASE_URL = 'http://127.0.0.1:54321';
const SUPABASE_SERVICE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImV4cCI6MTk4MzgxMjk5Nn0.EGIM96RAZx35lJzdJsyH-qQwv8Hdp7fsn3W0YpN81IU';

async function applyMigration() {
  try {
    console.log('🔧 Conectando ao Supabase local...');
    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);

    // Ler o arquivo SQL
    const sqlPath = path.join(__dirname, '..', 'apply-migration.sql');
    const sql = fs.readFileSync(sqlPath, 'utf8');

    console.log('📝 Aplicando migration...');
    
    // Executar SQL via RPC (precisamos criar uma função temporária ou usar exec direto)
    // Vamos dividir em comandos SQL individuais
    const commands = sql
      .split(';')
      .map(cmd => cmd.trim())
      .filter(cmd => cmd.length > 0 && !cmd.startsWith('--'));

    // Executar cada comando
    for (const command of commands) {
      if (command.length > 10) { // Ignorar comandos muito pequenos
        try {
          // Usar rpc para executar SQL direto
          const { data, error } = await supabase.rpc('exec_sql', { 
            sql: command + ';' 
          });
          
          if (error && !error.message.includes('does not exist') && !error.message.includes('already exists')) {
            console.warn('⚠️  Aviso ao executar comando:', error.message);
          }
        } catch (err) {
          // Se rpc não existir, tentar via fetch direto
          try {
            const response = await fetch(`${SUPABASE_URL}/rest/v1/rpc/exec_sql`, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'apikey': SUPABASE_SERVICE_KEY,
                'Authorization': `Bearer ${SUPABASE_SERVICE_KEY}`
              },
              body: JSON.stringify({ sql: command + ';' })
            });
            
            if (!response.ok) {
              console.warn('⚠️  Aviso ao executar comando via fetch');
            }
          } catch (fetchErr) {
            // Fallback: usar migration file diretamente
            console.log('📦 Usando método alternativo: movendo para migrations...');
            break;
          }
        }
      }
    }

    // Método alternativo: mover para migrations e usar reset
    console.log('📦 Copiando para pasta de migrations...');
    const migrationPath = path.join(__dirname, '..', 'supabase', 'migrations', '20251106003219_fix_insert_message_safe.sql');
    fs.writeFileSync(migrationPath, sql);
    
    console.log('✅ Migration criada em:', migrationPath);
    console.log('🔄 Aplicando migration via Supabase CLI...');
    
    // Executar via CLI
    const { exec } = require('child_process');
    
    exec('npx supabase db reset', { cwd: path.join(__dirname, '..') }, (error, stdout, stderr) => {
      if (error) {
        console.error('❌ Erro ao aplicar migration:', error);
        console.log('\n📋 Execute manualmente:');
        console.log('   npx supabase db reset');
        return;
      }
      
      console.log('✅ Migration aplicada com sucesso!');
      console.log(stdout);
    });

  } catch (error) {
    console.error('❌ Erro ao aplicar migration:', error);
    console.log('\n📋 Migration precisa ser aplicada manualmente.');
    console.log('   Copie o conteúdo de apply-migration.sql e execute no Supabase Studio');
    console.log('   ou execute: npx supabase db reset');
  }
}

applyMigration();

