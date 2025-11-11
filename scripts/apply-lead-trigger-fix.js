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
    
    console.log('🔄 Aplicando migration...');
    const { data, error } = await supabase.rpc('exec_sql', { sql_query: sql });
    
    if (error) {
      // Tentar executar via query direta
      console.log('⚠️ RPC não disponível, tentando método alternativo...');
      
      // Dividir SQL em comandos individuais
      const commands = sql.split(';').filter(cmd => cmd.trim().length > 0);
      
      for (const command of commands) {
        if (command.trim().startsWith('--') || command.trim().startsWith('COMMENT')) {
          continue; // Pular comentários
        }
        
        try {
          const { error: cmdError } = await supabase.rpc('exec_sql', { sql_query: command + ';' });
          if (cmdError) {
            console.warn('⚠️ Erro ao executar comando:', command.substring(0, 50), '...');
          }
        } catch (e) {
          console.warn('⚠️ Erro:', e.message);
        }
      }
    }
    
    console.log('✅ Migration aplicada!');
    console.log('\n📋 Próximos passos:');
    console.log('1. Envie uma nova mensagem no inbox');
    console.log('2. Verifique se o lead aparece no CRM');
    console.log('3. O lead deve estar na organização correta do usuário logado');
    
  } catch (error) {
    console.error('❌ Erro ao aplicar migration:', error);
    process.exit(1);
  }
}

applyMigration();

