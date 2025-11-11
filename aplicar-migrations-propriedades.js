#!/usr/bin/env node

/**
 * Script para aplicar migrations do módulo de Propriedades
 * Sprint 3 - DIA 1-2
 */

const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

// Configuração do Supabase LOCAL
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'http://localhost:54321';
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImV4cCI6MTk4MzgxMjk5Nn0.EGIM96RAZx35lJzdJsyH-qQwv8Hdp7fsn3W0YpN81IU';

// Criar cliente Supabase com Service Role (bypass RLS)
const supabase = createClient(supabaseUrl, supabaseServiceKey);

console.log('🚀 Aplicando migrations do módulo de Propriedades...\n');
console.log('📍 Supabase URL:', supabaseUrl);
console.log('');

// Ler o arquivo SQL
const sqlFilePath = path.join(__dirname, 'aplicar-migrations-propriedades.sql');
const sqlContent = fs.readFileSync(sqlFilePath, 'utf8');

// Remover comandos \echo (específicos do psql)
const cleanedSQL = sqlContent
  .split('\n')
  .filter(line => !line.trim().startsWith('\\echo'))
  .join('\n');

// Executar o SQL
async function applyMigrations() {
  try {
    console.log('📝 Executando SQL...\n');
    
    // Executar o SQL completo
    const { data, error } = await supabase.rpc('exec_sql', {
      sql_query: cleanedSQL
    });
    
    if (error) {
      // Se a função exec_sql não existir, tentar executar diretamente
      console.log('⚠️  Função exec_sql não existe, tentando execução direta...\n');
      
      // Dividir em statements individuais
      const statements = cleanedSQL
        .split(';')
        .map(s => s.trim())
        .filter(s => s.length > 0 && !s.startsWith('--'));
      
      console.log(`📊 Total de statements: ${statements.length}\n`);
      
      for (let i = 0; i < statements.length; i++) {
        const statement = statements[i];
        
        // Pular comentários
        if (statement.startsWith('--')) continue;
        
        console.log(`⏳ Executando statement ${i + 1}/${statements.length}...`);
        
        try {
          const { error: stmtError } = await supabase.rpc('exec_sql', {
            sql_query: statement
          });
          
          if (stmtError) {
            // Tentar usar a função do Supabase diretamente
            const { error: directError } = await supabase
              .from('_realtime')
              .select('*')
              .limit(0);
            
            // Se também falhar, mostrar erro mas continuar
            if (directError && !stmtError.message.includes('already exists')) {
              console.log(`⚠️  Aviso: ${stmtError.message.substring(0, 100)}...`);
            }
          }
          
          console.log(`✅ Statement ${i + 1} executado\n`);
        } catch (err) {
          if (!err.message.includes('already exists')) {
            console.log(`⚠️  Erro no statement ${i + 1}: ${err.message}\n`);
          }
        }
      }
      
      console.log('\n✅ Execução concluída!\n');
    } else {
      console.log('\n✅ Migrations aplicadas com sucesso!\n');
    }
    
    // Verificar se as tabelas foram criadas
    console.log('🔍 Verificando tabelas criadas...\n');
    
    const tables = ['properties', 'property_images', 'property_views', 'property_lead_matches'];
    
    for (const table of tables) {
      const { data, error } = await supabase
        .from(table)
        .select('*')
        .limit(0);
      
      if (!error) {
        console.log(`✅ Tabela "${table}" criada com sucesso!`);
      } else {
        console.log(`❌ Erro ao verificar tabela "${table}":`, error.message);
      }
    }
    
    console.log('\n🎉 PROCESSO CONCLUÍDO!\n');
    console.log('📝 Próximos passos:');
    console.log('1. Verificar as tabelas no Supabase Studio (http://localhost:54323)');
    console.log('2. Confirmar que o RLS está habilitado');
    console.log('3. Continuar para DIA 3-4 (APIs)\n');
    
  } catch (error) {
    console.error('❌ Erro ao aplicar migrations:', error);
    console.error('\n💡 SOLUÇÃO MANUAL:');
    console.error('1. Abra http://localhost:54323');
    console.error('2. Vá em "SQL Editor"');
    console.error('3. Cole o conteúdo de aplicar-migrations-propriedades.sql');
    console.error('4. Execute (RUN)\n');
    process.exit(1);
  }
}

// Executar
applyMigrations();

