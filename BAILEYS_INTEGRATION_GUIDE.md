# Guia de Integração Baileys - Fokus360

## 🎯 Objetivo

Este guia mostra como integrar o Baileys com os componentes existentes do projeto Fokus360, substituindo gradualmente o whatsapp-web.js.

## 📋 Componentes a Integrar

### 1. **Agent Channels** (`src/components/ai-agents/agent-channels.tsx`)
### 2. **WhatsApp Web Config Modal** (`src/components/ai-agents/whatsapp-web-config-modal.tsx`)
### 3. **WhatsApp Web Status** (`src/components/ai-agents/whatsapp-web-status.tsx`)
### 4. **Messages Hook** (`src/hooks/use-messages.ts`)
### 5. **Dashboard Inbox** (`src/app/dashboard/corretor/inbox/page.tsx`)

## 🔄 Estratégia de Migração

### Fase 1: Adicionar Suporte Baileys (Não Destrutivo)
- Adicionar componentes Baileys sem remover os existentes
- Permitir escolha entre whatsapp-web.js e Baileys
- Manter compatibilidade com dados existentes

### Fase 2: Migração Gradual
- Migrar agentes um por vez
- Testar em ambiente de desenvolvimento
- Validar funcionalidades críticas

### Fase 3: Remoção Completa
- Remover código whatsapp-web.js
- Limpar dependências não utilizadas
- Atualizar documentação

## 🛠️ Implementação

### 1. Atualizar Agent Channels

```typescript
// src/components/ai-agents/agent-channels.tsx
import { BaileysStatus } from './baileys-status'
import { WhatsAppWebStatus } from './whatsapp-web-status'

export function AgentChannels({ agentId }: { agentId: string }) {
  const [channelType, setChannelType] = useState<'WHATSAPP_WEB' | 'BAILEYS'>('BAILEYS')

  return (
    <div className="space-y-4">
      {/* Seletor de tipo de canal */}
      <div className="flex gap-2">
        <Button
          variant={channelType === 'BAILEYS' ? 'default' : 'outline'}
          onClick={() => setChannelType('BAILEYS')}
        >
          Baileys (Recomendado)
        </Button>
        <Button
          variant={channelType === 'WHATSAPP_WEB' ? 'default' : 'outline'}
          onClick={() => setChannelType('WHATSAPP_WEB')}
        >
          WhatsApp Web (Legado)
        </Button>
      </div>

      {/* Componente de status baseado no tipo */}
      {channelType === 'BAILEYS' ? (
        <BaileysStatus agentId={agentId} />
      ) : (
        <WhatsAppWebStatus agentId={agentId} />
      )}
    </div>
  )
}
```

### 2. Criar Hook Unificado

```typescript
// src/hooks/use-whatsapp-unified.ts
import { useState, useEffect } from 'react'
import { getBaileysStatus } from '@/lib/whatsapp-baileys'

interface WhatsAppStatus {
  isConnected: boolean
  qrCode?: string
  phoneNumber?: string
  connectionState?: string
  error?: string
  channelType: 'BAILEYS' | 'WHATSAPP_WEB'
}

export function useWhatsAppUnified(agentId: string, channelType: 'BAILEYS' | 'WHATSAPP_WEB' = 'BAILEYS') {
  const [status, setStatus] = useState<WhatsAppStatus | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    const fetchStatus = async () => {
      setIsLoading(true)
      try {
        if (channelType === 'BAILEYS') {
          const baileysStatus = getBaileysStatus(agentId)
          setStatus(baileysStatus ? { ...baileysStatus, channelType: 'BAILEYS' } : null)
        } else {
          // Implementar para whatsapp-web.js se necessário
          const response = await fetch(`/api/whatsapp-web/${agentId}`)
          const data = await response.json()
          setStatus(data.status ? { ...data.status, channelType: 'WHATSAPP_WEB' } : null)
        }
      } catch (error) {
        console.error('Erro ao buscar status:', error)
        setStatus(null)
      } finally {
        setIsLoading(false)
      }
    }

    fetchStatus()
    const interval = setInterval(fetchStatus, 3000)
    return () => clearInterval(interval)
  }, [agentId, channelType])

  return { status, isLoading }
}
```

### 3. Atualizar Dashboard Inbox

```typescript
// src/app/dashboard/corretor/inbox/page.tsx
import { BaileysStatus } from '@/components/ai-agents/baileys-status'
import { useWhatsAppUnified } from '@/hooks/use-whatsapp-unified'

export default function InboxPage() {
  const [selectedAgent, setSelectedAgent] = useState<string | null>(null)
  const [channelType, setChannelType] = useState<'BAILEYS' | 'WHATSAPP_WEB'>('BAILEYS')
  
  const { status, isLoading } = useWhatsAppUnified(selectedAgent || '', channelType)

  return (
    <div className="space-y-6">
      {/* Seletor de agente */}
      <AgentSelector onSelect={setSelectedAgent} />
      
      {/* Configuração de canal */}
      <ChannelTypeSelector 
        value={channelType} 
        onChange={setChannelType} 
      />
      
      {/* Status da conexão */}
      {selectedAgent && (
        <div className="space-y-4">
          {channelType === 'BAILEYS' ? (
            <BaileysStatus agentId={selectedAgent} />
          ) : (
            <WhatsAppWebStatus agentId={selectedAgent} />
          )}
        </div>
      )}
      
      {/* Lista de mensagens */}
      <MessagesList agentId={selectedAgent} channelType={channelType} />
    </div>
  )
}
```

