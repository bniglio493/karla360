# 💳 Configuração MCP Stripe - Karla360

## ✅ **O que foi instalado:**
- ✅ Pacote `@stripe/mcp` instalado localmente
- ✅ Configuração MCP atualizada no `.cursor/mcp.json`
- ✅ Variáveis de ambiente atualizadas no `env.example`

## 🔧 **Configuração Necessária**

### 1. **Obter Chave do Stripe**

**Para Desenvolvimento (Recomendado):**
1. Acesse [Stripe Dashboard](https://dashboard.stripe.com/test/apikeys)
2. Copie a **Secret key** (começa com `sk_test_`)
3. Adicione ao seu `.env.local`:

```bash
STRIPE_SECRET_KEY=sk_test_51...
```

**Para Produção:**
1. Acesse [Stripe Dashboard](https://dashboard.stripe.com/apikeys)
2. Copie a **Secret key** (começa com `sk_live_`)
3. Adicione ao seu `.env.local`:

```bash
STRIPE_SECRET_KEY=sk_live_51...
```

### 2. **Configurar no Cursor**

**Opção A: Via Interface do Cursor (Recomendado)**
1. Abra **Settings** (Cmd + ,)
2. Vá em **Features** → **MCP**
3. Clique em **"Add MCP Server"**
4. Preencha:
   - **Name**: `stripe`
   - **Command**: `npx`
   - **Args**: `-y @stripe/mcp --tools=all`
   - **Environment Variables**: `STRIPE_SECRET_KEY` = `sua_chave_aqui`

**Opção B: Via Arquivo de Configuração**
- O arquivo `.cursor/mcp.json` já está configurado
- Apenas adicione sua chave Stripe no `.env.local`

### 3. **Reiniciar o Cursor**
1. Feche completamente o Cursor
2. Abra novamente
3. Aguarde alguns segundos para os MCPs carregarem

## 🛠️ **Ferramentas Disponíveis**

Com o MCP Stripe configurado, você terá acesso a:

### **Gestão de Clientes**
- `create_customer` - Criar clientes
- `list_customers` - Listar clientes

### **Gestão de Produtos e Preços**
- `create_product` - Criar produtos
- `list_products` - Listar produtos
- `create_price` - Criar preços
- `list_prices` - Listar preços

### **Gestão de Assinaturas**
- `list_subscriptions` - Listar assinaturas
- `update_subscription` - Atualizar assinatura
- `cancel_subscription` - Cancelar assinatura

### **Gestão de Faturas**
- `create_invoice` - Criar fatura
- `list_invoices` - Listar faturas
- `finalize_invoice` - Finalizar fatura

### **Gestão de Pagamentos**
- `list_payment_intents` - Listar intenções de pagamento
- `create_refund` - Criar reembolso

### **Outras Ferramentas**
- `search_stripe_resources` - Buscar recursos
- `search_stripe_documentation` - Buscar documentação
- `get_stripe_account_info` - Informações da conta
- `retrieve_balance` - Saldo da conta

## 🧪 **Testando o MCP Stripe**

### **1. Verificar Conexão**
No chat do Cursor, teste:
```
"Liste os clientes do Stripe"
```

### **2. Criar um Cliente de Teste**
```
"Crie um cliente de teste no Stripe com nome 'João Silva' e email 'joao@teste.com'"
```

### **3. Listar Produtos**
```
"Mostre todos os produtos cadastrados no Stripe"
```

### **4. Verificar Assinaturas**
```
"Liste todas as assinaturas ativas"
```

## 🚨 **Troubleshooting**

### **Erro: "Invalid API key"**
- Verifique se a chave Stripe está correta
- Confirme se está usando a chave de teste em desenvolvimento

### **Erro: "MCP server not found"**
- Verifique se o pacote `@stripe/mcp` está instalado
- Reinicie o Cursor completamente

### **Erro: "Permission denied"**
- Verifique se a chave Stripe tem as permissões necessárias
- Use uma chave com permissões de leitura e escrita

## 🔐 **Segurança**

### **Chaves Restritas (Recomendado)**
Para maior segurança, use chaves restritas do Stripe:

1. Acesse [Stripe Dashboard](https://dashboard.stripe.com/test/apikeys)
2. Clique em **"Create restricted key"**
3. Selecione apenas as permissões necessárias:
   - `customers:read`
   - `customers:write`
   - `products:read`
   - `products:write`
   - `subscriptions:read`
   - `subscriptions:write`
   - `invoices:read`
   - `invoices:write`

### **Ambientes Separados**
- **Desenvolvimento**: Use chaves `sk_test_`
- **Produção**: Use chaves `sk_live_`
- **Nunca** commite chaves em repositórios públicos

## 📊 **Monitoramento**

### **Logs do Stripe**
- Acesse [Stripe Dashboard](https://dashboard.stripe.com/test/logs)
- Monitore requisições feitas pelo MCP
- Verifique erros e tentativas de acesso

### **Métricas Importantes**
- Número de clientes criados
- Assinaturas ativas
- Receita gerada
- Taxa de conversão

## 🎯 **Próximos Passos**

1. **Configure sua chave Stripe** no `.env.local`
2. **Reinicie o Cursor**
3. **Teste as ferramentas** no chat
4. **Integre com seu código** usando as ferramentas MCP

---

**💡 Dica**: Use o MCP Stripe para automatizar tarefas como criar clientes, gerenciar assinaturas e gerar relatórios diretamente do Cursor!

**🔗 Documentação**: [Stripe MCP Official Docs](https://docs.stripe.com/mcp)



