# 💳 Configuração do Stripe - Karla360

## 📋 Passo a Passo Completo

### 1. Criar Conta no Stripe
1. Acesse [stripe.com](https://stripe.com)
2. Clique em "Start now"
3. Crie sua conta (pode usar modo teste)
4. Complete a verificação de identidade

### 2. Obter Chaves da API
1. No Dashboard do Stripe, vá para **Developers > API keys**
2. Copie as chaves:

```bash
# Modo Teste (recomendado para desenvolvimento)
STRIPE_SECRET_KEY=sk_test_51...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_51...

# Modo Produção (apenas quando estiver pronto)
STRIPE_SECRET_KEY=sk_live_51...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_51...
```

### 3. Configurar Webhooks
1. Vá para **Developers > Webhooks**
2. Clique em "Add endpoint"
3. URL: `https://seu-dominio.com/api/webhooks/stripe`
4. Eventos para escutar:
   - `checkout.session.completed`
   - `customer.subscription.created`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
   - `invoice.payment_succeeded`
   - `invoice.payment_failed`
5. Copie o **Signing secret**: `whsec_...`

### 4. Criar Produtos e Preços
1. Vá para **Products**
2. Crie os seguintes produtos:

#### Plano Básico - R$ 97/mês
- **Nome**: Karla360 Básico
- **Descrição**: CRM + IA + Analytics básico
- **Preço**: R$ 97,00 (recorrente mensal)
- **ID**: `fokus360-basic`

#### Plano Pro - R$ 197/mês
- **Nome**: Karla360 Pro
- **Descrição**: CRM + IA + Analytics + Gamificação
- **Preço**: R$ 197,00 (recorrente mensal)
- **ID**: `fokus360-pro`

#### Plano Enterprise - R$ 397/mês
- **Nome**: Karla360 Enterprise
- **Descrição**: Tudo + Suporte prioritário + Customizações
- **Preço**: R$ 397,00 (recorrente mensal)
- **ID**: `fokus360-enterprise`

### 5. Configurar Moeda e Região
1. Vá para **Settings > Business settings**
2. Configure:
   - **Country**: Brazil
   - **Currency**: BRL (Real brasileiro)
   - **Tax ID**: Seu CNPJ (opcional)

### 6. Testar Pagamentos
1. Use cartões de teste do Stripe:
   - **Sucesso**: `4242 4242 4242 4242`
   - **Falha**: `4000 0000 0000 0002`
   - **3D Secure**: `4000 0025 0000 3155`

## 🔧 Configuração no Código

### Atualizar .env.local
```bash
# Stripe Configuration
STRIPE_SECRET_KEY=sk_test_51...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_51...
STRIPE_WEBHOOK_SECRET=whsec_...
```

### Testar Webhook Localmente
```bash
# Instalar Stripe CLI
brew install stripe/stripe-cli/stripe

# Login no Stripe
stripe login

# Escutar webhooks localmente
stripe listen --forward-to localhost:3001/api/webhooks/stripe
```

## 🧪 Testando a Configuração

1. Acesse `http://localhost:3001/dashboard/billing`
2. Clique em "Assinar Plano"
3. Use cartão de teste: `4242 4242 4242 4242`
4. Verifique se o webhook foi recebido

## 🚨 Troubleshooting

### Erro: "Invalid API key"
- Verifique se as chaves estão corretas
- Certifique-se de usar chaves de teste em desenvolvimento

### Erro: "Webhook signature verification failed"
- Verifique se o webhook secret está correto
- Teste com Stripe CLI primeiro

### Erro: "Product not found"
- Verifique se os produtos foram criados no Stripe
- Confirme os IDs dos produtos no código
