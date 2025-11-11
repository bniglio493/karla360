# 🚀 INÍCIO RÁPIDO DIÁRIO - KARLA360

**Última Atualização:** 29/01/2025  
**Versão:** v1.0.40 - Otimizado e Testado

---

## ⚡ FORMA MAIS SIMPLES (RECOMENDADO)

Abra o terminal na pasta do projeto e execute:

```bash
npm run start:full
```

**PRONTO!** 🎉 

O sistema vai:
1. ✅ Parar processos antigos automaticamente
2. ✅ Iniciar o ws-bot (WhatsApp)
3. ✅ Iniciar o Next.js
4. ✅ Mostrar todos os links prontos

---

## 📱 ACESSOS RÁPIDOS

Após iniciar, acesse:

- **🏠 Sistema Principal:** http://localhost:3000
- **📬 Inbox:** http://localhost:3000/dashboard/corretor/inbox
- **🤖 Agentes IA:** http://localhost:3000/dashboard/corretor/agentes-ia
- **📊 CRM:** http://localhost:3000/dashboard/corretor/crm
- **🏠 Propriedades:** http://localhost:3000/dashboard/corretor/properties
- **🔗 Portais:** http://localhost:3000/dashboard/corretor/portals
- **💳 Billing:** http://localhost:3000/dashboard/corretor/billing

---

## 🔑 LOGIN PADRÃO

Use essas credenciais para fazer login:

```
📧 Email: corretor@karla360.com
🔒 Senha: 123456
```

---

## 🆘 SE DER ERRO

### 1️⃣ Permissão Negada
```bash
chmod +x start-system.sh
npm run start:full
```

### 2️⃣ Porta já em uso
```bash
# O script já resolve isso automaticamente!
# Apenas execute novamente:
npm run start:full
```

### 3️⃣ WhatsApp não conectado
```bash
npm run whatsapp:fix
```

### 4️⃣ Erro no CRM (supabase.from is not a function)
```bash
# Este erro foi corrigido na v1.0.35
# Se ainda aparecer, reinicie o servidor:
pkill -f "next dev" && npm run dev
```

### 5️⃣ Erro 401 nas APIs
```bash
# Problema de autenticação - faça logout e login novamente
# Ou limpe os cookies do navegador
```

### 6️⃣ Nada funciona
```bash
# Limpar tudo e reinstalar:
rm -rf node_modules ws-bot/node_modules
npm install
cd ws-bot && npm install && cd ..
npm run start:full
```

### 7️⃣ Dashboards lentos
```bash
# Limpar cache e atualizar estatísticas
curl -X POST http://localhost:3000/api/admin/cache/stats
npm run refresh:stats

# Verificar performance
npm run measure:performance
```

### 8️⃣ Testes falhando
```bash
# Limpar cache do Jest
npm test -- --clearCache

# Executar apenas testes que importam
npm test -- --testPathPattern="dashboard|stripe"
```

---

## 📊 COMANDOS ÚTEIS

```bash
# Ver logs do WhatsApp
tail -f logs/ws-bot.log

# Ver status do WhatsApp
curl http://localhost:8080/status

# Testar APIs de propriedades
curl http://localhost:3000/api/properties

# Testar APIs de portais
curl http://localhost:3000/api/portals

# Verificar status do servidor
curl -s -o /dev/null -w "%{http_code}" http://localhost:3000

# Parar tudo (Ctrl+C no terminal)
# O sistema para automaticamente quando você fecha o terminal
```

## ⚡ COMANDOS DE OTIMIZAÇÃO E PERFORMANCE (NOVO)

```bash
# Medir performance das queries do banco
npm run measure:performance

# Atualizar estatísticas do dashboard (refresh manual)
npm run refresh:stats

# Configurar atualização automática via cron (a cada 15 min)
npm run setup:cron

# Ver estatísticas do sistema de cache
curl http://localhost:3000/api/admin/cache/stats

# Limpar cache do sistema
curl -X POST http://localhost:3000/api/admin/cache/stats

# Executar todos os testes (unit + integração + E2E)
npm run test:all

# Apenas testes unitários
npm test

# Testes E2E com Playwright
npm run test:e2e
```

---

## 🎯 ROTINA DIÁRIA COMPLETA

### 🌅 INICIAR O DIA:

1. Abrir terminal na pasta do projeto
2. Executar: `npm run start:full`
3. Aguardar 10-15 segundos
4. Acessar: http://localhost:3000
5. Fazer login com `corretor@karla360.com`
6. Verificar propriedades em `/dashboard/corretor/properties`
7. Configurar portais em `/dashboard/corretor/portals`
8. (Opcional) Verificar performance: `npm run measure:performance`
9. Começar a trabalhar! 🚀

### 📈 OPCIONAL - OTIMIZAÇÕES:

**Primeira vez apenas:**
```bash
# Configurar atualização automática de estatísticas
npm run setup:cron
```

**Se quiser atualizar estatísticas manualmente:**
```bash
npm run refresh:stats
```

### 🌙 FINALIZAR O DIA:

1. Pressionar `Ctrl+C` no terminal
2. Fechar o terminal
3. **PRONTO!** Tudo será parado automaticamente

### 🔧 MANUTENÇÃO PERIÓDICA (opcional):

**A cada semana:**
```bash
# Verificar performance do sistema
npm run measure:performance

# Executar todos os testes
npm run test:all
```

**Se sistema estiver lento:**
```bash
# Limpar cache e atualizar estatísticas
curl -X POST http://localhost:3000/api/admin/cache/stats
npm run refresh:stats
```

