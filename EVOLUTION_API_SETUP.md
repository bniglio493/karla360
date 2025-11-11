# 🚀 Evolution API - Setup e Teste

## ✅ LIMPEZA CONCLUÍDA

### Dependências Removidas do package.json:
- `@whiskeysockets/baileys`
- `whatsapp-web.js`
- `pino`
- `qrcode-terminal`
- `bufferutil`
- `utf-8-validate`
- `ws`

### Arquivos Renomeados (para evitar execução acidental):
- `src/whatsapp-service.ts` → `src/whatsapp-service.ts.old`
- `test-working.js` → `test-working.js.old`
- `src/lib/whatsapp-web/baileys-service.ts` → `src/lib/whatsapp-web/baileys-service.ts.old`
- `src/hooks/use-whatsapp-unified.ts` → `src/hooks/use-whatsapp-unified.ts.old`

---

## 🐳 COMANDOS DE IMPLANTAÇÃO

### 3.1: Inicialização do Serviço Docker
```bash
# Subir o serviço Evolution API em segundo plano
docker-compose up -d
```

### 3.2: Verificação do Contêiner
```bash
# Listar contêineres rodando
docker ps

# Verificar logs do Evolution API
docker logs evolution-api
```

### 3.3: Criação da Instância (Geração do QR Code)
```bash
# Criar instância do WhatsApp
curl -X POST http://localhost:8080/instance/create \
  -H "Content-Type: application/json" \
  -d '{
    "instanceName": "fokus360_agent",
    "token": "fokus360_token_2024",
    "qrcode": true,
    "webhook": "https://seu-dominio.com/webhook/whatsapp",
    "webhook_by_events": false,
    "events": [
      "APPLICATION_STARTUP",
      "QRCODE_UPDATED",
      "MESSAGES_UPSERT",
      "MESSAGES_UPDATE",
      "MESSAGES_DELETE",
      "SEND_MESSAGE",
      "CONTACTS_SET",
      "CONTACTS_UPSERT",
      "CONTACTS_UPDATE",
      "PRESENCE_UPDATE",
      "CHATS_SET",
      "CHATS_UPSERT",
      "CHATS_UPDATE",
      "CHATS_DELETE",
      "GROUPS_UPSERT",
      "GROUP_UPDATE",
      "GROUP_PARTICIPANTS_UPDATE",
      "CONNECTION_UPDATE",
      "CALL"
    ]
  }'
```

### 3.4: Checagem de Status (Verificar se o QR Code foi escaneado)
```bash
# Verificar status da instância
curl -X GET http://localhost:8080/instance/status/fokus360_agent
```

### 3.5: Obter QR Code
```bash
# Obter QR Code para escaneamento
curl -X GET http://localhost:8080/instance/connect/fokus360_agent
```

### 3.6: Verificar Conexão
```bash
# Verificar se está conectado
curl -X GET http://localhost:8080/instance/connectionState/fokus360_agent
```

---

## 🔧 COMANDOS DE GERENCIAMENTO

### Parar o Serviço
```bash
docker-compose down
```

### Reiniciar o Serviço
```bash
docker-compose restart
```

### Ver Logs em Tempo Real
```bash
docker logs -f evolution-api
```

### Limpar Volumes (CUIDADO: Remove dados persistentes)
```bash
docker-compose down -v
```

---

## 📱 TESTE DE ENVIO DE MENSAGEM

Após conectar a instância, teste o envio:

```bash
# Enviar mensagem de teste
curl -X POST http://localhost:8080/message/sendText/fokus360_agent \
  -H "Content-Type: application/json" \
  -d '{
    "number": "5511999999999",
    "text": "Teste da Evolution API - Karla360"
  }'
```

---

## 🌐 WEBHOOK CONFIGURATION

Para receber eventos em tempo real, configure o webhook no seu backend:

```typescript
// Exemplo de webhook handler
export async function POST(request: Request) {
  const event = await request.json();
  
  switch (event.event) {
    case 'MESSAGES_UPSERT':
      // Processar nova mensagem
      break;
    case 'QRCODE_UPDATED':
      // QR Code atualizado
      break;
    case 'CONNECTION_UPDATE':
      // Status de conexão alterado
      break;
  }
  
  return new Response('OK', { status: 200 });
}
```

---

## ✅ PRÓXIMOS PASSOS

1. Execute os comandos de inicialização
2. Escaneie o QR Code com seu WhatsApp
3. Teste o envio de mensagens
4. Configure o webhook no seu backend
5. Integre com o sistema CRM existente

---

## 🆘 TROUBLESHOOTING

### Se o contêiner não iniciar:
```bash
# Verificar se a porta 8080 está livre
lsof -i :8080

# Verificar logs de erro
docker logs evolution-api
```

### Se a instância não conectar:
```bash
# Verificar status da instância
curl -X GET http://localhost:8080/instance/status/fokus360_agent

# Recriar instância se necessário
curl -X DELETE http://localhost:8080/instance/delete/fokus360_agent
```

