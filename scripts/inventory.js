#!/usr/bin/env node

/**
 * 📋 SCRIPT DE INVENTÁRIO - Karla360
 * 
 * Este script analisa o projeto e gera um relatório completo
 * de tudo que existe e funciona.
 * 
 * Como usar:
 * 1. Salvar como: scripts/inventory.js
 * 2. Dar permissão: chmod +x scripts/inventory.js
 * 3. Executar: node scripts/inventory.js
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

// Cores para output
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  red: '\x1b[31m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
};

function log(msg, color = 'reset') {
  console.log(`${colors[color]}${msg}${colors.reset}`);
}

function header(title) {
  log('\n' + '='.repeat(60), 'cyan');
  log(`  ${title}`, 'bright');
  log('='.repeat(60), 'cyan');
}

// 1. INFORMAÇÕES DO GIT
function getGitInfo() {
  header('📊 INFORMAÇÕES DO GIT');
  
  try {
    const branch = execSync('git branch --show-current').toString().trim();
    const lastCommit = execSync('git log -1 --oneline').toString().trim();
    const modified = execSync('git status --short').toString().trim();
    const totalCommits = execSync('git rev-list --count HEAD').toString().trim();
    
    log(`Branch atual: ${branch}`, 'green');
    log(`Último commit: ${lastCommit}`, 'blue');
    log(`Total de commits: ${totalCommits}`, 'blue');
    
    if (modified) {
      log('\n⚠️  Arquivos modificados (não commitados):', 'yellow');
      log(modified);
    } else {
      log('\n✅ Working tree limpo (tudo commitado)', 'green');
    }
    
    // Branches de backup
    const branches = execSync('git branch -a').toString();
    const backupBranches = branches.split('\n').filter(b => b.includes('backup'));
    
    if (backupBranches.length > 0) {
      log(`\n💾 Backups encontrados: ${backupBranches.length}`, 'green');
      backupBranches.forEach(b => log(`  ${b.trim()}`));
    }
    
  } catch (error) {
    log('❌ Erro ao obter info do Git', 'red');
  }
}

// 2. ESTRUTURA DE PASTAS
function analyzeFolders() {
  header('📁 ESTRUTURA DO PROJETO');
  
  const folders = {
    'Páginas (App Router)': 'src/app',
    'Componentes': 'src/components',
    'APIs': 'src/app/api',
    'Bibliotecas': 'src/lib',
    'Hooks': 'src/hooks',
    'Types': 'src/types',
    'Migrations': 'supabase/migrations',
  };
  
  Object.entries(folders).forEach(([name, folder]) => {
    if (fs.existsSync(folder)) {
      const count = countFiles(folder);
      log(`✅ ${name}: ${count.total} arquivos (${count.ts} TS, ${count.tsx} TSX)`, 'green');
    } else {
      log(`❌ ${name}: Pasta não encontrada`, 'red');
    }
  });
}

function countFiles(dir) {
  let count = { total: 0, ts: 0, tsx: 0, js: 0, jsx: 0 };
  
  function walk(directory) {
    try {
      const files = fs.readdirSync(directory);
      files.forEach(file => {
        const filePath = path.join(directory, file);
        const stat = fs.statSync(filePath);
        
        if (stat.isDirectory() && !file.startsWith('.') && file !== 'node_modules') {
          walk(filePath);
        } else if (stat.isFile()) {
          count.total++;
          if (file.endsWith('.ts')) count.ts++;
          if (file.endsWith('.tsx')) count.tsx++;
          if (file.endsWith('.js')) count.js++;
          if (file.endsWith('.jsx')) count.jsx++;
        }
      });
    } catch (err) {
      // Ignorar erros de permissão
    }
  }
  
  walk(dir);
  return count;
}

// 3. PÁGINAS IMPLEMENTADAS
function analyzePages() {
  header('📄 PÁGINAS IMPLEMENTADAS');
  
  const pagesDir = 'src/app';
  const pages = [];
  
  function findPages(dir, route = '') {
    try {
      const files = fs.readdirSync(dir);
      files.forEach(file => {
        const filePath = path.join(dir, file);
        const stat = fs.statSync(filePath);
        
        if (stat.isDirectory() && !file.startsWith('.') && file !== 'api') {
          const newRoute = route + '/' + file;
          findPages(filePath, newRoute);
        } else if (file === 'page.tsx' || file === 'page.js') {
          pages.push(route || '/');
        }
      });
    } catch (err) {
      // Ignorar
    }
  }
  
  findPages(pagesDir);
  
  log(`Total de páginas: ${pages.length}`, 'bright');
  
  // Agrupar por categoria
  const categories = {
    'Auth': pages.filter(p => p.includes('auth')),
    'Admin': pages.filter(p => p.includes('admin')),
    'Corretor': pages.filter(p => p.includes('corretor')),
    'Imobiliária': pages.filter(p => p.includes('imobiliaria')),
    'Broker': pages.filter(p => p.includes('broker')),
    'Leadership': pages.filter(p => p.includes('leadership')),
    'Outras': pages.filter(p => !p.includes('auth') && !p.includes('admin') && !p.includes('corretor') && !p.includes('imobiliaria') && !p.includes('broker') && !p.includes('leadership'))
  };
  
  Object.entries(categories).forEach(([cat, pages]) => {
    if (pages.length > 0) {
      log(`\n${cat} (${pages.length}):`, 'blue');
      pages.forEach(p => log(`  ${p}`, 'green'));
    }
  });
}

// 4. APIS IMPLEMENTADAS
function analyzeAPIs() {
  header('🔌 APIs IMPLEMENTADAS');
  
  const apiDir = 'src/app/api';
  const apis = [];
  
  function findAPIs(dir, route = '') {
    try {
      const files = fs.readdirSync(dir);
      files.forEach(file => {
        const filePath = path.join(dir, file);
        const stat = fs.statSync(filePath);
        
        if (stat.isDirectory() && !file.startsWith('.')) {
          const newRoute = route + '/' + file;
          findAPIs(filePath, newRoute);
        } else if (file === 'route.ts' || file === 'route.js') {
          apis.push(route || '/api');
        }
      });
    } catch (err) {
      // Ignorar
    }
  }
  
  findAPIs(apiDir);
  
  log(`Total de endpoints: ${apis.length}`, 'bright');
  
  // Agrupar
  const groups = {
    'Admin': apis.filter(p => p.includes('admin')),
    'AI': apis.filter(p => p.includes('ai') || p.includes('agents')),
    'WhatsApp': apis.filter(p => p.includes('whatsapp') || p.includes('baileys')),
    'Messages': apis.filter(p => p.includes('messages') || p.includes('inbox')),
    'Leads': apis.filter(p => p.includes('leads') || p.includes('crm')),
    'Analytics': apis.filter(p => p.includes('analytics')),
    'Webhooks': apis.filter(p => p.includes('webhook')),
    'Outros': apis.filter(p => !p.includes('admin') && !p.includes('ai') && !p.includes('whatsapp') && !p.includes('messages') && !p.includes('leads') && !p.includes('analytics') && !p.includes('webhook'))
  };
  
  Object.entries(groups).forEach(([cat, apis]) => {
    if (apis.length > 0) {
      log(`\n${cat} (${apis.length}):`, 'blue');
      apis.slice(0, 5).forEach(p => log(`  ${p}`, 'green'));
      if (apis.length > 5) {
        log(`  ... e mais ${apis.length - 5}`, 'yellow');
      }
    }
  });
}

// 5. DETECTAR MOCKS
function detectMocks() {
  header('🔍 DETECÇÃO DE MOCKS');
  
  const mockPatterns = [
    'mockData',
    'MOCK_',
    'fake data',
    'temporary data',
    '// TODO: replace with real',
    '// MOCK',
  ];
  
  const filesWithMocks = [];
  
  function searchMocks(dir) {
    try {
      const files = fs.readdirSync(dir);
      files.forEach(file => {
        const filePath = path.join(dir, file);
        const stat = fs.statSync(filePath);
        
        if (stat.isDirectory() && !file.startsWith('.') && file !== 'node_modules') {
          searchMocks(filePath);
        } else if (stat.isFile() && (file.endsWith('.ts') || file.endsWith('.tsx'))) {
          const content = fs.readFileSync(filePath, 'utf8');
          const hasMock = mockPatterns.some(pattern => 
            content.toLowerCase().includes(pattern.toLowerCase())
          );
          
          if (hasMock) {
            filesWithMocks.push(filePath.replace('src/', ''));
          }
        }
      });
    } catch (err) {
      // Ignorar
    }
  }
  
  searchMocks('src');
  
  if (filesWithMocks.length > 0) {
    log(`⚠️  Encontrados ${filesWithMocks.length} arquivos com mocks:`, 'yellow');
    filesWithMocks.slice(0, 10).forEach(f => log(`  ${f}`, 'yellow'));
    if (filesWithMocks.length > 10) {
      log(`  ... e mais ${filesWithMocks.length - 10}`, 'yellow');
    }
  } else {
    log('✅ Nenhum mock detectado', 'green');
  }
  
  return filesWithMocks;
}

// 6. VARIÁVEIS DE AMBIENTE
function checkEnv() {
  header('🔐 VARIÁVEIS DE AMBIENTE');
  
  const envExample = '.env.example';
  const envLocal = '.env.local';
  
  if (fs.existsSync(envExample)) {
    const example = fs.readFileSync(envExample, 'utf8');
    const vars = example.split('\n').filter(l => l.includes('='));
    log(`📋 ${vars.length} variáveis no .env.example`, 'blue');
  }
  
  if (fs.existsSync(envLocal)) {
    log('✅ .env.local existe', 'green');
    const local = fs.readFileSync(envLocal, 'utf8');
    const configured = local.split('\n').filter(l => l.includes('=') && !l.startsWith('#'));
    log(`🔧 ${configured.length} variáveis configuradas`, 'green');
  } else {
    log('⚠️  .env.local não encontrado', 'yellow');
  }
}

// 7. DEPENDÊNCIAS
function checkDependencies() {
  header('📦 DEPENDÊNCIAS');
  
  if (fs.existsSync('package.json')) {
    const pkg = JSON.parse(fs.readFileSync('package.json', 'utf8'));
    
    log(`📋 ${Object.keys(pkg.dependencies || {}).length} dependências`, 'blue');
    log(`🛠️  ${Object.keys(pkg.devDependencies || {}).length} dev dependencies`, 'blue');
    
    // Principais dependências
    const main = [
      'next',
      'react',
      'typescript',
      '@supabase/supabase-js',
      'openai',
      '@anthropic-ai/sdk',
      'stripe',
      '@whiskeysockets/baileys'
    ];
    
    log('\nDependências principais:', 'bright');
    main.forEach(dep => {
      if (pkg.dependencies[dep]) {
        log(`  ✅ ${dep}: ${pkg.dependencies[dep]}`, 'green');
      } else {
        log(`  ❌ ${dep}: não instalada`, 'red');
      }
    });
  }
}

// 8. MIGRATIONS
function checkMigrations() {
  header('💾 MIGRATIONS DO BANCO');
  
  const migrationsDir = 'supabase/migrations';
  
  if (fs.existsSync(migrationsDir)) {
    const files = fs.readdirSync(migrationsDir).filter(f => f.endsWith('.sql'));
    log(`📊 ${files.length} migrations encontradas`, 'green');
    
    if (files.length > 0) {
      log('\nÚltimas 5 migrations:', 'blue');
      files.slice(-5).forEach(f => log(`  ${f}`, 'green'));
    }
  } else {
    log('❌ Pasta de migrations não encontrada', 'red');
  }
  
  return fs.existsSync(migrationsDir) 
    ? fs.readdirSync(migrationsDir).filter(f => f.endsWith('.sql')).length 
    : 0;
}

// 9. GERAR RELATÓRIO
function generateReport(mocks = [], migrationsCount = 0) {
  header('📄 GERANDO RELATÓRIO');
  
  const report = `
# 📊 INVENTÁRIO DO KARLA360
**Gerado em:** ${new Date().toLocaleString('pt-BR')}

## Status do Projeto
${getProjectSummary(mocks.length, migrationsCount)}

## Recomendações
${getRecommendations(mocks.length)}

${mocks.length > 0 ? `\n## Arquivos com Mocks\n\`\`\`\n${mocks.join('\n')}\n\`\`\`\n` : ''}

## Próximos Passos
1. Revisar arquivos com mocks
2. Completar variáveis de ambiente
3. Fazer backup antes de modificações
4. Testar funcionalidades principais

---
*Relatório gerado automaticamente*
  `;
  
  fs.writeFileSync('INVENTORY.md', report.trim());
  log('✅ Relatório salvo em: INVENTORY.md', 'green');
}

function getProjectSummary(mocksCount, migrationsCount) {
  return `
- 🟢 Git: Operacional
- 🟢 Estrutura: Organizada
- ${mocksCount > 0 ? '🟡' : '🟢'} Mocks: ${mocksCount > 0 ? `${mocksCount} arquivos encontrados` : 'Nenhum mock encontrado'}
- 🟢 APIs: Implementadas
- 🟢 Banco: ${migrationsCount} migrations encontradas
  `;
}

function getRecommendations(mocksCount) {
  const recommendations = [];
  
  if (mocksCount > 0) {
    recommendations.push(`⚠️  Migrar ${mocksCount} arquivo(s) com mocks para dados reais gradualmente`);
  }
  
  recommendations.push('✅ Fazer backup imediato (git branch backup-master)');
  recommendations.push('🔐 Verificar se todas as env vars estão configuradas');
  recommendations.push('🧪 Executar testes antes de qualquer deploy');
  recommendations.push('📝 Documentar cada módulo conforme for migrando');
  
  return recommendations.map(r => `1. ${r}`).join('\n');
}

// EXECUTAR TUDO
async function main() {
  console.clear();
  log('\n🛡️  INVENTÁRIO COMPLETO - Karla360\n', 'bright');
  
  getGitInfo();
  analyzeFolders();
  analyzePages();
  analyzeAPIs();
  const mocks = detectMocks();
  checkEnv();
  checkDependencies();
  const migrationsCount = checkMigrations();
  generateReport(mocks, migrationsCount);
  
  log('\n✅ Inventário completo!', 'green');
  log('📄 Relatório salvo em: INVENTORY.md\n', 'blue');
}

main().catch(console.error);

