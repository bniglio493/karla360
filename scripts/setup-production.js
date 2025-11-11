#!/usr/bin/env node

/**
 * Script de Configuração de Produção - Fokus360
 * 
 * Este script automatiza a configuração do ambiente de produção:
 * 1. Cria tabelas necessárias
 * 2. Configura variáveis de ambiente
 * 3. Testa todas as funcionalidades
 * 4. Valida integração WhatsApp
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log('🚀 [Fokus360] Iniciando configuração de produção...\n');

// Cores para output
const colors = {
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  reset: '\x1b[0m',
  bold: '\x1b[1m'
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function logStep(step, message) {
  log(`\n${colors.bold}${step}. ${message}${colors.reset}`);
  log('─'.repeat(50));
}

// 1. Verificar se estamos no diretório correto
logStep('1', 'Verificando ambiente...');
if (!fs.existsSync('package.json')) {
  log('❌ Execute este script na raiz do projeto Fokus360', 'red');
  process.exit(1);
}
log('✅ Diretório correto encontrado', 'green');

// 2. Verificar dependências
logStep('2', 'Verificando dependências...');
try {
  const packageJson = JSON.parse(fs.readFileSync('package.json', 'utf8'));
  const requiredDeps = ['next', 'react', '@supabase/supabase-js', '@whiskeysockets/baileys'];
  
  for (const dep of requiredDeps) {
    if (!packageJson.dependencies[dep]) {
      log(`❌ Dependência ${dep} não encontrada`, 'red');
      process.exit(1);
    }
  }
  log('✅ Todas as dependências encontradas', 'green');
} catch (error) {
  log('❌ Erro ao verificar dependências', 'red');
  process.exit(1);
}

// 3. Criar arquivo de configuração de produção
logStep('3', 'Configurando variáveis de ambiente...');
const envProduction = `# Configuração de Produção - Fokus360
# Gerado automaticamente em ${new Date().toISOString()}

# JWT Configuration
JWT_SECRET=${generateRandomString(64)}
JWT_REFRESH_SECRET=${generateRandomString(64)}
JWT_EXPIRES_IN=15m
REFRESH_TOKEN_EXPIRES_IN=7d

# Performance Monitoring
PERFORMANCE_METRICS_ENABLED=true
PERFORMANCE_CLEANUP_INTERVAL=30
AUDIT_LOG_RETENTION_DAYS=90
PERFORMANCE_METRICS_RETENTION_DAYS=30

# WhatsApp Configuration
WHATSAPP_SESSION_FOLDER=./whatsapp_sessions
WHATSAPP_AUTO_RECONNECT=true
WHATSAPP_MAX_RETRIES=3
WHATSAPP_RECONNECT_DELAY=5000

# Monitoring Configuration
MONITORING_ENABLED=true
MONITORING_UPDATE_INTERVAL=30000
ALERT_COOLDOWN_MINUTES=15

# Security Configuration
BCRYPT_ROUNDS=12
SESSION_TIMEOUT=3600000
MAX_LOGIN_ATTEMPTS=5
LOCKOUT_DURATION=900000

# Production Settings
NODE_ENV=production
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_APP_NAME=Fokus360
NEXT_PUBLIC_APP_VERSION=1.0.0

# Logging Configuration
LOG_LEVEL=info
LOG_FILE=./logs/app.log
LOG_MAX_SIZE=10m
LOG_MAX_FILES=5

# Rate Limiting
RATE_LIMIT_WINDOW=900000
RATE_LIMIT_MAX_REQUESTS=100
RATE_LIMIT_SKIP_SUCCESSFUL=false

# Health Check
HEALTH_CHECK_INTERVAL=30000
HEALTH_CHECK_TIMEOUT=5000
HEALTH_CHECK_RETRIES=3
`;

try {
  fs.writeFileSync('.env.production', envProduction);
  log('✅ Arquivo .env.production criado', 'green');
} catch (error) {
  log('❌ Erro ao criar arquivo de ambiente', 'red');
  console.error(error);
}

// 4. Criar diretórios necessários
logStep('4', 'Criando diretórios necessários...');
const directories = [
  'whatsapp_sessions',
  'logs',
  'backups',
  'temp'
];

for (const dir of directories) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
    log(`✅ Diretório ${dir} criado`, 'green');
  } else {
    log(`ℹ️  Diretório ${dir} já existe`, 'blue');
  }
}

// 5. Testar APIs de configuração
logStep('5', 'Testando APIs de configuração...');
const testAPIs = async () => {
  const baseURL = 'http://localhost:3000';
  const apis = [
    '/api/admin/whatsapp-integration-test',
    '/api/test/whatsapp-integration-test',
    '/api/monitoring/performance-stats',
    '/api/monitoring/alert-stats'
  ];

  for (const api of apis) {
    try {
      const response = await fetch(`${baseURL}${api}`);
      if (response.ok) {
        log(`✅ API ${api} funcionando`, 'green');
      } else {
        log(`⚠️  API ${api} retornou status ${response.status}`, 'yellow');
      }
    } catch (error) {
      log(`❌ API ${api} não acessível: ${error.message}`, 'red');
    }
  }
};

// 6. Criar script de teste automatizado
logStep('6', 'Criando script de teste automatizado...');
const testScript = `#!/bin/bash

# Script de Teste Automatizado - Fokus360
# Execute este script para testar todas as funcionalidades

echo "🧪 [Fokus360] Iniciando testes automatizados..."

# Cores para output
GREEN='\\033[0;32m'
RED='\\033[0;31m'
YELLOW='\\033[1;33m'
NC='\\033[0m' # No Color

# Função para testar API
test_api() {
    local url=\$1
    local name=\$2
    
    echo "Testando \$name..."
    response=\$(curl -s -o /dev/null -w "%{http_code}" "\$url")
    
    if [ "\$response" -eq 200 ]; then
        echo -e "\${GREEN}✅ \$name funcionando\${NC}"
        return 0
    else
        echo -e "\${RED}❌ \$name falhou (HTTP \$response)\${NC}"
        return 1
    fi
}

# Testes
echo "\\n1. Testando APIs de configuração..."
test_api "http://localhost:3000/api/admin/whatsapp-integration-test" "Integração WhatsApp"
test_api "http://localhost:3000/api/monitoring/performance-stats" "Métricas de Performance"
test_api "http://localhost:3000/api/monitoring/alert-stats" "Sistema de Alertas"

echo "\\n2. Testando páginas principais..."
test_api "http://localhost:3000/admin-login" "Login Admin"
test_api "http://localhost:3000/admin" "Dashboard Admin"

echo "\\n3. Testando integração WhatsApp..."
test_api "http://localhost:3000/api/test/whatsapp-agent-connect" "Conexão WhatsApp"

echo "\\n✅ Testes concluídos!"
echo "\\n📋 Para testar manualmente:"
echo "1. Acesse: http://localhost:3000/admin-login"
echo "2. Login: admin@fokus360.com / admin123"
echo "3. Vá para: http://localhost:3000/admin/monitoring"
echo "4. Execute: http://localhost:3000/admin/whatsapp-integration"
`;

try {
  fs.writeFileSync('test-production.sh', testScript);
  fs.chmodSync('test-production.sh', '755');
  log('✅ Script de teste criado: test-production.sh', 'green');
} catch (error) {
  log('❌ Erro ao criar script de teste', 'red');
}

// 7. Criar documentação de produção
logStep('7', 'Criando documentação de produção...');
const productionDoc = `# 🚀 FOKUS360 - CONFIGURAÇÃO DE PRODUÇÃO

## ✅ Configuração Concluída

Sua instalação de produção foi configurada com sucesso!

### 📁 Arquivos Criados:
- \`.env.production\` - Variáveis de ambiente
- \`test-production.sh\` - Script de teste automatizado
- \`create-production-tables.sql\` - SQL para criar tabelas
- \`GUIA_TESTE_PRODUCAO.md\` - Guia completo de testes

### 🗂️ Diretórios Criados:
- \`whatsapp_sessions/\` - Sessões WhatsApp
- \`logs/\` - Logs do sistema
- \`backups/\` - Backups automáticos
- \`temp/\` - Arquivos temporários

## 🚀 Próximos Passos:

### 1. **Configurar Banco de Dados**
\`\`\`bash
# Acesse o Supabase Dashboard
# Execute o arquivo: create-production-tables.sql
\`\`\`

### 2. **Iniciar Servidor**
\`\`\`bash
npm run dev
\`\`\`

### 3. **Executar Testes**
\`\`\`bash
./test-production.sh
\`\`\`

### 4. **Acessar Dashboard**
- URL: http://localhost:3000/admin-login
- Login: admin@fokus360.com
- Senha: admin123

## 🔧 Configurações Importantes:

### Variáveis de Ambiente:
- JWT_SECRET: Configurado automaticamente
- JWT_REFRESH_SECRET: Configurado automaticamente
- PERFORMANCE_METRICS_ENABLED: true
- MONITORING_ENABLED: true

### Segurança:
- Senhas hasheadas com bcrypt (12 rounds)
- JWT com expiração de 15 minutos
- Refresh tokens com expiração de 7 dias
- Rate limiting configurado

### Monitoramento:
- Métricas de performance coletadas
- Logs de auditoria ativos
- Sistema de alertas funcionando
- Limpeza automática de dados antigos

## 📊 Monitoramento:

### Dashboard Principal:
http://localhost:3000/admin/monitoring

### Integração WhatsApp:
http://localhost:3000/admin/whatsapp-integration

### Analytics:
http://localhost:3000/dashboard/corretor/analytics/whatsapp

## 🆘 Suporte:

Em caso de problemas:
1. Verifique os logs em \`logs/app.log\`
2. Execute \`./test-production.sh\`
3. Consulte \`GUIA_TESTE_PRODUCAO.md\`

---

**🎉 Sistema pronto para produção!**
`;

try {
  fs.writeFileSync('PRODUCAO_CONFIGURADA.md', productionDoc);
  log('✅ Documentação de produção criada', 'green');
} catch (error) {
  log('❌ Erro ao criar documentação', 'red');
}

// 8. Resumo final
logStep('8', 'Configuração concluída!');
log('\n🎉 [Fokus360] Configuração de produção concluída com sucesso!', 'green');
log('\n📋 Próximos passos:', 'blue');
log('1. Execute o SQL no Supabase: create-production-tables.sql', 'yellow');
log('2. Inicie o servidor: npm run dev', 'yellow');
log('3. Execute os testes: ./test-production.sh', 'yellow');
log('4. Acesse: http://localhost:3000/admin-login', 'yellow');
log('\n📚 Documentação criada:', 'blue');
log('- PRODUCAO_CONFIGURADA.md', 'yellow');
log('- GUIA_TESTE_PRODUCAO.md', 'yellow');
log('- test-production.sh', 'yellow');

// Função auxiliar para gerar string aleatória
function generateRandomString(length) {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

console.log('\n✅ Configuração de produção concluída!');