### 4. Criar Componente de Seleção de Canal

```typescript
// src/components/ai-agents/channel-type-selector.tsx
'use client'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Smartphone, Zap, AlertTriangle } from 'lucide-react'

interface ChannelTypeSelectorProps {
  value: 'BAILEYS' | 'WHATSAPP_WEB'
  onChange: (value: 'BAILEYS' | 'WHATSAPP_WEB') => void
}

export function ChannelTypeSelector({ value, onChange }: ChannelTypeSelectorProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Escolha o Tipo de Conexão WhatsApp</CardTitle>
        <CardDescription>
          Selecione entre Baileys (recomendado) ou WhatsApp Web (legado)
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Baileys */}
          <div 
            className={`p-4 border rounded-lg cursor-pointer transition-colors ${
              value === 'BAILEYS' 
                ? 'border-green-500 bg-green-50' 
                : 'border-gray-200 hover:border-gray-300'
            }`}
            onClick={() => onChange('BAILEYS')}
          >
            <div className="flex items-center gap-3">
              <Zap className="h-6 w-6 text-green-600" />
              <div className="flex-1">
                <h3 className="font-semibold">Baileys</h3>
                <p className="text-sm text-gray-600">Conexão direta, mais estável</p>
                <div className="flex gap-2 mt-2">
                  <Badge variant="default" className="bg-green-500">Recomendado</Badge>
                  <Badge variant="outline">Estável</Badge>
                </div>
              </div>
            </div>
          </div>

          {/* WhatsApp Web */}
          <div 
            className={`p-4 border rounded-lg cursor-pointer transition-colors ${
              value === 'WHATSAPP_WEB' 
                ? 'border-orange-500 bg-orange-50' 
                : 'border-gray-200 hover:border-gray-300'
            }`}
            onClick={() => onChange('WHATSAPP_WEB')}
          >
            <div className="flex items-center gap-3">
              <Smartphone className="h-6 w-6 text-orange-600" />
              <div className="flex-1">
                <h3 className="font-semibold">WhatsApp Web</h3>
                <p className="text-sm text-gray-600">Via navegador, menos estável</p>
                <div className="flex gap-2 mt-2">
                  <Badge variant="outline" className="border-orange-500 text-orange-600">Legado</Badge>
                  <Badge variant="outline" className="border-red-500 text-red-600">
                    <AlertTriangle className="h-3 w-3 mr-1" />
                    Instável
                  </Badge>
                </div>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
```

### 5. Atualizar API de Mensagens

```typescript
// src/app/api/messages/send/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { baileysManager } from '@/lib/whatsapp-baileys'

export async function POST(request: NextRequest) {
  try {
    const { agentId, to, message, channelType = 'BAILEYS' } = await request.json()

    if (channelType === 'BAILEYS') {
      // Usar Baileys
      const service = await baileysManager.getInstance(agentId)
      await service.sendMessage(to, message)
    } else {
      // Usar WhatsApp Web (legado)
      // Implementar lógica existente
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    return NextResponse.json({ error: 'Erro ao enviar mensagem' }, { status: 500 })
  }
}
```

## 🧪 Testando a Integração

### 1. Teste de Componentes
```bash
# Iniciar servidor de desenvolvimento
npm run dev

# Acessar dashboard
http://localhost:3000/dashboard/corretor/agentes-ia
```

### 2. Teste de APIs
```bash
# Testar Baileys
curl -X POST http://localhost:3000/api/baileys/start \
  -H "Content-Type: application/json" \
  -d '{"agentId": "test-agent"}'

# Testar WhatsApp Web (legado)
curl -X POST http://localhost:3000/api/whatsapp-web/start \
  -H "Content-Type: application/json" \
  -d '{"agentId": "test-agent"}'
```

### 3. Teste de Migração
```bash
# Executar script de migração
node scripts/migrate-to-baileys.js
```

## 📊 Monitoramento

### 1. Logs de Conexão
```typescript
// Adicionar logs detalhados
console.log(`[${channelType}] Conexão iniciada para agente: ${agentId}`)
console.log(`[${channelType}] Status: ${status?.connectionState}`)
```

### 2. Métricas de Performance
```typescript
// Medir tempo de conexão
const startTime = Date.now()
// ... conexão ...
const connectionTime = Date.now() - startTime
console.log(`Tempo de conexão ${channelType}: ${connectionTime}ms`)
```

### 3. Alertas de Erro
```typescript
// Configurar alertas para falhas
if (status?.error) {
  console.error(`[ALERTA] Falha na conexão ${channelType}:`, status.error)
  // Enviar notificação para administradores
}
```

## 🔄 Próximos Passos

1. **Implementar componentes** seguindo este guia
2. **Testar em desenvolvimento** com agentes reais
3. **Migrar gradualmente** agentes para Baileys
4. **Monitorar performance** e estabilidade
5. **Remover código legado** após validação completa

---

**Status**: ✅ Guia de integração criado - Pronto para implementação
