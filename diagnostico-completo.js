#!/usr/bin/env node
/**
 * DIAGNÓSTICO COMPLETO DO SISTEMA
 * 
 * Este script verifica TODAS as implementações das últimas 10 horas
 * e identifica exatamente o que está quebrado.
 */

const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

// Cores para console
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m'
};

function log(msg, color = 'reset') {
  console.log(`${colors[color]}${msg}${colors.reset}`);
}

function section(title) {
  log('\n' + '='.repeat(80), 'cyan');
  log(`  ${title}`, 'bright');
  log('='.repeat(80), 'cyan');
}

function success(msg) {
  log(`✅ ${msg}`, 'green');
}

function error(msg) {
  log(`❌ ${msg}`, 'red');
}

function warning(msg) {
  log(`⚠️  ${msg}`, 'yellow');
}

function info(msg) {
  log(`ℹ️  ${msg}`, 'blue');
}

// Carregar .env
require('dotenv').config({ path: path.join(__dirname, '.env.local') });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  error('Variáveis de ambiente não configuradas!');
  error('Configure NEXT_PUBLIC_SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY no .env.local');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

const results = {
  total: 0,
  passed: 0,
  failed: 0,
  warnings: 0,
  details: []
};

function recordTest(name, passed, message = '') {
  results.total++;
  if (passed) {
    results.passed++;
    success(`${name}`);
    if (message) info(`   ${message}`);
  } else {
    results.failed++;
    error(`${name}`);
    if (message) warning(`   ${message}`);
  }
  results.details.push({ name, passed, message });
}

async function checkTable(tableName, requiredColumns = []) {
  try {
    const { data, error } = await supabase
      .from(tableName)
      .select('*')
      .limit(0);
    
    if (error) {
      recordTest(`Tabela ${tableName} existe`, false, error.message);
      return false;
    }
    
    recordTest(`Tabela ${tableName} existe`, true);
    
    // Se tem colunas requeridas, verificar
    if (requiredColumns.length > 0) {
      const { data: sample, error: sampleError } = await supabase
        .from(tableName)
        .select(requiredColumns.join(','))
        .limit(1);
      
      if (sampleError) {
        const missingColumns = requiredColumns.filter(col => 
          sampleError.message.includes(col)
        );
        recordTest(
          `Colunas em ${tableName}`, 
          false, 
          `Colunas faltando: ${missingColumns.join(', ')}`
        );
        return false;
      }
      
      recordTest(`Colunas requeridas em ${tableName}`, true, requiredColumns.join(', '));
    }
    
    return true;
  } catch (err) {
    recordTest(`Tabela ${tableName}`, false, err.message);
    return false;
  }
}

async function checkTrigger(triggerName) {
  try {
    const { data, error } = await supabase.rpc('sql', {
      query: `
        SELECT tgname, tgenabled 
        FROM pg_trigger 
        WHERE tgname = '${triggerName}';
      `
    }).single();
    
    if (error || !data) {
      // Try alternative method
      const { data: triggers } = await supabase
        .from('pg_trigger')
        .select('tgname, tgenabled')
        .eq('tgname', triggerName)
        .limit(1);
      
      if (!triggers || triggers.length === 0) {
        recordTest(`Trigger ${triggerName}`, false, 'Trigger não encontrado');
        return false;
      }
      
      const isEnabled = triggers[0].tgenabled === 'O';
      recordTest(
        `Trigger ${triggerName}`, 
        isEnabled, 
        isEnabled ? 'Ativo' : 'Desabilitado'
      );
      return isEnabled;
    }
    
    const isEnabled = data.tgenabled === 'O';
    recordTest(
      `Trigger ${triggerName}`, 
      isEnabled, 
      isEnabled ? 'Ativo' : 'Desabilitado'
    );
    return isEnabled;
  } catch (err) {
    warning(`Não foi possível verificar trigger ${triggerName}: ${err.message}`);
    return null;
  }
}

async function checkEnvVar(varName) {
  const value = process.env[varName];
  const exists = !!value;
  recordTest(
    `Variável ${varName}`, 
    exists, 
    exists ? `Configurada (${value.substring(0, 10)}...)` : 'Não configurada'
  );
  return exists;
}

async function checkAPI(endpoint, method = 'GET', body = null) {
  try {
    const url = `http://localhost:3000${endpoint}`;
    const options = {
      method,
      headers: { 'Content-Type': 'application/json' }
    };
    
    if (body) {
      options.body = JSON.stringify(body);
    }
    
    const response = await fetch(url);
    const ok = response.ok || response.status === 401; // 401 é OK, significa que API existe mas precisa auth
    
    recordTest(
      `API ${method} ${endpoint}`, 
      ok, 
      `Status: ${response.status}`
    );
    return ok;
  } catch (err) {
    recordTest(`API ${method} ${endpoint}`, false, err.message);
    return false;
  }
}

