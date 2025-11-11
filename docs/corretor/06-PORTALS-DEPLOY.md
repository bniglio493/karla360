# 🌐 PORTALS - STATUS PARA DEPLOY

**Rota:** `/dashboard/corretor/portals`  
**Status:** 🟡 40% Funcional (Parcialmente Implementado)  
**Prioridade:** 🟡 MÉDIA  
**Versão:** v1.0.0

---

## 📋 RESUMO

Página de configuração e gerenciamento de integrações com portais imobiliários (ZAP, VivaReal, Idealista).

| Métrica | Status |
|---------|--------|
| **Funcionalidade** | 🟡 40% - UI completa, backend parcial |
| **Persistência** | 🔴 0% - Dados em memória (Map) |
| **Autenticação** | 🔴 Desabilitada (TEMPORÁRIO) |
| **Integração Real** | 🔴 Não implementada |
| **Prioridade Deploy** | 🟡 MÉDIA |

---

## ✅ O QUE ESTÁ FUNCIONANDO

### **1. Interface do Usuário** ✅
- ✅ Layout completo e responsivo
- ✅ Tabs para navegação (Conectores Ativos, Adicionar, Disponíveis)
- ✅ Formulários de configuração de credenciais
- ✅ Cards de status dos conectores
- ✅ Botões de teste e atualização
- ✅ Tratamento de estados de loading e erro

**Arquivos:**
- `src/app/dashboard/corretor/portals/page.tsx`
- `src/components/portals/portal-config.tsx`

### **2. Estrutura de Código** ✅
- ✅ PortalManager class implementada
- ✅ BasePortalConnector (classe abstrata)
- ✅ ZAPConnector implementado (parcial)
- ✅ IdealistaConnector implementado (parcial)
- ✅ Hook usePortals criado
- ✅ APIs de gerenciamento criadas

**Arquivos:**
- `src/lib/portals/portal-manager.ts`
- `src/lib/portals/base-connector.ts`
- `src/lib/portals/connectors/zap-connector.ts`
- `src/lib/portals/connectors/idealista-connector.ts`
- `src/hooks/use-portals.ts`
- `src/app/api/portals/route.ts`

---

## 🔴 PROBLEMAS CRÍTICOS PARA DEPLOY

### **1. Autenticação Desabilitada** 🔴 CRÍTICO
**Arquivo:** `src/app/api/portals/route.ts`

```typescript
// TEMPORÁRIO: Desabilitar autenticação para testes
// const supabase = await createClient()
// const { data: { user }, error: authError } = await supabase.auth.getUser()
```

**Impacto:** Qualquer usuário pode acessar e modificar credenciais  
**Fix necessário:** Habilitar autenticação antes do deploy

### **2. Dados em Memória (Não Persistem)** 🔴 CRÍTICO
**Arquivo:** `src/lib/portals/portal-manager.ts`

```typescript
private connectors: Map<PortalType, BasePortalConnector> = new Map()
private credentials: Map<PortalType, PortalCredentials> = new Map()
```

**Impacto:** 
- Credenciais são perdidas ao reiniciar servidor
- Não há compartilhamento entre instâncias
- Dados não são salvos no banco

**Fix necessário:** Criar tabela `portal_connectors` e persistir credenciais

### **3. Dados Mockados no Hook** 🔴 CRÍTICO
**Arquivo:** `src/hooks/use-portals.ts` (linhas 74-102)

```typescript
// TEMPORÁRIO: Usar dados mockados para teste
const mockConnectors: PortalStatus[] = [
  { portalType: 'zap', name: 'ZAP Imóveis', ... }
]
```

**Impacto:** Status sempre retorna dados falsos, não reflete estado real  
**Fix necessário:** Buscar dados reais da API ou banco

### **4. Uso de alert() ao invés de Toast** 🟡 MÉDIO
**Arquivo:** `src/hooks/use-portals.ts` (linhas 130, 135, 234)

```typescript
alert('❌ Credenciais inválidas...')
alert(`✅ Conector ${portalType} adicionado...`)
```

**Impacto:** UX ruim, não consistente com resto da aplicação  
**Fix necessário:** Substituir por `toast` (react-hot-toast já está no projeto)

### **5. API de Sync é Placeholder** 🔴 CRÍTICO
**Arquivo:** `src/app/api/portals/sync/route.ts`

