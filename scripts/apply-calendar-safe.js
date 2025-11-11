#!/usr/bin/env node

/**
 * Script para aplicar migration calendar_events de forma segura
 * Tenta usar psql diretamente no Supabase local
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🔒 Aplicando migration calendar_events (100% segura)...\n');

const migrationFile = path.join(__dirname, '../supabase/migrations/20250123_create_calendar_events_safe.sql');

if (!fs.existsSync(migrationFile)) {
  console.error('❌ Arquivo não encontrado:', migrationFile);
  process.exit(1);
}

const sqlContent = fs.readFileSync(migrationFile, 'utf8');

console.log('📄 Migration encontrada:', migrationFile);
console.log('📏 Tamanho:', sqlContent.length, 'caracteres\n');

// Tentar aplicar via psql
try {
  console.log('🚀 Tentando aplicar via psql...\n');
  
  // Verificar se psql está disponível
  try {
    execSync('which psql', { stdio: 'ignore' });
  } catch {
    console.log('⚠️  psql não encontrado no PATH');
    console.log('📋 Use uma das opções abaixo:\n');
    showManualInstructions();
    process.exit(0);
  }
  
  // Tentar aplicar a migration
  console.log('📝 Executando migration...\n');
  
  const result = execSync(
    `psql -h localhost -p 54321 -U postgres -d postgres -f "${migrationFile}"`,
    { 
      encoding: 'utf8',
      stdio: 'inherit',
      env: {
        ...process.env,
        PGPASSWORD: 'postgres' // Senha padrão do Supabase local
      }
    }
  );
  
  console.log('\n✅ Migration aplicada com sucesso!');
  console.log('\n🔍 Verifique se a tabela foi criada:');
  console.log('   SELECT EXISTS (SELECT FROM information_schema.tables WHERE table_name = \'calendar_events\');');
  
} catch (error) {
  console.error('\n⚠️  Erro ao aplicar via psql:', error.message);
  console.log('\n📋 Tente aplicar manualmente:\n');
  showManualInstructions();
  process.exit(1);
}

function showManualInstructions() {
  console.log('OPÇÃO 1 - Via Supabase Dashboard (MAIS FÁCIL):');
  console.log('  1. Abra: http://localhost:54323');
  console.log('  2. Vá em "SQL Editor"');
  console.log('  3. Cole o conteúdo do arquivo abaixo:');
  console.log('     ' + migrationFile);
  console.log('  4. Clique em "Run"\n');
  
  console.log('OPÇÃO 2 - Via psql manualmente:');
  console.log('  psql -h localhost -p 54321 -U postgres -d postgres -f "' + migrationFile + '"\n');
  
  console.log('OPÇÃO 3 - Via Supabase CLI:');
  console.log('  supabase migration up\n');
  
  console.log('✅ A migration é 100% segura e não vai quebrar nada!');
}

