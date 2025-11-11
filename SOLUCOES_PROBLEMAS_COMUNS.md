# 🆘 SOLUÇÕES PARA PROBLEMAS COMUNS - KARLA360

**Data:** 23/10/2025  
**Versão:** v1.0.34

---

## 🎯 PROBLEMAS MAIS COMUNS E SOLUÇÕES RÁPIDAS

### ❌ 1. "Permission denied" ao executar o script

**Sintoma:**
```bash
$ ./iniciar.sh
-bash: ./iniciar.sh: Permission denied
```

**Solução:**
```bash
chmod +x iniciar.sh
chmod +x start-system.sh
./iniciar.sh
```

---

### ❌ 2. "Port 3000 already in use"

**Sintoma:**
```
Error: listen EADDRINUSE: address already in use :::3000
```

**Solução Automática:**
```bash
npm run start:full
# O script já mata processos antigos automaticamente
```

**Solução Manual:**
```bash
# Encontrar processo na porta 3000
lsof -i :3000

# Matar processo (substitua PID)
kill -9 <PID>

# Ou matar direto
lsof -i :3000 | grep LISTEN | awk '{print $2}' | xargs kill -9

# Iniciar novamente
npm run dev
```

---

### ❌ 3. "Port 8080 already in use" (ws-bot)

**Sintoma:**
```
Error: listen EADDRINUSE: address already in use :::8080
```

**Solução Automática:**
```bash
npm run start:full
# O script já mata processos antigos automaticamente
```

**Solução Manual:**
```bash
# Matar processo na porta 8080
lsof -i :8080 | grep LISTEN | awk '{print $2}' | xargs kill -9

# Reiniciar
cd ws-bot && npm start
```

---

### ❌ 4. WhatsApp não está conectado

**Sintoma:**
- Mensagem: "WhatsApp NÃO está conectado"
- Ou: Não aparece QR Code
- Ou: QR Code expirou

**Solução:**
```bash
npm run whatsapp:fix
```

**OU manualmente:**
```bash
# Limpar sessão antiga
rm -rf baileys_session/
rm -rf whatsapp_sessions/

# Reiniciar ws-bot
cd ws-bot
npm start
```

Depois:
1. Acesse: http://localhost:3000/dashboard/corretor/inbox
2. Clique em "Gerar QR Code"
3. Escaneie com seu WhatsApp
4. Aguarde conectar

---

### ❌ 5. "Module not found" ou erros de dependências

**Sintoma:**
```
Error: Cannot find module 'next'
Module not found: Can't resolve '@supabase/supabase-js'
```

**Solução:**
```bash
# Reinstalar dependências do projeto principal
rm -rf node_modules
npm install

# Reinstalar dependências do ws-bot
cd ws-bot
rm -rf node_modules
npm install
cd ..

# Reiniciar
npm run start:full
```

---

### ❌ 6. ws-bot não inicia ou trava

**Sintoma:**
- ws-bot não responde em http://localhost:8080
- Logs mostram erros
- Processo morre sozinho

**Solução:**
```bash
# 1. Ver logs para entender o erro
tail -f logs/ws-bot.log

# 2. Limpar e reiniciar
cd ws-bot
rm -rf node_modules
rm -rf dist
npm install
npm run build
npm start
```

---

### ❌ 7. Next.js muito lento ou travando

**Sintoma:**
- Página demora muito para carregar
- Compilação lenta
- Erro EMFILE (too many open files)

**Solução:**
```bash
# Limpar cache do Next.js
rm -rf .next

# Reiniciar
npm run dev
```

**Se persistir (macOS):**
```bash
# Aumentar limite de arquivos abertos
ulimit -n 10240

# Reiniciar
npm run dev
```

---

### ❌ 8. Supabase não conecta ou dá erro 401

**Sintoma:**
```
Error: Invalid API key
Error: session_missing
```

**Solução:**
```bash
# 1. Verificar se .env.local existe
ls -la .env.local

# 2. Se não existir, copiar exemplo
cp env.example .env.local

# 3. Verificar variáveis essenciais
cat .env.local | grep SUPABASE
```

Deve ter:
```env
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbG...
SUPABASE_SERVICE_ROLE_KEY=eyJhbG...
```

**Se estiver faltando:**
1. Acesse: https://supabase.com/dashboard
2. Copie as chaves do seu projeto
3. Cole no `.env.local`
4. Reinicie: `npm run start:full`

---

### ❌ 9. Página em branco ou erro 404 em tudo

**Sintoma:**
- http://localhost:3000 mostra página em branco
- Todas as rotas dão 404
- Console mostra erros de compilação

**Solução:**
```bash
# Limpar cache e recompilar
rm -rf .next
npm run dev
```