```typescript
// API funcional - modo desenvolvimento
return NextResponse.json({
  success: true,
  message: 'API funcionando - modo desenvolvimento',
  data: []
})
```

**Impacto:** Sincronização não funciona realmente  
**Fix necessário:** Implementar lógica real de sincronização

---

## 🟡 PROBLEMAS MENORES

### **6. Falta Tabela no Banco** 🟡
- Não existe tabela para armazenar credenciais dos portals
- Não existe tabela para rastrear sincronizações
- Não existe histórico de operações

### **7. Falta Validação de Credenciais** 🟡
- Não valida formato de API keys
- Não testa credenciais antes de salvar
- Não verifica expiração de tokens

### **8. Falta Tratamento de Erros** 🟡
- Erros genéricos demais
- Não há logs detalhados
- Não retorna mensagens específicas ao usuário

---

## ✅ CHECKLIST PARA DEPLOY

### **CRÍTICO (Bloqueia Deploy):**
- [ ] Habilitar autenticação nas APIs (`/api/portals/route.ts`)
- [ ] Criar tabela `portal_connectors` no banco
- [ ] Implementar persistência de credenciais (salvar no banco)
- [ ] Remover dados mockados do hook `use-portals.ts`
- [ ] Implementar API de sync real (ou remover se não for usar)

### **IMPORTANTE (Melhora UX):**
- [ ] Substituir `alert()` por `toast` notifications
- [ ] Adicionar validação de credenciais antes de salvar
- [ ] Implementar testes reais de conexão
- [ ] Adicionar tratamento de erros específico
- [ ] Adicionar logs detalhados

### **OPCIONAL (Melhorias):**
- [ ] Criar tabela de histórico de sincronizações
- [ ] Adicionar dashboard de status dos portals
- [ ] Implementar retry automático em caso de falha
- [ ] Adicionar webhooks para notificações de sincronização

---

## 📊 ARQUITETURA ATUAL

### **Fluxo de Dados:**
```
Frontend (PortalConfig)
  ↓
Hook (usePortals) → Dados MOCKADOS ❌
  ↓
API (/api/portals) → Autenticação DESABILITADA ❌
  ↓
PortalManager → Map em MEMÓRIA ❌
  ↓
Connectors (ZAP, Idealista) → Implementação PARCIAL ⚠️
```

### **O que deveria ser:**
```
Frontend (PortalConfig)
  ↓
Hook (usePortals) → Busca dados REAIS do banco ✅
  ↓
API (/api/portals) → Autenticado e seguro ✅
  ↓
PortalManager → Lê/escreve no BANCO ✅
  ↓
Connectors (ZAP, Idealista) → Implementação COMPLETA ✅
  ↓
APIs dos Portais (ZAP, VivaReal, etc.)
```

---

## 🗄️ ESTRUTURA DE BANCO NECESSÁRIA

### **Tabela: `portal_connectors`**
```sql
CREATE TABLE portal_connectors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  portal_type VARCHAR(50) NOT NULL, -- 'zap', 'vivareal', 'idealista'
  
  -- Credenciais (criptografadas)
  credentials JSONB NOT NULL, -- { apiKey, clientId, clientSecret, etc }
  
  -- Status
  is_active BOOLEAN DEFAULT true,
  is_connected BOOLEAN DEFAULT false,
  last_connection_test TIMESTAMP WITH TIME ZONE,
  last_connection_error TEXT,
  
  -- Rate Limit tracking
  rate_limit_used INTEGER DEFAULT 0,
  rate_limit_reset_at TIMESTAMP WITH TIME ZONE,
  
  -- Metadados
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  created_by UUID NOT NULL,
  updated_by UUID NOT NULL,
  
  UNIQUE(organization_id, portal_type)
);

CREATE INDEX idx_portal_connectors_org ON portal_connectors(organization_id);
CREATE INDEX idx_portal_connectors_type ON portal_connectors(portal_type);
```

### **Tabela: `portal_syncs` (Opcional - histórico)**
```sql
CREATE TABLE portal_syncs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  portal_type VARCHAR(50) NOT NULL,
  property_id UUID REFERENCES properties(id) ON DELETE SET NULL,
  
  operation VARCHAR(50) NOT NULL, -- 'create', 'update', 'delete', 'sync'
  status VARCHAR(50) NOT NULL, -- 'pending', 'success', 'error'
  portal_id VARCHAR(255), -- ID da propriedade no portal
  error_message TEXT,
  
  synced_at TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_portal_syncs_org ON portal_syncs(organization_id);
CREATE INDEX idx_portal_syncs_property ON portal_syncs(property_id);
```

