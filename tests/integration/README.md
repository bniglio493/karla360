# Testes de Integração

## 📋 Sobre

Estes testes verificam a integração entre componentes do sistema, incluindo:
- APIs HTTP (requer servidor rodando)
- Integração entre serviços
- Fluxos completos de funcionalidades

## 🚀 Como Executar

### Pré-requisitos

1. **Servidor Next.js deve estar rodando:**
   ```bash
   npm run dev
   ```

2. **Supabase local deve estar rodando** (se testando autenticação):
   ```bash
   supabase start
   ```

### Executar Todos os Testes de Integração

```bash
npm test -- --testPathPattern="integration"
```

### Executar Testes Específicos

```bash
# Apenas testes de autenticação
npm test -- --testPathPattern="integration.*auth"

# Apenas testes do Stripe
npm test -- --testPathPattern="integration.*stripe"

# Apenas testes do CRM
npm test -- --testPathPattern="integration.*crm"
```

## 📝 Estrutura

- `auth-api.test.ts` - Testes de APIs de autenticação
- `stripe-api.test.ts` - Testes de APIs do Stripe
- `whatsapp-api.test.ts` - Testes de APIs do WhatsApp
- `crm-api.test.ts` - Testes de APIs do CRM/Leads
- `ai-api.test.ts` - Testes de APIs de AI

## ⚠️ Notas Importantes

1. **Modo Desenvolvimento**: Muitas APIs usam `subscription-state` mock em desenvolvimento, então os testes são adaptados para isso.

2. **Autenticação**: Testes que requerem autenticação podem falhar se o usuário não estiver autenticado. Isso é esperado e os testes são escritos para lidar com ambos os cenários (401 ou 200).

3. **Servidor Não Disponível**: Se o servidor não estiver rodando, os testes falharão com erros de conexão. Certifique-se de que o servidor está rodando antes de executar os testes.

## 🔧 Configuração

As variáveis de ambiente usadas:
- `NEXT_PUBLIC_APP_URL` - URL da aplicação (padrão: `http://localhost:3000`)
- `NEXT_PUBLIC_SUPABASE_URL` - URL do Supabase (padrão: `http://localhost:54321`)
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` - Chave anônima do Supabase

## 📊 Cobertura Atual

- ✅ APIs de Autenticação (estrutura e validação)
- ✅ APIs do Stripe (subscriptions, cancel, update)
- ✅ APIs do WhatsApp (status, send, health)
- ✅ APIs do CRM (CRUD de leads)
- ✅ APIs de AI (qualificação de leads)

