# 🚀 GUIA DE INICIALIZAÇÃO COMPLETA DO SISTEMA

**Sistema:** Karla360 CRM  
**Data:** 22/10/2025  
**Versão:** 1.0

---

## ✨ NOVIDADE: Inicialização Automática

Agora você tem **3 formas** de iniciar o sistema:

### 🎯 Opção 1: Script Completo (RECOMENDADO)
```bash
npm run start:full
```
**OU**
```bash
npm run start:system
```
**OU**
```bash
./start-system.sh
```

### 📝 Opção 2: Manual (como antes)
```bash
# Terminal 1: ws-bot
cd ws-bot && npm start

# Terminal 2: Next.js
npm run dev
```

### ⚡ Opção 3: Next.js apenas
```bash
npm run dev
```
*Nota: Você precisará iniciar o ws-bot manualmente*

---

## 🎨 O que o Script Completo Faz

O `start-system.sh` executa **automaticamente** todos os passos necessários:

### ✅ Passo 1: Verificar Dependências
- Node.js
- npm
- Supabase CLI (opcional)

### ✅ Passo 2: Limpar Processos Antigos
- Para ws-bot (porta 8080)
- Para Next.js (porta 3000)
- Libera as portas

### ✅ Passo 3: Verificar Configurações
- Verifica `.env.local`
- Copia de `env.example` se necessário
- Valida variáveis essenciais

### ✅ Passo 4: Iniciar WhatsApp Bot
- Verifica dependências
- Inicia ws-bot em background
- Aguarda inicialização (10s)
- Verifica se está rodando
- Testa conectividade
- **Mostra status do WhatsApp**

### ✅ Passo 5: Verificar Supabase
- Verifica se Supabase local está rodando
- Mostra URL da API local

### ✅ Passo 6: Preparar Logs
- Cria diretório `logs/`
- Gera arquivo de log da sessão

### ✅ Passo 7: Teste de Conectividade
- Testa ws-bot
- Valida respostas

### ✅ Passo 8: Iniciar Next.js
- Verifica dependências
- Inicia Next.js
- **Sistema pronto para uso!**

---

## 📊 Saída Esperada

Quando você executar `npm run start:full`, verá algo assim:

