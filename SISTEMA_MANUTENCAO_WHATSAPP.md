# 🛠️ Sistema de Manutenção Automática do WhatsApp

## 📋 Visão Geral

Este sistema foi criado para **prevenir e resolver automaticamente** problemas com o WhatsApp WS-Bot, evitando que você precise intervir manualmente quando o QR code não funciona ou a conexão falha.

## 🚀 Componentes do Sistema

### 1. **Monitor de Saúde** (`scripts/whatsapp-health-monitor.sh`)
- ✅ Verifica automaticamente a saúde do ws-bot
- ✅ Detecta problemas (bloqueado, desconectado, erro de autenticação)
- ✅ Executa recuperação automática
- ✅ Reinicia o serviço quando necessário

### 2. **Inicializador Inteligente** (`scripts/smart-system-start.sh`)
- ✅ Inicia todos os serviços na ordem correta
- ✅ Verifica se cada serviço está funcionando
- ✅ Executa recuperação automática se necessário
- ✅ Monitora continuamente a saúde do sistema

### 3. **API de Saúde** (`/api/whatsapp/health`)
- ✅ Endpoint para verificar status do WhatsApp
- ✅ Ações de recuperação via API
- ✅ Integração com frontend

### 4. **Hook React** (`useWhatsAppHealth`)
- ✅ Monitoramento automático no frontend
- ✅ Recuperação automática quando detecta problemas
- ✅ Estados visuais para o usuário

### 5. **Componente Visual** (`WhatsAppHealthStatus`)
- ✅ Status visual da saúde do WhatsApp
- ✅ Botões de recuperação manual
- ✅ Indicadores em tempo real

## 🔧 Como Usar

### Iniciar o Sistema Completo
```bash
# Iniciar tudo automaticamente
./scripts/smart-system-start.sh

# Ou apenas o monitor de saúde
./scripts/whatsapp-health-monitor.sh monitor
```

### Verificar Status
```bash
# Status do sistema completo
./scripts/smart-system-start.sh status

# Status apenas do WhatsApp
./scripts/whatsapp-health-monitor.sh status

# Via API
curl http://localhost:3000/api/whatsapp/health
```

### Recuperação Manual
```bash
# Resetar autenticação
./scripts/whatsapp-health-monitor.sh reset

# Reiniciar ws-bot
./scripts/whatsapp-health-monitor.sh restart

# Via API
curl -X POST http://localhost:3000/api/whatsapp/health \
  -H "Content-Type: application/json" \
  -d '{"action": "reset_and_init"}'
```

## 🎯 Problemas que o Sistema Resolve Automaticamente

### ❌ **Problema**: QR Code não aparece
**✅ Solução**: 
- Detecta estado "blocked" ou "closed"
- Executa reset de autenticação
- Reinicializa o ws-bot
- Gera novo QR code

### ❌ **Problema**: Erro 401 Connection Failure
**✅ Solução**:
- Identifica sessão expirada
- Reseta autenticação automaticamente
- Reconecta WebSocket

### ❌ **Problema**: ws-bot não responde
**✅ Solução**:
- Detecta processo não rodando
- Reinicia ws-bot completamente
- Verifica saúde após reinicialização

### ❌ **Problema**: WhatsApp desconectado
**✅ Solução**:
- Monitora estado de conexão
- Executa inicialização automática
- Mantém QR code disponível

## 🔄 Fluxo de Recuperação Automática

```mermaid
graph TD
    A[Sistema Iniciado] --> B[Monitor Verifica Saúde]
    B --> C{ws-bot Rodando?}
    C -->|Não| D[Reiniciar ws-bot]
    C -->|Sim| E{Estado Saudável?}
    E -->|Não| F[Analisar Problema]
    E -->|Sim| G[✅ Tudo OK]
    F --> H{Estado = blocked?}
    H -->|Sim| I[Reset Auth + Init]
    H -->|Não| J{Estado = closed?}
    J -->|Sim| K[Init Bot]
    J -->|Não| L[Reiniciar Completo]
    D --> M[Aguardar Inicialização]
    I --> N[Aguardar Reconexão]
    K --> N
    L --> M
    M --> O[Verificar Saúde]
    N --> O
    O --> P{Recuperação OK?}
    P -->|Sim| G
    P -->|Não| Q[Reiniciar Completo]
    Q --> M
```

