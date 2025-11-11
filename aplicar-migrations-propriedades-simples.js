#!/usr/bin/env node

/**
 * Script SIMPLES para aplicar migrations do módulo de Propriedades
 * Sprint 3 - DIA 1-2
 * 
 * USO: node aplicar-migrations-propriedades-simples.js
 */

const fs = require('fs');
const path = require('path');

console.log('╔════════════════════════════════════════════════════════╗');
console.log('║   🏢 SPRINT 3 - APLICAR MIGRATIONS DE PROPRIEDADES    ║');
console.log('╚════════════════════════════════════════════════════════╝\n');

// Ler arquivo SQL
const sqlFilePath = path.join(__dirname, 'aplicar-migrations-propriedades.sql');

if (!fs.existsSync(sqlFilePath)) {
  console.error('❌ Arquivo não encontrado:', sqlFilePath);
  process.exit(1);
}

const sqlContent = fs.readFileSync(sqlFilePath, 'utf8');

console.log('✅ Arquivo SQL carregado com sucesso!\n');
console.log('📊 Tamanho:', (sqlContent.length / 1024).toFixed(2), 'KB');
console.log('📝 Linhas:', sqlContent.split('\n').length);
console.log('');

console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
console.log('⚠️  ATENÇÃO: Este script NÃO pode executar SQL automaticamente');
console.log('             porque você não tem psql ou Supabase CLI instalado.\n');
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

console.log('📋 SIGA ESTES PASSOS MANUAIS:\n');
console.log('1️⃣  Abra seu navegador e vá para:');
console.log('    👉 http://localhost:54323\n');
console.log('2️⃣  Faça login no Supabase Studio\n');
console.log('3️⃣  Vá em "SQL Editor" (menu lateral esquerdo)\n');
console.log('4️⃣  Clique em "New query"\n');
console.log('5️⃣  Abra o arquivo e copie TODO o conteúdo:');
console.log('    👉 /Users/brunoniglio/fokus360/aplicar-migrations-propriedades.sql\n');
console.log('6️⃣  Cole no editor SQL do Supabase\n');
console.log('7️⃣  Clique em "RUN" (ou pressione Cmd+Enter)\n');
console.log('8️⃣  Aguarde ~5 segundos até aparecer "Success"\n');
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

console.log('✅ COMO VERIFICAR SE DEU CERTO:\n');
console.log('   • Vá em "Table Editor"');
console.log('   • Confirme que existem 4 novas tabelas:');
console.log('     ✓ properties');
console.log('     ✓ property_images');
console.log('     ✓ property_views');
console.log('     ✓ property_lead_matches\n');
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

console.log('💡 DICA: O arquivo já está aberto no seu editor!');
console.log('         Basta copiar e colar no Supabase Studio.\n');

console.log('🚀 Depois de aplicar, me avise para continuar com DIA 3-4!\n');