```
╔════════════════════════════════════════════════════════════╗
║                                                            ║
║         ██╗  ██╗ █████╗ ██████╗ ██╗      █████╗          ║
║         ██║ ██╔╝██╔══██╗██╔══██╗██║     ██╔══██╗         ║
║         █████╔╝ ███████║██████╔╝██║     ███████║         ║
║         ██╔═██╗ ██╔══██║██╔══██╗██║     ██╔══██║         ║
║         ██║  ██╗██║  ██║██║  ██║███████╗██║  ██║         ║
║         ╚═╝  ╚═╝╚═╝  ╚═╝╚═╝  ╚═╝╚══════╝╚═╝  ╚═╝         ║
║                                                            ║
║             Sistema de Inicialização Automática           ║
║                    Karla360 CRM v1.0                      ║
║                                                            ║
╚════════════════════════════════════════════════════════════╝

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📋 INÍCIO DA INICIALIZAÇÃO DO SISTEMA
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

╔════════════════════════════════════════════╗
║  PASSO 1: Verificando Dependências        ║
╚════════════════════════════════════════════╝

✅ [15:30:45] Node.js instalado: v18.17.0
✅ [15:30:45] npm instalado: v9.8.1
✅ [15:30:45] Supabase CLI instalado: 1.123.4

╔════════════════════════════════════════════╗
║  PASSO 2: Limpando Processos Antigos      ║
╚════════════════════════════════════════════╝

✅ [15:30:46] ws-bot parado com sucesso
ℹ️  [15:30:46] Next.js não estava rodando
✅ [15:30:48] Portas liberadas

╔════════════════════════════════════════════╗
║  PASSO 3: Verificando Configurações       ║
╚════════════════════════════════════════════╝

✅ [15:30:48] Arquivo .env.local encontrado
✅ [15:30:48] NEXT_PUBLIC_SUPABASE_URL configurado
✅ [15:30:48] NEXT_PUBLIC_SUPABASE_ANON_KEY configurado

╔════════════════════════════════════════════╗
║  PASSO 4: Iniciando WhatsApp Bot          ║
╚════════════════════════════════════════════╝

✅ [15:30:48] Dependências do ws-bot instaladas
[15:30:49] Iniciando ws-bot...
ℹ️  [15:30:49] ws-bot iniciado com PID: 12345
[15:30:49] Aguardando ws-bot inicializar (10 segundos)...

⏳ Aguardando... 10/10s

[15:31:01] Verificando se ws-bot está rodando...
✅ [15:31:03] ws-bot está rodando na porta 8080
✅ [15:31:03] ws-bot respondendo a requests
✅ [15:31:03] WhatsApp está CONECTADO! 📱

╔════════════════════════════════════════════╗
║  PASSO 5: Verificando Supabase            ║
╚════════════════════════════════════════════╝

✅ [15:31:03] Supabase local está rodando
ℹ️  [15:31:03] API URL: http://localhost:54321

╔════════════════════════════════════════════╗
║  PASSO 6: Preparando Sistema de Logs      ║
╚════════════════════════════════════════════╝

✅ [15:31:03] Diretório logs/ criado
✅ [15:31:03] Log da sessão: logs/session-20251022-153103.log

╔════════════════════════════════════════════╗
║  PASSO 7: Teste de Conectividade          ║
╚════════════════════════════════════════════╝

✅ [15:31:03] ws-bot respondendo corretamente

╔════════════════════════════════════════════╗
║  PASSO 8: Iniciando Next.js               ║
╚════════════════════════════════════════════╝

✅ [15:31:03] Dependências do Next.js instaladas
[15:31:03] Iniciando Next.js em modo desenvolvimento...
ℹ️  [15:31:03] Logs do Next.js serão salvos em: logs/nextjs.log

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
✅ INICIALIZAÇÃO CONCLUÍDA!
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

╔════════════════════════════════════════════════════════════╗
║  📊 RESUMO DO SISTEMA                                      ║
╠════════════════════════════════════════════════════════════╣
║                                                            ║
║  🟢 ws-bot:     http://localhost:8080                     ║
║  🟢 Next.js:    http://localhost:3000                     ║
║  📁 Logs:       ./logs/                                   ║
║                                                            ║
║  📱 Inbox:      http://localhost:3000/dashboard/corretor/inbox  ║
║  🤖 Agentes:    http://localhost:3000/dashboard/corretor/agentes-ia  ║
║                                                            ║
╠════════════════════════════════════════════════════════════╣
║  🔧 COMANDOS ÚTEIS:                                        ║
║                                                            ║
║  • Ver logs ws-bot:    tail -f logs/ws-bot.log            ║
║  • Ver logs Next.js:   tail -f logs/nextjs.log            ║
║  • Status ws-bot:      curl http://localhost:8080/status  ║
║  • Conectar WhatsApp:  ./ws-bot/auto-fix.sh               ║
║  • Testar inbox:       node test-inbox-flow.js            ║
║                                                            ║
╚════════════════════════════════════════════════════════════╝

⚡ Iniciando Next.js agora...

> karla360@1.0.0 dev
> next dev

  ▲ Next.js 14.0.4
  - Local:        http://localhost:3000

 ✓ Ready in 2.3s
```

---

## 📂 Estrutura de Logs

Após iniciar, você terá:

```
logs/
├── ws-bot.log                    # Logs do ws-bot
├── nextjs.log                    # Logs do Next.js (futuro)
└── session-20251022-153103.log   # Log da sessão atual
```

---

## 🔍 Como Ver os Logs

### Ver logs do ws-bot em tempo real:
```bash
tail -f logs/ws-bot.log
```