---

### ❌ 10. Login não funciona

**Sintoma:**
- Após fazer login, volta para tela de login
- Erro: "Invalid credentials"
- Sessão não persiste

**Solução:**

**1. Verificar credenciais:**
```
Email: corretor@karla360.com
Senha: 123456
```

**2. Se não funcionar, criar novo usuário:**
```bash
node criar-usuarios-agora.js
```

**3. Verificar Supabase:**
- Acessar: https://supabase.com/dashboard
- Verificar se tabela `users` existe
- Verificar se RLS está configurado

---

### ❌ 11. Mensagens do WhatsApp não aparecem no inbox

**Sintoma:**
- WhatsApp está conectado
- Mas mensagens não chegam no sistema
- Inbox vazio

**Solução:**
```bash
# 1. Verificar se ws-bot está recebendo
tail -f logs/ws-bot.log

# 2. Testar fluxo completo
npm run test:inbox

# 3. Verificar webhook
curl http://localhost:8080/status

# 4. Reiniciar tudo
npm run start:full
```

---

### ❌ 12. Erro ao criar agente IA

**Sintoma:**
```
Error: No LLM configuration found
Error: OPENAI_API_KEY not found
```

**Solução:**

**1. Verificar .env.local:**
```bash
cat .env.local | grep OPENAI
```

Deve ter:
```env
OPENAI_API_KEY=sk-...
```

**2. Se não tiver:**
1. Obtenha sua chave em: https://platform.openai.com/api-keys
2. Adicione no `.env.local`:
```env
OPENAI_API_KEY=sk-seu-token-aqui
```
3. Reinicie: `npm run start:full`

---

### ❌ 13. Google Calendar não conecta

**Sintoma:**
- Erro ao tentar conectar Google Calendar
- Callback não funciona
- Não lista calendários

**Solução:**

**1. Verificar variáveis:**
```bash
cat .env.local | grep GOOGLE
```

Deve ter:
```env
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...
GOOGLE_REDIRECT_URI=http://localhost:3000/api/integrations/google/callback
```

**2. Se não tiver:**
1. Acesse: https://console.cloud.google.com/
2. Crie credenciais OAuth 2.0
3. Configure redirect URI: `http://localhost:3000/api/integrations/google/callback`
4. Copie Client ID e Secret para `.env.local`
5. Reinicie: `npm run start:full`

---

## 🔄 SOLUÇÃO UNIVERSAL (QUANDO TUDO FALHA)

Se nada funcionar, faça uma **reinstalação completa**:

```bash
# 1. Parar tudo
lsof -i :3000 | grep LISTEN | awk '{print $2}' | xargs kill -9
lsof -i :8080 | grep LISTEN | awk '{print $2}' | xargs kill -9

# 2. Limpar tudo
rm -rf node_modules
rm -rf ws-bot/node_modules
rm -rf .next
rm -rf ws-bot/dist

# 3. Reinstalar tudo
npm install
cd ws-bot && npm install && npm run build && cd ..

# 4. Verificar .env.local
cat .env.local

# 5. Reiniciar
npm run start:full
```

---

## 📞 CHECKLIST DE DIAGNÓSTICO

Antes de pedir ajuda, verifique:

- [ ] Node.js instalado? (`node --version`)
- [ ] npm instalado? (`npm --version`)
- [ ] Dependências instaladas? (`ls node_modules`)
- [ ] `.env.local` existe? (`ls -la .env.local`)
- [ ] Portas livres? (`lsof -i :3000` e `lsof -i :8080`)
- [ ] ws-bot compilado? (`ls ws-bot/dist`)
- [ ] Logs mostram erros? (`tail -f logs/ws-bot.log`)

---

## 💡 DICAS PARA EVITAR PROBLEMAS

1. **Sempre use `npm run start:full`** - Ele limpa processos antigos
2. **Mantenha .env.local atualizado** - Verifique após cada git pull
3. **Limpe cache regularmente** - `rm -rf .next`
4. **Verifique logs quando algo falha** - `tail -f logs/ws-bot.log`
5. **Não mate processos manualmente** - Use `Ctrl+C` ou o script

---

## 🆘 AINDA COM PROBLEMAS?

**1. Verifique os logs:**
```bash
tail -f logs/ws-bot.log
```

**2. Verifique as versões:**
```bash
node --version   # Deve ser 18+
npm --version
```

**3. Documente o erro:**
- Copie a mensagem de erro completa
- Copie os logs relevantes
- Anote o que você fez antes do erro

**4. Execute diagnóstico completo:**
```bash
node diagnostico-completo.js
```

---

**🎯 Lembre-se:** 90% dos problemas são resolvidos com `npm run start:full` + limpar cache!

