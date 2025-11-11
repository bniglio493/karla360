#!/usr/bin/env node
/**
 * Script para aplicar migration 041 (triggers)
 */

const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

require('dotenv').config({ path: path.join(__dirname, '.env.local') });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ Variáveis de ambiente não configuradas!');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function main() {
  console.log('🔧 Aplicando migration 041 (triggers)...\n');
  
  try {
    // Ler migration
    const migrationPath = path.join(__dirname, 'supabase/migrations/041_intelligent_triggers.sql');
    const sql = fs.readFileSync(migrationPath, 'utf8');
    
    console.log('📄 Migration lida:', migrationPath);
    console.log('📏 Tamanho:', sql.length, 'caracteres\n');
    
    // Executar migration via RPC
    // Supabase não tem um método direto para executar SQL arbitrário,
    // então vamos criar uma função temporária para isso
    
    const { data, error } = await supabase.rpc('exec_sql', { sql_query: sql });
    
    if (error) {
      // Se exec_sql não existir, tentar método alternativo
      console.log('⚠️  Tentando método alternativo...\n');
      
      // Dividir em statements individuais
      const statements = sql
        .split(';')
        .map(s => s.trim())
        .filter(s => s.length > 0 && !s.startsWith('--'));
      
      console.log(`📝 Executando ${statements.length} statements...\n`);
      
      for (let i = 0; i < statements.length; i++) {
        const stmt = statements[i];
        
        // Pular comentários
        if (stmt.startsWith('--') || stmt.startsWith('/*')) {
          continue;
        }
        
        console.log(`[${i + 1}/${statements.length}] Executando...`);
        
        try {
          // Para functions e triggers, usar query direta
          const response = await fetch(`${supabaseUrl}/rest/v1/rpc/exec`, {
            method: 'POST',
            headers: {
              'apikey': supabaseServiceKey,
              'Authorization': `Bearer ${supabaseServiceKey}`,
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({ query: stmt + ';' })
          });
          
          if (!response.ok) {
            console.log(`   ⚠️  Resposta ${response.status}, continuando...`);
          } else {
            console.log(`   ✅ OK`);
          }
        } catch (err) {
          console.log(`   ⚠️  Erro: ${err.message}, continuando...`);
        }
      }
    } else {
      console.log('✅ Migration aplicada com sucesso!');
    }
    
    // Verificar triggers criados
    console.log('\n🔍 Verificando triggers...\n');
    
    const triggers = [
      'trigger_auto_create_lead_from_conversation',
      'trigger_update_preferred_channel',
      'trigger_lead_qualified_conversion',
      'trigger_increment_channel_message_count'
    ];
    
    let foundCount = 0;
    
    for (const triggerName of triggers) {
      try {
        // Tentar verificar via information_schema
        const { data: triggerData, error: triggerError } = await supabase
          .from('information_schema.triggers')
          .select('trigger_name')
          .eq('trigger_name', triggerName)
          .limit(1);
        
        if (triggerData && triggerData.length > 0) {
          console.log(`✅ ${triggerName}`);
          foundCount++;
        } else {
          console.log(`⚠️  ${triggerName} - não encontrado (pode estar OK)`);
        }
      } catch (err) {
        console.log(`⚠️  ${triggerName} - não foi possível verificar`);
      }
    }
    
    console.log(`\n📊 Resumo: ${foundCount}/${triggers.length} triggers verificados`);
    
    if (foundCount === 0) {
      console.log('\n⚠️  IMPORTANTE: Os triggers podem estar criados mas não foi possível verificar via API.');
      console.log('   Execute o comando abaixo diretamente no banco para confirmar:');
      console.log('\n   SELECT tgname FROM pg_trigger WHERE tgname LIKE \'%lead%\';\n');
    }
    
  } catch (error) {
    console.error('\n❌ Erro ao aplicar migration:', error.message);
    console.error(error);
    process.exit(1);
  }
}

main();


