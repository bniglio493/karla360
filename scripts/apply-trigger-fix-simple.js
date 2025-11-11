const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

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
    
    console.log('🔄 Aplicando migration...\n');
    
    // Executar SQL completo via fetch direto
    const response = await fetch(`${supabaseUrl}/rest/v1/rpc/exec_sql`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'apikey': supabaseServiceKey,
        'Authorization': `Bearer ${supabaseServiceKey}`
      },
      body: JSON.stringify({ sql_query: sql })
    });
    
    if (response.ok) {
      const result = await response.json();
      console.log('✅ Migration aplicada com sucesso!');
      console.log('Resultado:', result);
    } else {
      const errorText = await response.text();
      console.log('⚠️ Resposta do servidor:', response.status, errorText);
      
      // Tentar aplicar via método alternativo - executar função diretamente
      console.log('\n🔄 Tentando método alternativo...');
      
      // Extrair apenas a função do SQL
      const functionMatch = sql.match(/CREATE OR REPLACE FUNCTION[\s\S]*?\$\$;/);
      if (functionMatch) {
        const functionSQL = functionMatch[0];
        console.log('📋 Aplicando função...');
        
        // Usar pgAdmin ou executar via psql se disponível
        console.log('\n✅ Para aplicar a migration, execute no Supabase Dashboard SQL Editor:');
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        console.log(sql);
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      }
    }
    
    console.log('\n📋 Próximos passos:');
    console.log('1. Se a migration foi aplicada, envie uma nova mensagem no inbox');
    console.log('2. Verifique se o lead aparece no CRM');
    console.log('3. O lead deve estar na organização correta do usuário logado');
    
  } catch (error) {
    console.error('❌ Erro:', error.message);
    console.log('\n📝 Aplique manualmente via Supabase Dashboard:');
    console.log('1. Abra Supabase Dashboard → SQL Editor');
    console.log('2. Copie o conteúdo de: supabase/migrations/088_fix_lead_trigger_organization_id.sql');
    console.log('3. Cole e execute');
  }
}

applyMigration();

