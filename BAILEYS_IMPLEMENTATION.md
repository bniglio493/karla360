# Implementação Baileys - Fokus360

## Visão Geral

Esta implementação substitui completamente o `whatsapp-web.js` pelo **Baileys (WhiskeySockets/Baileys v7)**, oferecendo uma solução mais robusta e estável para integração com WhatsApp.

## Características Principais

### ✅ Persistência de Sessão
- **`useMultiFileAuthState`**: Salva credenciais na pasta `baileys_creds/`
- **Auto-reconexão**: Reconecta automaticamente após desconexões
- **Backup de credenciais**: Mantém sessão ativa entre reinicializações

### ✅ Estabilidade
- **Sem Puppeteer**: Não depende de navegador web
- **Conexão direta**: Protocolo WhatsApp nativo
- **Menor uso de recursos**: Mais eficiente que whatsapp-web.js

### ✅ Funcionalidades
- **QR Code no terminal**: Fácil escaneamento
- **Mensagens automáticas**: Responde a "Olá" automaticamente
- **Status em tempo real**: Monitoramento de conexão
- **Múltiplas instâncias**: Suporte a vários agentes

## Estrutura de Arquivos

```
src/lib/whatsapp-baileys/
├── index.ts              # Implementação principal
├── example.ts            # Exemplo de uso
└── README.md            # Documentação

src/app/api/baileys/
├── start/route.ts        # Iniciar conexão
├── status/[agentId]/route.ts  # Verificar status
├── send-message/route.ts # Enviar mensagem
└── disconnect/[agentId]/route.ts # Desconectar

src/components/ai-agents/
└── baileys-status.tsx   # Componente React

baileys_creds/           # Credenciais salvas (criado automaticamente)
└── {agentId}/          # Pasta por agente
```

## Como Usar

### 1. Iniciar Conexão

```typescript
import { connectToWhatsApp } from '@/lib/whatsapp-baileys'

const service = await connectToWhatsApp('agent-001', {
  printQRInTerminal: true,
  maxRetries: 5
})
```

### 2. Verificar Status

```typescript
import { getBaileysStatus } from '@/lib/whatsapp-baileys'

const status = getBaileysStatus('agent-001')
console.log(status.isConnected) // true/false
```

### 3. Enviar Mensagem

```typescript
await service.sendMessage('5511999999999@s.whatsapp.net', 'Olá!')
```

### 4. Desconectar

```typescript
import { disconnectBaileys } from '@/lib/whatsapp-baileys'

await disconnectBaileys('agent-001')
```

## APIs Disponíveis

### POST `/api/baileys/start`
Inicia uma nova conexão Baileys.

**Body:**
```json
{
  "agentId": "agent-001",
  "sessionName": "meu-session",
  "phoneNumber": "5511999999999"
}
```

### GET `/api/baileys/status/{agentId}`
Verifica o status da conexão.

**Response:**
```json
{
  "success": true,
  "status": {
    "isConnected": true,
    "phoneNumber": "5511999999999",
    "connectionState": "open"
  }
}
```

### POST `/api/baileys/send-message`
Envia uma mensagem.

**Body:**
```json
{
  "agentId": "agent-001",
  "to": "5511999999999@s.whatsapp.net",
  "message": "Olá!"
}
```

### POST `/api/baileys/disconnect/{agentId}`
Desconecta ou limpa credenciais.

**Body:**
```json
{
  "clearCredentials": false
}
```

## Testando a Implementação

### 1. Teste Rápido
```bash
node test-baileys.js
```

### 2. Teste Manual
```bash
npx tsx src/lib/whatsapp-baileys/example.ts
```

### 3. Teste via API
```bash
# Iniciar conexão
curl -X POST http://localhost:3000/api/baileys/start \
  -H "Content-Type: application/json" \
  -d '{"agentId": "test-agent"}'

# Verificar status
curl http://localhost:3000/api/baileys/status/test-agent
```

## Configuração

### Variáveis de Ambiente
Nenhuma variável adicional é necessária. O Baileys funciona com as credenciais salvas localmente.

### Diretório de Credenciais
As credenciais são salvas em `baileys_creds/{agentId}/` e incluem:
- `auth_info_baileys`
- `creds.json`
- `keys.json`

## Migração do whatsapp-web.js

### Antes (whatsapp-web.js)
```typescript
import { Client } from 'whatsapp-web.js'

const client = new Client({
  authStrategy: new LocalAuth()
})
```

### Depois (Baileys)
```typescript
import { connectToWhatsApp } from '@/lib/whatsapp-baileys'

const service = await connectToWhatsApp('agent-001')
```

## Vantagens do Baileys

1. **Estabilidade**: Sem dependência do Puppeteer
2. **Performance**: Menor uso de CPU e memória
3. **Confiabilidade**: Conexão direta com WhatsApp
4. **Persistência**: Sessões mantidas entre reinicializações
5. **Flexibilidade**: Mais controle sobre a conexão
6. **Atualizações**: Suporte às últimas funcionalidades do WhatsApp

## Troubleshooting

### QR Code não aparece
- Verifique se o terminal suporta QR codes
- Use `printQRInTerminal: true` na configuração

### Conexão instável
- Aumente `maxRetries` na configuração
- Verifique a conexão de internet
- Limpe as credenciais se necessário

### Erro de permissão
- Verifique se a pasta `baileys_creds` tem permissão de escrita
- Execute com permissões adequadas

## Suporte

Para problemas ou dúvidas:
1. Verifique os logs no terminal
2. Consulte a documentação do Baileys: https://baileys.wiki/
3. Verifique o status da conexão via API

---

**Nota**: Esta implementação é compatível com Baileys v7 e segue as melhores práticas de produção.
