# 🤖 Configuração das APIs de IA - Karla360

## 📋 Passo a Passo Completo

### 1. OpenAI (GPT-4, GPT-3.5)

#### Criar Conta e Obter API Key
1. Acesse [platform.openai.com](https://platform.openai.com)
2. Crie uma conta ou faça login
3. Vá para **API Keys**
4. Clique em "Create new secret key"
5. Nome: `fokus360-production`
6. Copie a chave: `sk-...`

#### Configurar Uso
1. Vá para **Usage limits**
2. Configure limite mensal (ex: $50)
3. Adicione método de pagamento

```bash
# Adicionar ao .env.local
OPENAI_API_KEY=sk-...
```

### 2. Anthropic (Claude)

#### Criar Conta e Obter API Key
1. Acesse [console.anthropic.com](https://console.anthropic.com)
2. Crie uma conta
3. Vá para **API Keys**
4. Clique em "Create Key"
5. Nome: `fokus360-claude`
6. Copie a chave: `sk-ant-...`

```bash
# Adicionar ao .env.local
ANTHROPIC_API_KEY=sk-ant-...
```

### 3. Google AI (Gemini)

#### Criar Projeto no Google Cloud
1. Acesse [console.cloud.google.com](https://console.cloud.google.com)
2. Crie um novo projeto: `fokus360-ai`
3. Ative a API do Gemini
4. Vá para **Credentials**
5. Crie uma chave de API
6. Copie a chave: `AIza...`

```bash
# Adicionar ao .env.local
GOOGLE_AI_API_KEY=AIza...
```

## 🔧 Configuração no Código

### Atualizar .env.local
```bash
# AI Configuration
OPENAI_API_KEY=sk-...
ANTHROPIC_API_KEY=sk-ant-...
GOOGLE_AI_API_KEY=AIza...
```

### Testar Integrações
1. Acesse `http://localhost:3001/dashboard/ai-chat`
2. Teste diferentes prompts
3. Verifique qual IA responde melhor

## 💰 Custos Estimados

### OpenAI
- **GPT-3.5-turbo**: $0.0015/1K tokens (entrada), $0.002/1K tokens (saída)
- **GPT-4**: $0.03/1K tokens (entrada), $0.06/1K tokens (saída)
- **Uso estimado**: $10-50/mês

### Anthropic
- **Claude-3-sonnet**: $3/1M tokens (entrada), $15/1M tokens (saída)
- **Uso estimado**: $5-30/mês

### Google AI
- **Gemini Pro**: Gratuito até 15 requests/minuto
- **Uso estimado**: $0-20/mês

## 🧪 Testando as Integrações

### 1. Teste Básico
```bash
# Testar OpenAI
curl -X POST http://localhost:3001/api/ai/test \
  -H "Content-Type: application/json" \
  -d '{"provider": "openai", "prompt": "Olá, como você pode ajudar com vendas imobiliárias?"}'
```

### 2. Teste de Qualificação de Leads
```bash
# Testar qualificação automática
curl -X POST http://localhost:3001/api/ai/qualify-lead \
  -H "Content-Type: application/json" \
  -d '{"message": "Oi, estou procurando um apartamento de 3 quartos na Vila Madalena, orçamento até 800k"}'
```

### 3. Teste de Resposta Automática
```bash
# Testar resposta automática
curl -X POST http://localhost:3001/api/ai/auto-reply \
  -H "Content-Type: application/json" \
  -d '{"channel": "whatsapp", "message": "Boa tarde, gostaria de saber mais sobre os imóveis disponíveis"}'
```

## 🚨 Troubleshooting

### Erro: "Invalid API key"
- Verifique se as chaves estão corretas
- Confirme se as APIs estão ativadas

### Erro: "Rate limit exceeded"
- Implemente retry com backoff
- Use diferentes provedores como fallback

### Erro: "Insufficient credits"
- Adicione créditos na conta
- Configure alertas de uso

## 🔄 Fallback Strategy

O Karla360 usa um sistema de fallback inteligente:

1. **Primário**: OpenAI GPT-4 (melhor qualidade)
2. **Secundário**: Anthropic Claude (boa qualidade)
3. **Terceiro**: Google Gemini (gratuito)
4. **Fallback**: Resposta pré-definida

## 📊 Monitoramento

### Métricas Importantes
- **Tokens utilizados** por provedor
- **Custo mensal** por IA
- **Taxa de sucesso** das respostas
- **Tempo de resposta** médio

### Alertas Configurados
- Uso > 80% do limite mensal
- Custo > $100/mês
- Taxa de erro > 5%
- Tempo de resposta > 10s
