#!/usr/bin/env node

/**
 * Script para aplicar migration de tipos de task diretamente ao PostgreSQL local
 */

const { Client } = require('pg');
const fs = require('fs');
const path = require('path');

console.log('🔒 Aplicando migration de tipos de task (100% segura) via PostgreSQL local...\n');

const migrationFile = path.join(__dirname, '../supabase/migrations/20250123_add_task_types_safe.sql');

if (!fs.existsSync(migrationFile)) {
  console.error('❌ Arquivo não encontrado:', migrationFile);
  process.exit(1);
}

const sqlContent = fs.readFileSync(migrationFile, 'utf8');

console.log('📄 Migration encontrada:', migrationFile);
console.log('📏 Tamanho:', sqlContent.length, 'caracteres\n');

// Connection string do Supabase local
const connectionString = 'postgresql://postgres:postgres@127.0.0.1:54322/postgres';

async function applyMigration() {
  const client = new Client({
    connectionString
  });

  try {
    console.log('🔌 Conectando ao PostgreSQL local...');
    await client.connect();
    console.log('✅ Conectado com sucesso!\n');

    console.log('📝 Aplicando migration...\n');
    
    // Executar a migration
    const result = await client.query(sqlContent);
    
    console.log('✅ Migration aplicada com sucesso!\n');
    
    // Verificar os valores do enum
    console.log('🔍 Verificando valores do enum task_type...');
    const enumResult = await client.query(`
      SELECT enumlabel 
      FROM pg_enum 
      WHERE enumtypid = (SELECT oid FROM pg_type WHERE typname = 'task_type')
      ORDER BY enumsortorder;
    `);
    
    console.log('✅ Valores do enum task_type:');
    enumResult.rows.forEach(row => {
      console.log(`   - ${row.enumlabel}`);
    });
    
    await client.end();
    console.log('\n✅ Migration concluída com sucesso!');
    console.log('\n🎉 Agora você pode criar agendamentos do tipo VIDEO_CALL e VISIT!');
    
  } catch (error) {
    console.error('\n❌ Erro ao aplicar migration:', error.message);
    
    if (error.message.includes('does not exist')) {
      console.log('\n💡 Dica: Verifique se o Supabase local está rodando:');
      console.log('   supabase status');
    } else if (error.message.includes('ECONNREFUSED')) {
      console.log('\n💡 Dica: O PostgreSQL não está acessível. Verifique se o Supabase está rodando.');
    } else {
      console.log('\n📋 Detalhes do erro:');
      console.log('   Code:', error.code);
      console.log('   Message:', error.message);
    }
    
    await client.end();
    process.exit(1);
  }
}

// Executar
applyMigration().catch(console.error);

