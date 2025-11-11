# 📱 Configuração do WhatsApp - Karla360

## 📋 Passo a Passo Completo

### 1. Criar App no Meta for Developers

#### Configurar Conta
1. Acesse [developers.facebook.com](https://developers.facebook.com)
2. Faça login com sua conta Facebook
3. Clique em "My Apps" > "Create App"
4. Selecione "Business" como tipo de app
5. Nome: `Karla360 WhatsApp`
6. Email de contato: `seu-email@exemplo.com`

#### Configurar WhatsApp Business API
1. No dashboard do app, vá para **WhatsApp** > **Getting Started**
2. Clique em "Set up WhatsApp Business API"
3. Escolha "Cloud API" (recomendado)
4. Selecione sua conta comercial do WhatsApp Business

### 2. Obter Credenciais

#### Access Token
1. Vá para **WhatsApp** > **API Setup**
2. Copie o **Temporary access token**
3. Para produção, gere um **Permanent access token**

#### Phone Number ID
1. Na mesma página, copie o **Phone number ID**
2. Formato: `123456789012345`

#### Webhook Verify Token
1. Vá para **WhatsApp** > **Configuration**
2. Em **Webhook**, clique em "Edit"
3. Crie um token personalizado: `fokus360_webhook_2024`
4. Copie o token

### 3. Configurar Webhook

#### URL do Webhook
```
https://seu-dominio.com/api/webhooks/whatsapp
```

#### Eventos para Escutar
- `messages` - Mensagens recebidas
- `message_deliveries` - Confirmação de entrega
- `message_reads` - Confirmação de leitura
- `message_reactions` - Reações às mensagens

#### Verificar Webhook
1. Cole a URL do webhook
2. Cole o verify token
3. Clique em "Verify and Save"

### 4. Configurar Número de Telefone

#### Adicionar Número
1. Vá para **WhatsApp** > **Phone Numbers**
2. Clique em "Add phone number"
3. Escolha um número disponível
4. Configure o nome de exibição: `Karla360 Imóveis`

#### Configurar Mensagem de Boas-vindas
1. Vá para **WhatsApp** > **Message Templates**
2. Crie um template de boas-vindas:

```
Olá! 👋

Bem-vindo ao Karla360, seu hub imobiliário inteligente!

🏠 Encontre o imóvel perfeito
🤖 IA para qualificar leads
📊 Analytics avançado
🎯 Gamificação para vendedores

Como posso ajudá-lo hoje?
```

### 5. Configurar Templates de Mensagem

#### Template de Confirmação de Lead
```
*Novo Lead Cadastrado* ✅

Nome: {{lead_name}}
Email: {{lead_email}}
Telefone: {{lead_phone}}
Interesse: {{property_type}}
Orçamento: R$ {{budget}}

Status: {{status}}
Fonte: {{source}}

Próximos passos: {{next_action}}
```

#### Template de Agendamento
```
*Visita Agendada* 📅

Olá {{lead_name}}!

Sua visita foi agendada para:
📅 Data: {{visit_date}}
🕐 Horário: {{visit_time}}
📍 Endereço: {{property_address}}

Confirme sua presença respondendo SIM.

Obrigado! 🙏
```

## 🔧 Configuração no Código

### Atualizar .env.local
```bash
# WhatsApp Configuration
WHATSAPP_ACCESS_TOKEN=EAA...
WHATSAPP_PHONE_NUMBER_ID=123456789012345
WHATSAPP_WEBHOOK_VERIFY_TOKEN=fokus360_webhook_2024
```

### Testar Webhook Localmente
```bash
# Instalar ngrok
brew install ngrok

# Expor porta local
ngrok http 3001

# Usar a URL do ngrok no webhook do Meta
# Exemplo: https://abc123.ngrok.io/api/webhooks/whatsapp
```

## 🧪 Testando a Configuração

### 1. Teste de Recebimento
1. Envie uma mensagem para o número do WhatsApp Business
2. Verifique se aparece no dashboard: `http://localhost:3001/dashboard/inbox`
3. Confirme se a IA responde automaticamente

### 2. Teste de Envio
1. Acesse `http://localhost:3001/dashboard/inbox`
2. Clique em um lead
3. Envie uma mensagem de teste
4. Verifique se foi entregue

### 3. Teste de Templates
1. Use o endpoint de teste:
```bash
curl -X POST http://localhost:3001/api/whatsapp/send-template \
  -H "Content-Type: application/json" \
  -d '{
    "to": "5511999999999",
    "template": "welcome",
    "parameters": {
      "lead_name": "João Silva"
    }
  }'
```

## 📊 Monitoramento

### Métricas Importantes
- **Mensagens recebidas** por dia
- **Taxa de resposta** automática
- **Tempo médio** de resposta
- **Leads qualificados** via WhatsApp

### Alertas Configurados
- Falha no webhook > 5 minutos
- Taxa de erro > 10%
- Mensagens não entregues > 5%
- Limite de API atingido

## 🚨 Troubleshooting

### Erro: "Invalid access token"
- Verifique se o token está correto
- Confirme se não expirou
- Gere um novo token se necessário

### Erro: "Webhook verification failed"
- Verifique se o verify token está correto
- Confirme se a URL está acessível
- Teste com ngrok primeiro

### Erro: "Phone number not verified"
- Verifique se o número está verificado no Meta
- Confirme se o número está ativo
- Reenvie o código de verificação

## 🔄 Integração com IA

### Respostas Automáticas
1. **Qualificação de leads** - IA analisa a mensagem
2. **Agendamento** - IA sugere horários disponíveis
3. **Informações de imóveis** - IA busca no banco de dados
4. **Follow-up** - IA envia mensagens de acompanhamento

### Fluxo Inteligente
```
Mensagem recebida
    ↓
IA analisa intenção
    ↓
Classifica como: Lead/Consulta/Agendamento
    ↓
Resposta automática personalizada
    ↓
Atualiza CRM automaticamente
    ↓
Notifica agente responsável
```
