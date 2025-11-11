# 🧪 Teste de Mídias - Instruções

## ✅ Status Atual

**ws-bot:** ✅ Rodando e aguardando pareamento do WhatsApp  
**Estado:** `connecting` - precisa fazer QR Code ou Pair Code  
**Porta:** 8080  
**URL:** http://localhost:8080

---

## 🔐 1. PAREAR O WHATSAPP

Você precisa parear o WhatsApp antes de testar o envio de mídias.

### Opção 1: QR Code (Recomendado)
```bash
# Abrir QR Code no navegador:
open http://localhost:8080/qr

# Ou verificar status:
curl http://localhost:8080/status
```

**Passos:**
1. Abra o WhatsApp no celular
2. Vá em Configurações → Aparelhos conectados → Conectar um aparelho
3. Escaneie o QR Code
4. Aguarde a conexão

### Opção 2: Pair Code (Alternativa)
```bash
# Obter código de pareamento:
curl -G "http://localhost:8080/pair-code?phone=SEU_NUMERO_E164"

# Exemplo com número:
curl -G "http://localhost:8080/pair-code?phone=351912345678"
```

**Passos:**
1. Use o número no formato E164 (ex: +351912345678)
2. O código aparecerá no terminal
3. Digite o código no WhatsApp

---

## 📤 2. TESTAR ENVIO DE MÍDIA

Após o pareamento, você pode testar enviar uma imagem:

### Via Interface Inbox
1. Abra http://localhost:3000/dashboard/corretor/inbox
2. Selecione uma conversa
3. Clique no ícone de anexo (📎)
4. Selecione uma imagem
5. Clique em Enviar

### Ver Logs do ws-bot
Você verá logs como:
```
📤 Enviando para ws-bot: { to: '5511999999999', type: 'image', size: 12345 }
✅ Mídia enviada: { to: '5511999999999@s.whatsapp.net', type: 'image', response: {...} }
```

---

## 📥 3. TESTAR RECEBIMENTO DE MÍDIA

Para testar o recebimento:

1. Envie uma imagem **DE QUALQUER CONTATO** para o número pareado no WhatsApp
2. O ws-bot deverá:
   - Baixar a mídia automaticamente
   - Fazer upload para o Supabase Storage
   - Atualizar o inbox em tempo real

### Ver Logs
```bash
# Watch logs em tempo real (se você tiver acesso ao terminal)
# Você verá:
📥 Baixando mídia recebida: { messageType: 'image', url: 'https://...' }
✅ Mídia baixada: { size: 12345, messageType: 'image' }
📤 Uploading media to Supabase: { storagePath: 'images/...', size: 12345 }
✅ Media uploaded successfully: { storagePath: '...', publicUrl: '...' }
```

---

## 🔍 4. VERIFICAR SUPABASE STORAGE

Após receber uma mídia, verifique:

1. Acesse http://localhost:54323
2. Vá em "Storage" → "messages"
3. Verifique se a pasta `images/` foi criada
4. Veja se há arquivos de mídia dentro

---

## 🐛 TROUBLESHOOTING

### ws-bot não inicia
```bash
# Verificar se porta 8080 está livre:
lsof -ti:8080

# Parar processos:
pkill -f "tsx watch src/index.ts"

# Iniciar novamente:
cd ws-bot && npm run dev
```

### Erro de pareamento
```bash
# Resetar auth:
curl -X POST http://localhost:8080/reset-auth

# Iniciar novamente:
curl -X POST http://localhost:8080/init
```

### Mídia não envia
1. Verificar logs do ws-bot
2. Verificar logs do Next.js (terminal onde roda `npm run dev`)
3. Verificar se o número está no formato correto (E164)
4. Verificar se a mídia não excede 50MB

### Mídia não recebe
1. Verificar se ws-bot está conectado (`state: "open"`)
2. Verificar se bucket `messages` foi criado no Supabase
3. Verificar logs do ws-bot para erros de download

---

## ✅ CHECKLIST DE TESTE

- [ ] ws-bot iniciou sem erros
- [ ] WhatsApp pareado (QR ou Pair Code)
- [ ] Status: `"open"`
- [ ] Bucket `messages` criado no Supabase
- [ ] Teste de envio de imagem bem-sucedido
- [ ] Teste de recebimento de imagem bem-sucedido
- [ ] Mídias aparecendo no Supabase Storage
- [ ] Mídias renderizando no Inbox

---

## 📊 STATUS ESPERADO

Após tudo funcionar:

```json
{
  "up": true,
  "state": "open",
  "circuitOpen": false,
  "lastError": null,
  "hasQR": false,
  "hasPairCode": false,
  "backoffAttempts": 0
}
```

---

**🎉 Pronto para testar! Faça o pareamento e depois teste o envio/recebimento de mídias!**