### Ver logs de todas as sessões:
```bash
ls -lah logs/
```

### Ver log de uma sessão específica:
```bash
cat logs/session-20251022-153103.log
```

---

## 🐛 Troubleshooting

### ❌ Script não executa
```bash
# Dar permissão de execução
chmod +x start-system.sh

# Tentar novamente
./start-system.sh
```

---

### ❌ WhatsApp não está conectado
**Mensagem:**
```
⚠️  WhatsApp NÃO está conectado
ℹ️  Execute: ./ws-bot/auto-fix.sh para conectar
```

**Solução:**
```bash
./ws-bot/auto-fix.sh
```

**OU use o npm script:**
```bash
npm run whatsapp:fix
```

---

### ❌ ws-bot não está respondendo
**Mensagem:**
```
❌ ws-bot NÃO está rodando!
ℹ️  Verifique os logs em: logs/ws-bot.log
```

**Solução:**
```bash
# Ver o que aconteceu
cat logs/ws-bot.log

# Iniciar manualmente
cd ws-bot && npm start
```

---

### ❌ Porta 8080 já em uso
**Solução:**
```bash
# Encontrar processo
lsof -i :8080

# Matar processo (substitua PID)
kill -9 <PID>

# Ou usar o script que faz isso automaticamente
npm run start:full
```

---

### ❌ Porta 3000 já em uso
**Solução:**
```bash
# Encontrar processo
lsof -i :3000

# Matar processo (substitua PID)
kill -9 <PID>

# Ou usar o script que faz isso automaticamente
npm run start:full
```

---

## 📋 Scripts Disponíveis

### Inicialização:
```bash
npm run start:full       # Inicia TODO o sistema (RECOMENDADO)
npm run start:system     # Alias para start:full
npm run dev             # Inicia apenas Next.js
```

### WhatsApp:
```bash
npm run whatsapp:fix     # Conecta/reconecta WhatsApp
```

### Testes:
```bash
npm run test:inbox       # Testa fluxo de mensagens
```

### Logs:
```bash
tail -f logs/ws-bot.log  # Ver logs ws-bot
```

---

## ✅ Checklist de Inicialização

Após executar `npm run start:full`, verifique:

- [ ] ws-bot está rodando (porta 8080)
- [ ] WhatsApp está conectado (mensagem "WhatsApp está CONECTADO! 📱")
- [ ] Next.js está rodando (porta 3000)
- [ ] Pode acessar `http://localhost:3000`
- [ ] Pode acessar o inbox
- [ ] Logs estão sendo gerados em `logs/`

---

## 🎯 Casos de Uso

### Uso diário (desenvolvimento):
```bash
npm run start:full
```
*Inicia tudo automaticamente e mostra logs do Next.js*

---

### Reiniciar após mudanças no ws-bot:
```bash
# Ctrl+C para parar Next.js
npm run start:full
```
*O script para processos antigos automaticamente*

---

### Conectar WhatsApp após reinício:
```bash
npm run whatsapp:fix
```
*Reseta e conecta WhatsApp automaticamente*

---

### Verificar se mensagens estão chegando:
```bash
npm run test:inbox
```
*Testa todo o fluxo de mensagens*

---

## 🚀 Melhorias Futuras

- [ ] Adicionar auto-restart do ws-bot se cair
- [ ] Adicionar health check periódico
- [ ] Integrar logs do Next.js no arquivo
- [ ] Adicionar dashboard de status
- [ ] Criar versão para produção

---

## 📝 Changelog

### v1.0 (22/10/2025)
- ✅ Script de inicialização completo
- ✅ Verificação de dependências
- ✅ Limpeza automática de processos
- ✅ Logs organizados
- ✅ Testes de conectividade
- ✅ Status visual do WhatsApp
- ✅ npm scripts adicionados

---

**Desenvolvido com ❤️ para o sistema Karla360**  
**Script de inicialização criado em 22/10/2025**

