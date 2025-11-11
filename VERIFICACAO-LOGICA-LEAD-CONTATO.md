# ✅ Verificação da Lógica LEAD vs CONTATO

## Regras Definidas

### LEAD
- **Definição**: Nome + (email OU telefone)
- **Criado quando**: Mensagem chega com nome + telefone OU nome + email
- **Trigger**: `auto_create_lead_from_message()` cria LEAD automaticamente

### CONTATO
- **Definição**: Nome + email + telefone (todos os 3)
- **Criado quando**: Contato tem os 3 dados completos
- **Observação**: A tabela `contacts` armazena registros mínimos (nome + telefone OU nome + email) para permitir que o trigger funcione, mas apenas registros com os 3 dados são considerados "CONTATOS COMPLETOS"

## Verificação Atual

### ✅ LEAD está sendo criado corretamente
- Trigger verifica: `v_contact.phone IS NOT NULL OR v_contact.email IS NOT NULL`
- Cria LEAD em `pipeline_stage = 'new'` (Novos Leads Manual)
- Query de verificação mostra leads criados: `cb3cfb33-f2e3-4474-8d81-80a43c03b667` com nome + telefone

### ✅ CONTATO mínimo é criado (necessário para trigger)
- Código cria contato mínimo na tabela `contacts` (nome + telefone OU nome + email)
- Isso é necessário porque `messages.contact_id` é NOT NULL
- Mas apenas registros com nome + email + telefone são considerados "CONTATOS COMPLETOS"

### ✅ Lógica está correta
1. Quando chega mensagem WhatsApp:
   - Cria contato mínimo: nome + telefone
   - Trigger cria LEAD automaticamente ✅
   - Se depois conseguir email, contato vira completo ✅

2. Quando chega mensagem Instagram/Messenger:
   - Cria contato mínimo: nome + email/@username
   - Trigger cria LEAD automaticamente ✅
   - Se depois conseguir telefone, contato vira completo ✅

## Conclusão

✅ **Sistema está funcionando corretamente**:
- LEAD é criado quando tem nome + (email OU telefone)
- CONTATO completo requer nome + email + telefone
- Contatos mínimos são criados apenas para permitir criação de mensagens e leads

