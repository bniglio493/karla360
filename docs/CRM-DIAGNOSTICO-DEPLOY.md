# 📊 DIAGNÓSTICO COMPLETO - CRM (PREPARAÇÃO PARA DEPLOY)

**Data:** 27/01/2025  
**Rota:** `/dashboard/corretor/crm`  
**Status:** 🔴 **PRECISA CORREÇÕES URGENTES**

---

## 📋 RESUMO EXECUTIVO

O CRM está **funcionalmente** 98% operacional, mas possui **IDs fixos hardcoded** que impedem o funcionamento correto em produção.

### ✅ O QUE ESTÁ FUNCIONANDO (DADOS REAIS)
- ✅ Leads vêm do Supabase (query real)
- ✅ Drag & drop funciona
- ✅ Pipeline Kanban exibindo leads reais
- ✅ CRUD de leads
- ✅ Status de leads atualiza no banco
- ✅ Score de leads atualiza no banco

### 🔴 PROBLEMAS CRÍTICOS ENCONTRADOS

#### **Problema 1: IDs Fixos Hardcoded** 🔴 CRÍTICO
```typescript
// src/hooks/use-leads.ts - Linhas 490-491
const userId = '00000000-0000-0000-0000-000000000001'  // ❌ FIXO!
const orgId = '00000000-0000-0000-0000-000000000001'   // ❌ FIXO!
```

**Impacto:** 
- ❌ Todos os leads criados/atualizados vão para organização errada
- ❌ Dados ficam isolados por organização
- ❌ Multi-tenant não funciona
- ❌ Usuários de diferentes organizações podem ver leads uns dos outros

#### **Problema 2: Contatos Mockados Inline** ⚠️ IMPORTANTE
```typescript
// src/hooks/use-leads.ts - Linhas 53-63 e 214-224
contact: {
  id: lead.contact_id || '',
  name: lead.full_name || '',  // ❌ Usa dados do lead, não da tabela contacts
  email: lead.email || '',
  phone: lead.phone_whatsapp || '',
  // ... outros campos mockados
} as Contact
```

**Impacto:**
- ⚠️ Contatos não são buscados da tabela real
- ⚠️ Dados podem estar desincronizados
- ⚠️ Informações de contato podem estar erradas

#### **Problema 3: Propriedades Sempre Null** ⚠️ IMPORTANTE
```typescript
// src/hooks/use-leads.ts - Linhas 64, 225
property: null  // ❌ Sempre null!
```

**Impacto:**
- ⚠️ "Valor Total" sempre mostra R$ 0
- ⚠️ Leads não podem ser vinculados a propriedades
- ⚠️ Analytics de receita são incorretos

#### **Problema 4: Calculo de Valor Sempre Zero** ⚠️
```typescript
// src/app/dashboard/corretor/crm/page.tsx - Linha 99
const totalValue = pipelineStages.reduce((sum, stage) => 
  sum + stage.leads.reduce((stageSum, lead) => 
    stageSum + (lead.property?.price || 0), 0  // ❌ Sempre 0 porque property é null
  ), 0
)
```

**Impacto:**
- ⚠️ Card "Valor Total" mostra sempre R$ 0
- ⚠️ Métricas de receita não funcionam
- ⚠️ ROI e projeções são incorretas

---

## 🛠️ CORREÇÕES NECESSÁRIAS

### **CORREÇÃO 1: IDs Fixos → Buscar do Usuário Real**

**Arquivo:** `src/hooks/use-leads.ts`

**ANTES (Linhas 487-491):**
```typescript
const createLead = async (leadData: any) => {
  // ❌ ERRADO: IDs fixos
  const userId = '00000000-0000-0000-0000-000000000001'
  const orgId = '00000000-0000-0000-0000-000000000001'
```

**DEPOIS:**
```typescript
const createLead = async (leadData: any) => {
  // ✅ CORRETO: Buscar do usuário autenticado
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Usuário não autenticado')
  
  // Buscar organização do usuário
  let orgId: string | undefined
  
  const { data: userData } = await supabase
    .from('users')
    .select('primary_organization_id')
    .eq('id', user.id)
    .maybeSingle()

  if (userData?.primary_organization_id) {
    orgId = userData.primary_organization_id
  } else {
    // Fallback via memberships
    const { data: membership } = await supabase
      .from('memberships')
      .select('organization_id')
      .eq('user_id', user.id)
      .eq('is_active', true)
      .maybeSingle()
    
    if (membership?.organization_id) {
      orgId = membership.organization_id
    }
  }
  
  if (!orgId) throw new Error('Usuário não possui organização')
  
  const userId = user.id
```

### **CORREÇÃO 2: Buscar Contatos Reais da Tabela**

**ANTES:**
```typescript
contact: {
  id: lead.contact_id || '',
  name: lead.full_name || '',
  // ... campos mockados
} as Contact
```

**DEPOIS:**
```typescript
// Buscar contato real da tabela
const { data: contact } = await supabase
  .from('contacts')
  .select('*')
  .eq('id', lead.contact_id)
  .maybeSingle()

const contactData = contact || {
  id: lead.contact_id || '',
  name: lead.full_name || '',
  email: lead.email || '',
  phone: lead.phone_whatsapp || '',
  // ... dados do lead como fallback
}

contact: contactData as Contact
```

### **CORREÇÃO 3: Buscar Propriedades Reais**

**ANTES:**
```typescript
property: null
```

**DEPOIS:**
```typescript
// Buscar propriedade se vinculada
let property = null
if (lead.property_id) {
  const { data: propertyData } = await supabase
    .from('properties')
    .select('*')
    .eq('id', lead.property_id)
    .maybeSingle()
  
  property = propertyData
}
```

---

## 📊 IMPACTO DAS CORREÇÕES

| Funcionalidade | ANTES | DEPOIS |
|----------------|-------|--------|
| **Multi-tenant** | ❌ Quebrado | ✅ Funcional |
| **Dados por org** | ❌ Misturados | ✅ Isolados |
| **Valor Total** | ❌ Sempre R$ 0 | ✅ Calculado corretamente |
| **Contatos** | ⚠️ Mockados | ✅ Dados reais |
| **Propriedades** | ❌ Sempre null | ✅ Vinculadas quando existe |
| **Pronto para Deploy** | ❌ NÃO | ✅ SIM (após correções) |

---

## 📋 CHECKLIST DE CORREÇÕES

### **BLOQUEADORES CRÍTICOS**
- [ ] **CRÍTICO:** Remover userId fixo em `createLead`
- [ ] **CRÍTICO:** Remover orgId fixo em `createLead`
- [ ] **CRÍTICO:** Buscar organização real do usuário
- [ ] **CRÍTICO:** Filtrar leads por organização
- [ ] **IMPORTANTE:** Buscar contatos da tabela contacts
- [ ] **IMPORTANTE:** Buscar propriedades quando vinculadas
- [ ] **IMPORTANTE:** Calcular valor total corretamente

### **OBSERVAÇÕES**
- Leads são buscados sem filtro de organização
- Múltiplas organizações vão ver leads uns dos outros
- Dados sensíveis podem ser expostos entre organizações

---

## 🎯 PLANO DE AÇÃO

### **FASE 1: Correções Críticas (2 horas)**
1. Buscar userId e orgId do usuário autenticado
2. Filtrar leads por organization_id
3. Buscar contatos reais
4. Buscar propriedades reais

### **FASE 2: Testes (1 hora)**
5. Testar com múltiplas organizações
6. Verificar isolamento de dados
7. Validar cálculos de valor

---

**Status:** 🔴 **NÃO PRONTO PARA DEPLOY** - Precisa correções urgentes

