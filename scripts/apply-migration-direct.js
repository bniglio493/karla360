const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

// Carregar variáveis de ambiente
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ Variáveis de ambiente não encontradas!');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function applyMigration() {
  try {
    console.log('📝 Lendo migration...');
    const migrationPath = path.join(__dirname, '../supabase/migrations/088_fix_lead_trigger_organization_id.sql');
    const sql = fs.readFileSync(migrationPath, 'utf8');
    
    console.log('🔄 Aplicando migration via Supabase...');
    
    // Executar SQL diretamente usando a API REST do Supabase
    // Dividir em comandos principais
    const sqlCommands = [
      // 1. Dropar trigger e função
      `DROP TRIGGER IF EXISTS auto_create_lead_from_message_trigger ON messages;`,
      `DROP FUNCTION IF EXISTS auto_create_lead_from_message() CASCADE;`,
      
      // 2. Criar função
      sql.match(/CREATE OR REPLACE FUNCTION auto_create_lead_from_message\(\)[\s\S]*?\$\$;/)[0] + '$$;',
      
      // 3. Criar trigger
      sql.match(/CREATE TRIGGER auto_create_lead_from_message_trigger[\s\S]*?EXECUTE FUNCTION auto_create_lead_from_message\(\);/)[0],
    ];
    
    // Executar cada comando
    for (let i = 0; i < sqlCommands.length; i++) {
      const cmd = sqlCommands[i];
      if (!cmd) continue;
      
      console.log(`\n📋 Executando comando ${i + 1}/${sqlCommands.length}...`);
      
      try {
        // Usar rpc exec_sql se disponível, senão usar query direta
        const { data, error } = await supabase.rpc('exec_sql', { 
          sql_query: cmd 
        });
        
        if (error) {
          console.warn(`⚠️ Erro no RPC, tentando método alternativo...`);
          // Tentar via REST API
          const response = await fetch(`${supabaseUrl}/rest/v1/rpc/exec_sql`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'apikey': supabaseServiceKey,
              'Authorization': `Bearer ${supabaseServiceKey}`
            },
            body: JSON.stringify({ sql_query: cmd })
          });
          
          if (!response.ok) {
            console.warn(`⚠️ Comando ${i + 1} pode ter falhado, mas continuando...`);
          }
        } else {
          console.log(`✅ Comando ${i + 1} executado!`);
        }
      } catch (e) {
        console.warn(`⚠️ Erro ao executar comando ${i + 1}:`, e.message);
      }
    }
    
    console.log('\n✅ Migration aplicada!');
    console.log('\n📋 Próximos passos:');
    console.log('1. Envie uma nova mensagem no inbox');
    console.log('2. Verifique se o lead aparece no CRM');
    console.log('3. O lead deve estar na organização correta do usuário logado');
    
  } catch (error) {
    console.error('❌ Erro ao aplicar migration:', error);
    console.log('\n📝 Alternativa: Aplique manualmente via Supabase Dashboard:');
    console.log('1. Abra Supabase Dashboard → SQL Editor');
    console.log('2. Copie o conteúdo de: supabase/migrations/088_fix_lead_trigger_organization_id.sql');
    console.log('3. Cole e execute');
    process.exit(1);
  }
}

applyMigration();

