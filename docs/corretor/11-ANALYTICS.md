# 📈 ANALYTICS - CORRETOR

**Rota:** `/dashboard/corretor/analytics`  
**Status:** ⚠️ 50% Funcional  
**Prioridade:** 🟡 ALTA  
**Versão:** v1.0.34

---

## 📋 RESUMO EXECUTIVO

Dashboard de métricas e KPIs do corretor. WhatsApp analytics está 100% funcional, demais métricas têm mocks.

| Métrica | Status |
|---------|--------|
| **Funcionalidade** | ⚠️ 50% Operacional |
| **Mocks** | 🔴 ~50% mockado |
| **Integração IA** | ⚠️ Parcial |
| **Performance** | ✅ Boa |

---

## ✅ O QUE ESTÁ FUNCIONANDO

### **1. WhatsApp Analytics** ✅ 100%
**Rota:** `/dashboard/corretor/analytics/whatsapp`

Métricas 100% reais:
- ✅ Total de mensagens enviadas/recebidas
- ✅ Taxa de resposta
- ✅ Tempo médio de resposta
- ✅ Mensagens por dia/hora (gráfico)
- ✅ Conversas ativas
- ✅ Conversas novas vs recorrentes
- ✅ Horários de maior volume
- ✅ Status de entrega (enviado/entregue/lido)

**Arquivo:** `src/app/dashboard/corretor/analytics/whatsapp/page.tsx`  
**API:** `/api/analytics/whatsapp-metrics` ✅ Dados reais

**Gráficos:**
```typescript
✅ Mensagens por dia (linha)
✅ Mensagens por hora (barra)
✅ Taxa de resposta (gauge)
✅ Distribuição de status (pizza)
```

### **2. Métricas Básicas** ✅ Real
- ✅ Total de leads (query real)
- ✅ Total de contatos (query real)
- ✅ Conversas ativas (query real)

---

## 🔴 O QUE TEM MOCK/FAKE

### **1. Funil de Conversão** (5 mocks)
```typescript
const funnelData = [
  { stage: 'Visitantes', count: 1000 },     // ❌ MOCK
  { stage: 'Leads', count: 450 },           // ❌ MOCK
  { stage: 'Qualificados', count: 180 },    // ❌ MOCK
  { stage: 'Negociação', count: 90 },       // ❌ MOCK
  { stage: 'Fechados', count: 27 }          // ❌ MOCK
]
```
**Solução:** Calcular de `leads` + `lead_status_history`

### **2. Receita** (3 mocks)
```typescript
const revenue = {
  month: 125000,        // ❌ MOCK
  target: 150000,       // ❌ MOCK
  growth: 15            // ❌ MOCK
}
```
**Solução:** Integrar com `conversions_tracking` e `properties`

### **3. Performance vs Meta** (2 mocks)
```typescript
const performance = {
  leads_created: 45,    // ✅ Real
  leads_target: 50,     // ❌ MOCK
  conversion_rate: 6,   // ✅ Real
  conversion_target: 8  // ❌ MOCK
}
```
**Solução:** Tabela `user_goals`

### **4. Origem de Leads** (4 mocks)
```typescript
const sources = [
  { name: 'WhatsApp', count: 120 },      // ✅ Real
  { name: 'Site', count: 45 },           // ❌ MOCK
  { name: 'Indicação', count: 30 },      // ❌ MOCK
  { name: 'Instagram', count: 25 }       // ❌ MOCK
]
```
**Solução:** Query em `leads.source`

### **5. Tempo Médio por Etapa** (3 mocks)
```typescript
const avgTime = {
  new_to_qualified: 3,       // ❌ MOCK
  qualified_to_negotiation: 7, // ❌ MOCK
  negotiation_to_won: 14      // ❌ MOCK
}
```
**Solução:** `lead_status_history` + cálculo

**Total de mocks:** 17

---

## ⚠️ O QUE PRECISA MELHORAR

### **1. Dashboards Separados** 🔴
- ⚠️ Tudo em uma página única
- **Solução:** Dashboards por área (Leads, Mensagens, Receita)

### **2. Filtros de Data** ⚠️
- ⚠️ Apenas "última semana/mês"
- **Solução:** Range de datas customizado

### **3. Comparações** 🔴
- ⚠️ Não compara períodos
- **Solução:** "Comparar com mês anterior"

### **4. Exportação** 🔴
- ⚠️ Não exporta relatórios
- **Solução:** Gerar PDF/Excel

### **5. Benchmarks** 🔴
- ⚠️ Não compara com equipe
- **Solução:** Média da equipe/imobiliária

---

## 🤖 INTEGRAÇÃO COM IA

### **Implementado:**
- ✅ WhatsApp analytics com dados reais

### **Planejado:**
- 🔴 Insights automáticos ("Sua conversão caiu 20%")
- 🔴 Recomendações da IA ("Foque em leads de WhatsApp")
- 🔴 Previsões ("Você deve fechar 3 vendas este mês")
- 🔴 Anomalias ("Tempo de resposta está 2x maior")

---

## 📈 IMPACTO NO DASHBOARD

**Fornece:**
- ⚠️ Métricas agregadas (parcialmente mockadas)

**Recebe:**
- ✅ Dados de leads, mensagens, conversões

---

## 🎯 ROADMAP

### FASE 1 - Remover Mocks (3 dias)
1. Cálculo real de funil
2. Receita de `conversions_tracking`
3. Metas de `user_goals`
4. Tempo por etapa real

### FASE 2 - IA (2 dias)
5. Insights automáticos
6. Recomendações
7. Detecção de anomalias

### FASE 3 - Features (2 dias)
8. Dashboards separados
9. Filtros avançados
10. Exportação de relatórios

---

## 🔗 INTEGRAÇÕES

**Banco:**
```sql
✅ messages (WhatsApp analytics)
✅ leads (métricas básicas)
❌ conversions_tracking (receita)
❌ user_goals (metas)
❌ lead_status_history (tempo por etapa)
```

**APIs:**
```
✅ /api/analytics/whatsapp-metrics
🔴 /api/analytics/revenue (não existe)
🔴 /api/analytics/funnel (não existe)
🔴 /api/analytics/insights (não existe)
```

---

**📈 Status:** 50% Pronto  
**⏱️ Para 100%:** 7 dias  
**🎯 Próximo:** Remover mocks de funil e receita