---

## ❓ PERGUNTAS FREQUENTES

### "Preciso fazer algo especial na primeira vez do dia?"
**Não!** Apenas `npm run start:full` e pronto.

### "E se o computador travou ontem?"
**Sem problema!** O script limpa processos antigos automaticamente.

### "Preciso conectar o WhatsApp todo dia?"
**Não!** A sessão fica salva. Só precisa conectar 1x ou se desconectar.

### "Como sei se tudo está funcionando?"
Você verá algo assim no final:
```
✅ INICIALIZAÇÃO CONCLUÍDA!
🟢 ws-bot:     http://localhost:8080
🟢 Next.js:    http://localhost:3000
```

### "Quanto tempo demora para iniciar?"
**10-15 segundos** após executar o comando.

### "Como configurar os portais imobiliários?"
Acesse `/dashboard/corretor/portals` e configure as credenciais de cada portal (ZAP, Viva Real, etc.).

### "Como adicionar propriedades?"
Acesse `/dashboard/corretor/properties` e use o botão "Adicionar Propriedade" com upload de fotos.

### "O que fazer se o CRM não carregar?"
Faça logout e login novamente, ou limpe os cookies do navegador.

### "Como medir performance do sistema?"
Execute `npm run measure:performance` para ver tempo de resposta das queries principais.

### "O cache está funcionando?"
Verifique com: `curl http://localhost:3000/api/admin/cache/stats`

### "Quanto tempo os dados ficam em cache?"
- Dashboard metrics: 3 minutos
- Dados Stripe: 30 minutos
- Configurações LLM: 10 minutos

### "Preciso atualizar as estatísticas manualmente?"
Não obrigatório. Configure cron com `npm run setup:cron` para atualização automática a cada 15 minutos.

### "Como vejo se os testes estão passando?"
Execute `npm test` para testes unitários ou `npm run test:all` para todos os testes.

---

## 🔧 VERSÃO DO SISTEMA

**Versão Atual:** v1.0.40  
**Última Feature:** FASE 3 - Otimização e Performance  
**Data:** 29/01/2025

**Funcionalidades Ativas:**
- ✅ WhatsApp Web conectado
- ✅ Inbox em tempo real
- ✅ Agentes IA completos
- ✅ CRM com pipeline (otimizado com índices)
- ✅ Google Calendar integrado
- ✅ Qualificação automática de leads
- ✅ Gestão de Propriedades completa
- ✅ Upload de fotos com drag & drop
- ✅ Busca avançada e filtros
- ✅ Integração com portais PT+BR
- ✅ Billing Stripe integrado
- ✅ **NOVO:** Sistema de cache em memória
- ✅ **NOVO:** 12 índices otimizados no banco
- ✅ **NOVO:** 77 testes automatizados (32 unit + 25 integração + 20 E2E)
- ✅ **NOVO:** CI/CD configurado (GitHub Actions)

---

## 🆕 NOVIDADES DA VERSÃO 1.0.40

### ⚡ **OTIMIZAÇÕES DE PERFORMANCE**
- **12 índices otimizados** no banco de dados
- **Sistema de cache em memória** (3-30 min TTL)
- **Queries até 10x mais rápidas** nos dashboards
- **Garbage collection automático** do cache
- **API de estatísticas de cache** para monitoramento

### 🧪 **TESTES AUTOMATIZADOS**
- **32 testes unitários** (Jest)
- **25 testes de integração** (APIs HTTP)
- **20 testes E2E** (Playwright)
- **CI/CD configurado** (GitHub Actions)
- **Cobertura:** ~30% do código crítico

### 📊 **MONITORAMENTO E FERRAMENTAS**
- **Script de medição de performance** (`npm run measure:performance`)
- **Script de refresh automático** (`npm run refresh:stats`)
- **Cron job configurável** para atualizações periódicas
- **API de estatísticas** (`/api/admin/cache/stats`)

### 🔒 **SEGURANÇA E QUALIDADE**
- **RLS (Row Level Security)** habilitado e testado
- **Triggers corrigidos** para funcionar com RLS
- **Métricas reais** nos dashboards (sem mocks)
- **Validação automática** via testes

---

## 💡 DICAS PRO

### 1️⃣ Alias Rápido

Crie um alias no seu terminal para ficar ainda mais rápido:

```bash
# Adicione no seu ~/.zshrc ou ~/.bashrc:
alias karla="cd /Users/brunoniglio/fokus360 && npm run start:full"
alias karla-test="cd /Users/brunoniglio/fokus360 && npm run test:all"
alias karla-perf="cd /Users/brunoniglio/fokus360 && npm run measure:performance"
```

Depois, de **qualquer pasta**, apenas digite:
```bash
karla              # Inicia o sistema
karla-test         # Executa todos os testes
karla-perf         # Mede performance
```

### 2️⃣ Verificar Saúde do Sistema

```bash
# Script rápido para verificar tudo
curl http://localhost:3000/api/admin/cache/stats && \
curl http://localhost:8080/status && \
echo "✅ Sistema operacional"
```

### 3️⃣ Logs em Tempo Real

```bash
# Terminal 1: Sistema
npm run start:full

# Terminal 2: Logs WhatsApp
tail -f logs/ws-bot.log

# Terminal 3: Performance
watch -n 5 'npm run measure:performance'
```

---

**🎉 Desenvolvido para ser SIMPLES e RÁPIDO!**  
**Qualquer dúvida, consulte este arquivo primeiro.**

