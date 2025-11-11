#!/usr/bin/env node

/**
 * Script para aplicar migration calendar_events diretamente ao PostgreSQL local
 * Usa conexão direta sem depender de MCP
 */

const { Client } = require('pg');
const fs = require('fs');
const path = require('path');

console.log('🔒 Aplicando migration calendar_events (100% segura) via PostgreSQL local...\n');

const migrationFile = path.join(__dirname, '../supabase/migrations/20250123_create_calendar_events_safe.sql');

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
    
    // Verificar se a tabela foi criada
    console.log('🔍 Verificando se a tabela foi criada...');
    const checkResult = await client.query(`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND table_name = 'calendar_events'
      ) AS table_exists;
    `);
    
    if (checkResult.rows[0].table_exists) {
      console.log('✅ Tabela calendar_events existe!');
      
      // Verificar políticas RLS
      const policiesResult = await client.query(`
        SELECT policyname 
        FROM pg_policies 
        WHERE tablename = 'calendar_events';
      `);
      
      console.log(`✅ Políticas RLS criadas: ${policiesResult.rows.length}`);
      policiesResult.rows.forEach(p => {
        console.log(`   - ${p.policyname}`);
      });
      
      // Contar eventos
      const countResult = await client.query('SELECT COUNT(*) as total FROM calendar_events');
      console.log(`📊 Total de eventos na tabela: ${countResult.rows[0].total}`);
    } else {
      console.log('⚠️  Tabela calendar_events não foi encontrada');
    }
    
    await client.end();
    console.log('\n✅ Migration concluída com sucesso!');
    console.log('\n🎉 Agora você pode criar agendamentos e eles aparecerão no calendário!');
    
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

