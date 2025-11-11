# ⚡ Configuração Rápida - Karla360

## 🚀 Setup Automático (Recomendado)

Execute o script de configuração automática:

```bash
node setup-config.js
```

O script irá guiá-lo através de todas as configurações necessárias.

## 📋 Setup Manual

### 1. Supabase (5 minutos)
1. Acesse [supabase.com](https://supabase.com)
2. Crie um projeto
3. Copie as credenciais para `.env.local`

### 2. Stripe (3 minutos)
1. Acesse [stripe.com](https://stripe.com)
2. Obtenha as chaves de teste
3. Adicione ao `.env.local`

### 3. OpenAI (2 minutos)
1. Acesse [platform.openai.com](https://platform.openai.com)
2. Crie uma API key
3. Adicione ao `.env.local`

### 4. WhatsApp (10 minutos)
1. Acesse [developers.facebook.com](https://developers.facebook.com)
2. Configure WhatsApp Business API
3. Configure webhook

## 🔧 Comandos Rápidos

```bash
# 1. Instalar dependências
npm install

# 2. Configurar ambiente
node setup-config.js

# 3. Executar migrações do Supabase
# (Siga o guia SUPABASE_SETUP.md)

# 4. Iniciar servidor
npm run dev

# 5. Acessar aplicação
open http://localhost:3001
```

## ✅ Checklist de Configuração

- [ ] Supabase configurado
- [ ] Stripe configurado
- [ ] OpenAI configurado
- [ ] Anthropic configurado (opcional)
- [ ] Google AI configurado (opcional)
- [ ] WhatsApp configurado
- [ ] Migrações executadas
- [ ] Webhooks configurados
- [ ] Testes realizados

## 🧪 Testes Rápidos

### Testar Supabase
```bash
curl http://localhost:3001/api/health
```

### Testar Stripe
```bash
curl http://localhost:3001/api/stripe/test
```

### Testar IA
```bash
curl -X POST http://localhost:3001/api/ai/test \
  -H "Content-Type: application/json" \
  -d '{"prompt": "Teste"}'
```

### Testar WhatsApp
```bash
curl -X POST http://localhost:3001/api/whatsapp/test
```

## 🚨 Problemas Comuns

### Erro 500 no servidor
- Verifique se todas as variáveis de ambiente estão configuradas
- Confirme se as APIs estão ativas

### Erro de conexão com Supabase
- Verifique as credenciais
- Confirme se o projeto está ativo

### Erro de pagamento no Stripe
- Use cartões de teste
- Verifique se está em modo teste

### IA não responde
- Verifique as chaves de API
- Confirme se tem créditos disponíveis

## 📞 Suporte

- **Documentação**: Veja os arquivos `*_SETUP.md`
- **Issues**: Crie uma issue no GitHub
- **Discord**: [Link do servidor Discord]

## 🎯 Próximos Passos

1. **Personalizar tema** - Acesse `/dashboard/settings/theme`
2. **Configurar usuários** - Adicione sua equipe
3. **Importar dados** - Use a API para importar leads
4. **Configurar automações** - Crie workflows personalizados
5. **Deploy** - Configure para produção

---

**Karla360** - A plataforma imobiliária mais avançada do mercado! 🏠✨