## 📊 Estados do Sistema

| Estado | Ícone | Descrição | Ação Automática |
|--------|-------|-----------|-----------------|
| `open` | ✅ | Conectado e funcionando | Nenhuma |
| `connecting` | 🔄 | Conectando | Aguardar |
| `blocked` | ⚠️ | Bloqueado/Expirado | Reset + Init |
| `closed` | 🔴 | Desconectado | Init |
| `error` | ❌ | Erro interno | Reiniciar |

## 🎛️ Configurações

### Intervalos de Verificação
- **Monitor**: 30 segundos
- **Hook React**: 30 segundos
- **QR Code**: 10 segundos

### Timeouts
- **Conexão WebSocket**: 10 segundos
- **API calls**: 5-10 segundos
- **Inicialização**: 15 segundos

### Recuperação Automática
- **Tentativas máximas**: 3
- **Backoff**: Exponencial (1s, 2s, 4s)
- **Reinicialização**: Após 3 falhas

## 🚨 Alertas e Logs

### Logs do Sistema
```bash
# Logs do monitor
tail -f /tmp/whatsapp-health.log

# Logs do ws-bot
tail -f /tmp/ws-bot-startup.log

# Logs do Next.js
tail -f /tmp/nextjs-startup.log
```

### Monitoramento Visual
- **Badge verde**: ✅ Sistema saudável
- **Badge amarelo**: ⚠️ Problemas detectados
- **Badge vermelho**: 🔴 Sistema offline
- **Badge azul**: 🔄 Conectando

## 🔧 Manutenção Preventiva

### Verificações Diárias
```bash
# Verificar status geral
./scripts/smart-system-start.sh status

# Verificar logs de erro
grep -i error /tmp/whatsapp-health.log

# Verificar uso de recursos
lsof -i :8080
lsof -i :3000
```

### Limpeza de Logs
```bash
# Limpar logs antigos (manter últimos 7 dias)
find /tmp -name "*.log" -mtime +7 -delete
```

## 🆘 Resolução de Problemas

### Problema: Monitor não inicia
```bash
# Verificar permissões
chmod +x scripts/whatsapp-health-monitor.sh

# Verificar dependências
which jq curl lsof
```

### Problema: API não responde
```bash
# Verificar se Next.js está rodando
curl http://localhost:3000/api/whatsapp/health

# Verificar logs
tail -f /tmp/nextjs-startup.log
```

### Problema: ws-bot não reinicia
```bash
# Matar processo manualmente
lsof -i :8080 | grep LISTEN | awk '{print $2}' | xargs kill -9

# Iniciar manualmente
cd ws-bot && npm start
```

## 📈 Benefícios

### ✅ **Para o Usuário**
- QR code sempre disponível
- Sem necessidade de intervenção manual
- Status visual claro do sistema
- Recuperação automática transparente

### ✅ **Para o Desenvolvedor**
- Menos tickets de suporte
- Sistema mais estável
- Logs detalhados para debug
- Monitoramento proativo

### ✅ **Para o Sistema**
- Maior uptime
- Menos falhas de conexão
- Recuperação rápida de problemas
- Monitoramento contínuo

## 🎯 Próximos Passos

1. **Integrar com sistema de notificações** (email, Slack)
2. **Dashboard de métricas** (uptime, falhas, recuperações)
3. **Alertas proativos** antes de problemas críticos
4. **Backup automático** de sessões WhatsApp
5. **Escalabilidade** para múltiplas instâncias

---

## 📞 Suporte

Se encontrar problemas que o sistema não resolve automaticamente:

1. **Verificar logs**: `/tmp/whatsapp-health.log`
2. **Executar diagnóstico**: `./scripts/whatsapp-health-monitor.sh check`
3. **Reiniciar sistema**: `./scripts/smart-system-start.sh restart`
4. **Contatar suporte** com logs detalhados

**Sistema criado para garantir que o WhatsApp sempre funcione! 🚀**
