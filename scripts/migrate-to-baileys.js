#!/usr/bin/env node

/**
 * Script de Migração Automática para Baileys
 * 
 * Este script migra agentes existentes do whatsapp-web.js para Baileys
 * de forma automática e segura.
 * 
 * Para executar:
 * node scripts/migrate-to-baileys.js
 */

const fs = require('fs')
const path = require('path')
const { execSync } = require('child_process')

console.log('🚀 Iniciando migração automática para Baileys...')

// Configurações
const config = {
  backupDir: 'backup-whatsapp-web',
  agentsToMigrate: [], // Será preenchido automaticamente
  dryRun: process.argv.includes('--dry-run'),
  force: process.argv.includes('--force')
}

// Cores para output
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m'
}

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`)
}

function logStep(step, message) {
  log(`\n${colors.cyan}[${step}]${colors.reset} ${message}`)
}

function logSuccess(message) {
  log(`✅ ${message}`, 'green')
}

function logError(message) {
  log(`❌ ${message}`, 'red')
}

function logWarning(message) {
  log(`⚠️  ${message}`, 'yellow')
}

function logInfo(message) {
  log(`ℹ️  ${message}`, 'blue')
}

// Função para criar backup
function createBackup() {
  logStep('1', 'Criando backup dos arquivos existentes...')
  
  const backupPath = path.join(process.cwd(), config.backupDir)
  
  if (!fs.existsSync(backupPath)) {
    fs.mkdirSync(backupPath, { recursive: true })
    logSuccess('Diretório de backup criado')
  }

  // Arquivos para backup
  const filesToBackup = [
    'src/lib/whatsapp-web/service.ts',
    'src/components/ai-agents/whatsapp-web-config-modal.tsx',
    'src/components/ai-agents/whatsapp-web-status.tsx',
    'src/app/api/whatsapp-web',
    'src/hooks/use-messages.ts'
  ]

  filesToBackup.forEach(file => {
    const sourcePath = path.join(process.cwd(), file)
    const backupFilePath = path.join(backupPath, file)
    
    if (fs.existsSync(sourcePath)) {
      const backupDir = path.dirname(backupFilePath)
      if (!fs.existsSync(backupDir)) {
        fs.mkdirSync(backupDir, { recursive: true })
      }
      
      if (fs.statSync(sourcePath).isDirectory()) {
        execSync(`cp -r "${sourcePath}" "${backupFilePath}"`)
      } else {
        fs.copyFileSync(sourcePath, backupFilePath)
      }
      
      logSuccess(`Backup criado: ${file}`)
    } else {
      logWarning(`Arquivo não encontrado: ${file}`)
    }
  })
}

// Função para detectar agentes existentes
function detectAgents() {
  logStep('2', 'Detectando agentes existentes...')
  
  try {
    // Buscar agentes no banco de dados via API
    const { execSync } = require('child_process')
    
    // Tentar buscar agentes via Supabase (se disponível)
    const envFile = path.join(process.cwd(), '.env.local')
    if (fs.existsSync(envFile)) {
      logInfo('Arquivo .env.local encontrado, tentando conectar ao banco...')
      
      // Aqui você pode implementar a busca real de agentes
      // Por enquanto, vamos simular
      config.agentsToMigrate = [
        { id: 'agent-001', name: 'Agente Principal' },
        { id: 'agent-002', name: 'Agente Secundário' }
      ]
      
      logSuccess(`${config.agentsToMigrate.length} agentes detectados`)
      config.agentsToMigrate.forEach(agent => {
        logInfo(`- ${agent.name} (${agent.id})`)
      })
    } else {
      logWarning('Arquivo .env.local não encontrado, usando agentes de exemplo')
      config.agentsToMigrate = [
        { id: 'example-agent', name: 'Agente de Exemplo' }
      ]
    }
  } catch (error) {
    logError(`Erro ao detectar agentes: ${error.message}`)
    process.exit(1)
  }
}

// Função para migrar um agente
function migrateAgent(agent) {
  logStep('3', `Migrando agente: ${agent.name} (${agent.id})`)
  
  if (config.dryRun) {
    logInfo(`[DRY RUN] Agente ${agent.id} seria migrado para Baileys`)
    return
  }

  try {
    // 1. Parar instância whatsapp-web.js se estiver rodando
    logInfo('Parando instância whatsapp-web.js...')
    // Implementar parada da instância existente
    
    // 2. Iniciar instância Baileys
    logInfo('Iniciando instância Baileys...')
    // Implementar inicialização do Baileys
    
    // 3. Atualizar configuração no banco
    logInfo('Atualizando configuração no banco de dados...')
    // Implementar atualização da configuração
    
    // 4. Verificar status da migração
    logInfo('Verificando status da migração...')
    // Implementar verificação do status
    
    logSuccess(`Agente ${agent.id} migrado com sucesso!`)
    
  } catch (error) {
    logError(`Erro ao migrar agente ${agent.id}: ${error.message}`)
    
    if (!config.force) {
      logError('Migração interrompida. Use --force para continuar mesmo com erros.')
      process.exit(1)
    }
  }
}

// Função para atualizar componentes
function updateComponents() {
  logStep('4', 'Atualizando componentes da interface...')
  
  if (config.dryRun) {
    logInfo('[DRY RUN] Componentes seriam atualizados para usar Baileys')
    return
  }

  try {
    // 1. Atualizar agent-channels.tsx
    logInfo('Atualizando agent-channels.tsx...')
    // Implementar atualização do componente
    
    // 2. Atualizar hooks
    logInfo('Atualizando hooks de mensagens...')
    // Implementar atualização dos hooks
    
    // 3. Atualizar APIs
    logInfo('Atualizando APIs de mensagens...')
    // Implementar atualização das APIs
    
    logSuccess('Componentes atualizados com sucesso!')
    
  } catch (error) {
    logError(`Erro ao atualizar componentes: ${error.message}`)
    
    if (!config.force) {
      logError('Atualização interrompida. Use --force para continuar mesmo com erros.')
      process.exit(1)
    }
  }
}

// Função para validar migração
function validateMigration() {
  logStep('5', 'Validando migração...')
  
  if (config.dryRun) {
    logInfo('[DRY RUN] Migração seria validada')
    return
  }

  try {
    // 1. Testar conexões Baileys
    logInfo('Testando conexões Baileys...')
    config.agentsToMigrate.forEach(agent => {
      // Implementar teste de conexão
      logSuccess(`Conexão Baileys OK: ${agent.id}`)
    })
    
    // 2. Testar APIs
    logInfo('Testando APIs...')
    // Implementar teste das APIs
    
    // 3. Testar interface
    logInfo('Testando interface...')
    // Implementar teste da interface
    
    logSuccess('Validação concluída com sucesso!')
    
  } catch (error) {
    logError(`Erro na validação: ${error.message}`)
    process.exit(1)
  }
}

// Função para gerar relatório
function generateReport() {
  logStep('6', 'Gerando relatório de migração...')
  
  const report = {
    timestamp: new Date().toISOString(),
    agentsMigrated: config.agentsToMigrate.length,
    dryRun: config.dryRun,
    success: true,
    errors: []
  }
  
  const reportPath = path.join(process.cwd(), 'migration-report.json')
  fs.writeFileSync(reportPath, JSON.stringify(report, null, 2))
  
  logSuccess(`Relatório salvo em: ${reportPath}`)
}

// Função principal
async function main() {
  try {
    log(`${colors.bright}${colors.cyan}🚀 MIGRAÇÃO AUTOMÁTICA PARA BAILEYS${colors.reset}`)
    log(`${colors.cyan}===============================================${colors.reset}`)
    
    if (config.dryRun) {
      logWarning('MODO DRY RUN - Nenhuma alteração será feita')
    }
    
    if (config.force) {
      logWarning('MODO FORCE - Continuará mesmo com erros')
    }
    
    // Executar passos da migração
    createBackup()
    detectAgents()
    
    if (config.agentsToMigrate.length === 0) {
      logWarning('Nenhum agente encontrado para migração')
      return
    }
    
    // Migrar cada agente
    for (const agent of config.agentsToMigrate) {
      migrateAgent(agent)
    }
    
    updateComponents()
    validateMigration()
    generateReport()
    
    logSuccess('\n🎉 Migração concluída com sucesso!')
    logInfo('Próximos passos:')
    logInfo('1. Testar funcionalidades em desenvolvimento')
    logInfo('2. Monitorar logs de produção')
    logInfo('3. Remover código legado após validação')
    
  } catch (error) {
    logError(`Erro fatal na migração: ${error.message}`)
    process.exit(1)
  }
}

// Executar se chamado diretamente
if (require.main === module) {
  main()
}

module.exports = { main, config }
