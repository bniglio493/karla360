#!/usr/bin/env node

/**
 * Script para aplicar migration calendar_events de forma segura
 * Usa conexão direta ao PostgreSQL do Supabase local
 */

const fs = require('fs');
const path = require('path');

console.log('🔒 Aplicando migration calendar_events (100% segura)...\n');

const migrationFile = path.join(__dirname, '../supabase/migrations/20250123_create_calendar_events_safe.sql');

if (!fs.existsSync(migrationFile)) {
  console.error('❌ Arquivo não encontrado:', migrationFile);
  process.exit(1);
}

const sqlContent = fs.readFileSync(migrationFile, 'utf8');

console.log('✅ Migration encontrada:', migrationFile);
console.log('📏 Tamanho:', sqlContent.length, 'caracteres\n');

// Tentar usar pg (PostgreSQL client para Node.js)
try {
  const { Client } = require('pg');
  
  console.log('🔌 Conectando ao Supabase local...\n');
  
  const client = new Client({
    host: '127.0.0.1',
    port: 54322,
    database: 'postgres',
    user: 'postgres',
    password: 'postgres'
  });
  
  await client.connect();
  console.log('✅ Conectado ao banco de dados!\n');
  
  console.log('📝 Aplicando migration...\n');
  
  // Executar a migration
  const result = await client.query(sqlContent);
  
  console.log('✅ Migration aplicada com sucesso!\n');
  console.log('📊 Resultado:', result.rows || 'Sem resultado (esperado)');
  
  // Verificar se a tabela foi criada
  console.log('\n🔍 Verificando se a tabela foi criada...');
  const checkResult = await client.query(`
    SELECT EXISTS (
      SELECT FROM information_schema.tables 
      WHERE table_schema = 'public' 
      AND table_name = 'calendar_events'
    ) AS table_exists;
  `);
  
  if (checkResult.rows[0].table_exists) {
    console.log('✅ Tabela calendar_events existe!');
    
    // Contar eventos
    const countResult = await client.query('SELECT COUNT(*) as total FROM calendar_events');
    console.log('📊 Total de eventos:', countResult.rows[0].total);
  } else {
    console.log('⚠️  Tabela calendar_events não foi encontrada');
  }
  
  await client.end();
  console.log('\n✅ Concluído com sucesso!');
  
} catch (error) {
  if (error.code === 'MODULE_NOT_FOUND') {
    console.log('⚠️  Biblioteca "pg" não encontrada');
    console.log('📦 Instale com: npm install pg\n');
  } else {
    console.error('❌ Erro:', error.message);
  }
  
  console.log('\n📋 APLIQUE MANUALMENTE VIA SUPABASE DASHBOARD:\n');
  console.log('1. Abra: http://localhost:54323');
  console.log('2. Vá em "SQL Editor"');
  console.log('3. Cole o conteúdo do arquivo:');
  console.log('   ' + migrationFile);
  console.log('4. Clique em "Run"\n');
  console.log('✅ A migration é 100% segura e não vai quebrar nada!');
  
  process.exit(1);
}