---

## 🔧 CORREÇÕES NECESSÁRIAS

### **1. Habilitar Autenticação**
**Arquivo:** `src/app/api/portals/route.ts`

```typescript
// ANTES (❌)
// TEMPORÁRIO: Desabilitar autenticação para testes
// const supabase = await createClient()

// DEPOIS (✅)
const supabase = await createClient()
const { data: { user }, error: authError } = await supabase.auth.getUser()

if (authError || !user) {
  return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })
}
```

### **2. Remover Dados Mockados**
**Arquivo:** `src/hooks/use-portals.ts`

```typescript
// ANTES (❌)
const mockConnectors: PortalStatus[] = [...]
setConnectors(mockConnectors)

// DEPOIS (✅)
const response = await fetch('/api/portals?action=status')
const data = await response.json()
setConnectors(data.connectors || [])
```

### **3. Substituir alert() por toast**
**Arquivo:** `src/hooks/use-portals.ts`

```typescript
// ANTES (❌)
alert('❌ Credenciais inválidas...')

// DEPOIS (✅)
import toast from 'react-hot-toast'
toast.error('Credenciais inválidas. Preencha pelo menos um campo.')
```

### **4. Persistir Credenciais no Banco**
**Arquivo:** `src/lib/portals/portal-manager.ts`

```typescript
// ANTES (❌)
private credentials: Map<PortalType, PortalCredentials> = new Map()

// DEPOIS (✅)
async loadCredentials(organizationId: string): Promise<void> {
  const { data } = await supabase
    .from('portal_connectors')
    .select('*')
    .eq('organization_id', organizationId)
  
  // Carregar do banco
}

async saveCredentials(portalType: PortalType, credentials: PortalCredentials): Promise<void> {
  await supabase
    .from('portal_connectors')
    .upsert({
      organization_id: orgId,
      portal_type: portalType,
      credentials: encrypt(credentials), // Criptografar!
      updated_at: new Date().toISOString()
    })
}
```

---

## 📈 ESTIMATIVA DE CORREÇÃO

| Item | Tempo | Prioridade |
|------|-------|------------|
| Habilitar autenticação | 15 min | 🔴 CRÍTICO |
| Criar migration tabela | 30 min | 🔴 CRÍTICO |
| Implementar persistência | 2h | 🔴 CRÍTICO |
| Remover mocks | 30 min | 🔴 CRÍTICO |
| Substituir alert() | 30 min | 🟡 IMPORTANTE |
| Melhorar tratamento de erros | 1h | 🟡 IMPORTANTE |
| **TOTAL** | **~5 horas** | |

---

## 🎯 RECOMENDAÇÃO PARA DEPLOY

### **Opção 1: Deploy Parcial (NÃO RECOMENDADO)**
- Deploy apenas a UI
- Funcionalidades básicas funcionam (adicionar/remover conectores)
- Mas dados não persistem
- **Risco:** Credenciais perdidas ao reiniciar servidor

### **Opção 2: Deploy Completo (RECOMENDADO)**
- Implementar todas as correções críticas
- Garantir persistência de dados
- Habilitar autenticação
- **Tempo:** ~5 horas de desenvolvimento
- **Resultado:** Sistema funcional e seguro

### **Opção 3: Desabilitar Temporariamente**
- Remover botão/rota de portals do menu
- Deixar apenas para desenvolvimento interno
- **Quando:** Se não for essencial para MVP

---

## 📝 CONCLUSÃO

**Status Atual:** 🟡 40% - UI completa, backend parcial  
**Pronto para Deploy:** ❌ NÃO  
**Bloqueadores:** 4 problemas críticos  
**Tempo para Deploy:** ~5 horas de desenvolvimento

**Próximos Passos:**
1. Criar migration para tabela `portal_connectors`
2. Habilitar autenticação nas APIs
3. Implementar persistência de credenciais
4. Remover dados mockados
5. Substituir alert() por toast
6. Testar fluxo completo

---

**⚠️ AVISO:** Não fazer deploy em produção sem corrigir os problemas críticos de segurança (autenticação desabilitada e dados em memória).

