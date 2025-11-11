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

const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

async function createExecSqlFunction() {
  console.log('📝 Criando função exec_sql temporária...');
  
  const createFunctionSQL = `
CREATE OR REPLACE FUNCTION exec_sql(sql_query TEXT)
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  EXECUTE sql_query;
  RETURN 'OK';
EXCEPTION WHEN OTHERS THEN
  RAISE EXCEPTION 'Erro ao executar SQL: %', SQLERRM;
END;
$$;
  `;
  
  // Tentar criar via fetch direto
  try {
    const response = await fetch(`${supabaseUrl}/rest/v1/rpc/exec_sql`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'apikey': supabaseServiceKey,
        'Authorization': `Bearer ${supabaseServiceKey}`
      },
      body: JSON.stringify({ sql_query: createFunctionSQL })
    });
    
    // Se falhar, a função pode já existir ou precisar ser criada manualmente
    if (!response.ok) {
      console.log('⚠️ Não foi possível criar função exec_sql via API');
      return false;
    }
    
    console.log('✅ Função exec_sql criada!');
    return true;
  } catch (e) {
    console.log('⚠️ Erro ao criar função:', e.message);
    return false;
  }
}

async function applyMigration() {
  try {
    console.log('🔄 Aplicando correção do trigger...\n');
    
    // Tentar criar função exec_sql primeiro
    const hasExecSql = await createExecSqlFunction();
    
    if (!hasExecSql) {
      console.log('\n📝 A função exec_sql não está disponível.');
      console.log('📋 Aplique a migration manualmente via Supabase Dashboard:');
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      const migrationPath = path.join(__dirname, '../supabase/migrations/088_fix_lead_trigger_organization_id.sql');
      const sql = fs.readFileSync(migrationPath, 'utf8');
      console.log(sql);
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      return;
    }
    
    // Ler migration
    const migrationPath = path.join(__dirname, '../supabase/migrations/088_fix_lead_trigger_organization_id.sql');
    const sql = fs.readFileSync(migrationPath, 'utf8');
    
    // Executar migration
    console.log('📋 Executando migration...');
    const { data, error } = await supabase.rpc('exec_sql', { sql_query: sql });
    
    if (error) {
      throw error;
    }
    
    console.log('\n✅ Migration aplicada com sucesso!');
    console.log('\n📋 Próximos passos:');
    console.log('1. Envie uma nova mensagem no inbox');
    console.log('2. Verifique se o lead aparece no CRM');
    console.log('3. O lead deve estar na organização correta do usuário logado');
    
  } catch (error) {
    console.error('\n❌ Erro ao aplicar migration:', error.message);
    console.log('\n📝 Aplique manualmente via Supabase Dashboard:');
    console.log('1. Abra Supabase Dashboard → SQL Editor');
    console.log('2. Copie o conteúdo de: supabase/migrations/088_fix_lead_trigger_organization_id.sql');
    console.log('3. Cole e execute');
  }
}

applyMigration();