async function main() {
  log('\n' + '█'.repeat(80), 'magenta');
  log('  DIAGNÓSTICO COMPLETO - FOKUS360', 'bright');
  log('  Verificando implementações das últimas 10 horas', 'cyan');
  log('█'.repeat(80) + '\n', 'magenta');
  
  // ============================================================================
  // 1. VERIFICAR VARIÁVEIS DE AMBIENTE
  // ============================================================================
  section('1. VARIÁVEIS DE AMBIENTE');
  
  await checkEnvVar('NEXT_PUBLIC_SUPABASE_URL');
  await checkEnvVar('SUPABASE_SERVICE_ROLE_KEY');
  await checkEnvVar('NEXT_PUBLIC_SUPABASE_ANON_KEY');
  await checkEnvVar('OPENAI_API_KEY');
  await checkEnvVar('ANTHROPIC_API_KEY');
  
  // ============================================================================
  // 2. VERIFICAR TABELAS DO BANCO
  // ============================================================================
  section('2. TABELAS DO BANCO DE DADOS');
  
  // Tabelas principais
  await checkTable('organizations');
  await checkTable('users');
  await checkTable('contacts');
  await checkTable('leads');
  await checkTable('messages');
  await checkTable('conversations');
  await checkTable('ai_agents', ['system_prompt', 'auto_respond', 'auto_qualify']);
  
  // Tabelas novas (multi-canal + IA)
  await checkTable('llm_providers');
  await checkTable('organization_settings');
  await checkTable('contact_channels');
  await checkTable('campaigns');
  await checkTable('conversation_summaries');
  await checkTable('conversion_events');
  await checkTable('ai_usage_costs');
  
  // ============================================================================
  // 3. VERIFICAR COLUNAS ESPECÍFICAS
  // ============================================================================
  section('3. COLUNAS CRÍTICAS');
  
  // Verificar se migration 045 foi aplicada
  try {
    const { data, error } = await supabase
      .from('ai_agents')
      .select('id, system_prompt, auto_respond, auto_qualify')
      .limit(1);
    
    if (error) {
      if (error.message.includes('system_prompt') || 
          error.message.includes('auto_respond') || 
          error.message.includes('auto_qualify')) {
        error('❌ Migration 045 NÃO FOI APLICADA!');
        error('   Colunas system_prompt, auto_respond, auto_qualify não existem');
        recordTest('Migration 045 aplicada', false, 'Colunas faltando na tabela ai_agents');
      } else {
        throw error;
      }
    } else {
      success('Migration 045 aplicada (colunas existem)');
      recordTest('Migration 045 aplicada', true);
    }
  } catch (err) {
    error(`Erro ao verificar migration 045: ${err.message}`);
    recordTest('Migration 045 aplicada', false, err.message);
  }
  
  // ============================================================================
  // 4. VERIFICAR TRIGGERS
  // ============================================================================
  section('4. TRIGGERS DO BANCO');
  
  await checkTrigger('trigger_auto_create_lead_from_conversation');
  await checkTrigger('trigger_update_preferred_channel');
  await checkTrigger('trigger_lead_qualified_conversion');
  await checkTrigger('trigger_increment_channel_message_count');
  
  // ============================================================================
  // 5. VERIFICAR APIs
  // ============================================================================
  section('5. ENDPOINTS DA API');
  
  info('Verificando se servidor Next.js está rodando...');
  
  await checkAPI('/api/health');
  await checkAPI('/api/ai/qualify-lead');
  await checkAPI('/api/messages/ingest', 'POST');
  await checkAPI('/api/analytics/campaigns');
  await checkAPI('/api/analytics/ai-costs');
  
  // ============================================================================
  // 6. VERIFICAR DADOS
  // ============================================================================
  section('6. INTEGRIDADE DOS DADOS');
  
  // Contar registros
  try {
    const { count: agentsCount } = await supabase
      .from('ai_agents')
      .select('*', { count: 'exact', head: true });
    
    recordTest('Agentes IA cadastrados', agentsCount > 0, `${agentsCount} agente(s)`);
    
    const { count: contactsCount } = await supabase
      .from('contacts')
      .select('*', { count: 'exact', head: true });
    
    recordTest('Contatos cadastrados', contactsCount > 0, `${contactsCount} contato(s)`);
    
    const { count: leadsCount } = await supabase
      .from('leads')
      .select('*', { count: 'exact', head: true });
    
    info(`Leads no sistema: ${leadsCount}`);
    
    const { count: messagesCount } = await supabase
      .from('messages')
      .select('*', { count: 'exact', head: true });
    
    info(`Mensagens no sistema: ${messagesCount}`);
    
  } catch (err) {
    error(`Erro ao verificar dados: ${err.message}`);
  }
  
  // ============================================================================
  // 7. VERIFICAR ARQUIVOS DO SISTEMA
  // ============================================================================
  section('7. ARQUIVOS DO SISTEMA');
  
  const criticalFiles = [
    'src/lib/ai/lead-qualifier.ts',
    'src/lib/ai/llm-config.ts',
    'src/lib/ai/conversation-summarizer.ts',
    'src/app/api/ai/qualify-lead/route.ts',
    'src/app/api/messages/ingest/route.ts',
    'supabase/migrations/045_add_ai_agent_prompts.sql',
    'supabase/migrations/041_intelligent_triggers.sql'
  ];
  
  for (const file of criticalFiles) {
    const fullPath = path.join(__dirname, file);
    const exists = fs.existsSync(fullPath);
    recordTest(`Arquivo ${file}`, exists);
  }
  
  // ============================================================================
  // 8. RELATÓRIO FINAL
  // ============================================================================
  section('RELATÓRIO FINAL');
  
  const passRate = ((results.passed / results.total) * 100).toFixed(1);
  
  log(`\nTotal de testes: ${results.total}`, 'bright');
  log(`Passou: ${results.passed}`, 'green');
  log(`Falhou: ${results.failed}`, 'red');
  log(`Taxa de sucesso: ${passRate}%\n`, passRate >= 80 ? 'green' : 'red');
  
  if (results.failed === 0) {
    success('🎉 SISTEMA 100% FUNCIONAL!');
    success('Todas as implementações estão OK');
  } else if (results.failed <= 5) {
    warning('⚠️  Sistema com problemas MENORES');
    warning(`${results.failed} problema(s) encontrado(s)`);
  } else {
    error('🚨 SISTEMA COM PROBLEMAS CRÍTICOS');
    error(`${results.failed} problema(s) encontrado(s)`);
  }
  
  // Salvar relatório
  const report = {
    timestamp: new Date().toISOString(),
    summary: {
      total: results.total,
      passed: results.passed,
      failed: results.failed,
      passRate: parseFloat(passRate)
    },
    details: results.details
  };
  
  const reportPath = path.join(__dirname, 'diagnostico-relatorio.json');
  fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
  
  info(`\n📄 Relatório salvo em: ${reportPath}`);
  
  // Listar problemas encontrados
  if (results.failed > 0) {
    section('PROBLEMAS ENCONTRADOS');
    
    results.details
      .filter(d => !d.passed)
      .forEach((d, i) => {
        log(`\n${i + 1}. ${d.name}`, 'red');
        if (d.message) {
          log(`   ${d.message}`, 'yellow');
        }
      });
  }
  
  // Sugestões de correção
  section('PRÓXIMOS PASSOS');
  
  const failedTests = results.details.filter(d => !d.passed);
  
  if (failedTests.some(t => t.name.includes('Migration 045'))) {
    log('\n1. APLICAR MIGRATION 045:', 'yellow');
    log('   psql -U postgres -h localhost -p 54322 -d postgres -f supabase/migrations/045_add_ai_agent_prompts.sql', 'cyan');
  }
  
  if (failedTests.some(t => t.name.includes('llm_providers') || t.name.includes('organization_settings'))) {
    log('\n2. APLICAR MIGRATIONS 030 e 031:', 'yellow');
    log('   psql -U postgres -h localhost -p 54322 -d postgres -f supabase/migrations/030_create_llm_providers.sql', 'cyan');
    log('   psql -U postgres -h localhost -p 54322 -d postgres -f supabase/migrations/031_create_organization_settings.sql', 'cyan');
  }
  
  if (failedTests.some(t => t.name.includes('API'))) {
    log('\n3. REINICIAR SERVIDOR:', 'yellow');
    log('   pkill -f "next dev"', 'cyan');
    log('   npm run dev', 'cyan');
  }
  
  if (failedTests.some(t => t.name.includes('OPENAI_API_KEY'))) {
    log('\n4. CONFIGURAR API KEYS:', 'yellow');
    log('   Adicione no .env.local:', 'cyan');
    log('   OPENAI_API_KEY=sk-proj-...', 'cyan');
  }
  
  log('\n');
}

main().catch(err => {
  error(`Erro fatal: ${err.message}`);
  console.error(err);
  process.exit(1);
});


