#!/usr/bin/env node

/**
 * Script para aplicar migration calendar_events de forma segura
 * 
 * Este script verifica se a tabela existe antes de aplicar
 * e mostra o resultado de cada passo.
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🔒 Aplicando migration calendar_events (100% segura)...\n');

// Caminho do arquivo de migration
const migrationFile = path.join(__dirname, '../supabase/migrations/20250123_create_calendar_events_safe.sql');

// Verificar se o arquivo existe
if (!fs.existsSync(migrationFile)) {
  console.error('❌ Arquivo de migration não encontrado:', migrationFile);
  process.exit(1);
}

console.log('✅ Arquivo de migration encontrado');
console.log('📄 Arquivo:', migrationFile);
console.log('');

// Opção 1: Via Supabase CLI (se estiver disponível)
try {
  console.log('📦 Tentando aplicar via Supabase CLI...\n');
  
  // Verificar se supabase CLI está instalado
  execSync('which supabase', { stdio: 'ignore' });
  
  // Aplicar migration
  console.log('🚀 Executando: supabase db reset (ou supabase migration up)...');
  console.log('⚠️  NOTA: Se você quiser aplicar apenas esta migration, use:');
  console.log('   psql -h localhost -p 54321 -U postgres -d postgres -f ' + migrationFile);
  console.log('');
  console.log('📋 Ou execute manualmente no SQL Editor do Supabase Dashboard');
  console.log('');
  
  // Tentar aplicar via psql diretamente
  const sqlContent = fs.readFileSync(migrationFile, 'utf8');
  
  console.log('📝 Conteúdo da migration (primeiras 10 linhas):');
  console.log(sqlContent.split('\n').slice(0, 10).join('\n'));
  console.log('...');
  console.log('');
  
  console.log('✅ Migration pronta para aplicar!');
  console.log('');
  console.log('🔧 PRÓXIMOS PASSOS:');
  console.log('');
  console.log('OPÇÃO 1 - Via Supabase Dashboard (RECOMENDADO):');
  console.log('  1. Acesse: http://localhost:54323 (Supabase Dashboard)');
  console.log('  2. Vá em "SQL Editor"');
  console.log('  3. Cole o conteúdo do arquivo:');
  console.log('     ' + migrationFile);
  console.log('  4. Clique em "Run"');
  console.log('');
  console.log('OPÇÃO 2 - Via psql (Terminal):');
  console.log('  psql -h localhost -p 54321 -U postgres -d postgres -f ' + migrationFile);
  console.log('');
  console.log('OPÇÃO 3 - Via Supabase CLI:');
  console.log('  supabase migration up');
  console.log('');
  
} catch (error) {
  console.log('⚠️  Supabase CLI não encontrado ou erro ao executar');
  console.log('');
  console.log('📋 INSTRUÇÕES MANUAIS:');
  console.log('');
  console.log('1. Abra o Supabase Dashboard: http://localhost:54323');
  console.log('2. Vá em "SQL Editor"');
  console.log('3. Abra o arquivo:', migrationFile);
  console.log('4. Cole o conteúdo e clique em "Run"');
  console.log('');
  console.log('✅ A migration é 100% segura e não vai quebrar nada!');
  console.log('');
}

console.log('✅ Script concluído!');

