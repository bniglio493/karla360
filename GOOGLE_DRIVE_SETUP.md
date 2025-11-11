# 🔧 Configuração do Google Drive

## 📋 Pré-requisitos

Para usar o Google Drive no sistema, você precisa configurar as credenciais OAuth do Google.

## ⚙️ Configuração

### 1. Google Cloud Console

1. Acesse: [Google Cloud Console](https://console.cloud.google.com/)
2. Crie um novo projeto ou selecione existente
3. Ative a **Google Drive API**:
   - Vá em **APIs & Services > Library**
   - Busque por "Google Drive API"
   - Clique em **Enable**

4. Configure credenciais OAuth:
   - Vá em **APIs & Services > Credentials**
   - Clique em **Create Credentials > OAuth 2.0 Client ID**
   - Configure:
     - **Application type:** Web application
     - **Name:** Fokus360 Google Drive
     - **Authorized redirect URIs:**
       - `http://localhost:3000/api/integrations/google-drive/callback` (desenvolvimento)
       - `https://seu-dominio.com/api/integrations/google-drive/callback` (produção)

5. Copie o **Client ID** e **Client Secret**

### 2. Variáveis de Ambiente

Adicione as seguintes variáveis no arquivo `.env.local`:

```env
# Google OAuth (usado para Google Calendar e Google Drive)
GOOGLE_CLIENT_ID=seu-client-id-aqui.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=seu-client-secret-aqui

# Opcional: Se quiser um redirect URI diferente do padrão
GOOGLE_DRIVE_REDIRECT_URI=http://localhost:3000/api/integrations/google-drive/callback

# URL base do site (necessário para callbacks)
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

### 3. Reiniciar o Servidor

Após adicionar as variáveis, reinicie o servidor Next.js:

```bash
# Parar o servidor (Ctrl+C)
# Depois reiniciar:
npm run dev
```

## ✅ Teste

1. Acesse o Inbox
2. Clique em "Baixar" em uma mensagem com arquivo
3. Selecione "Salvar no Google Drive"
4. Você será redirecionado para autorizar o Google
5. Após autorizar, o arquivo será salvo automaticamente

## 🔍 Troubleshooting

### Erro: "Google OAuth credentials not configured"
- Verifique se as variáveis estão no `.env.local` (não `.env`)
- Reinicie o servidor após adicionar as variáveis
- Verifique se não há espaços extras nas variáveis

### Erro: "redirect_uri_mismatch"
- Verifique se a redirect URI no Google Cloud Console está exatamente igual à configurada
- Certifique-se de incluir `http://localhost:3000/api/integrations/google-drive/callback`

### Arquivo não é salvo após autorização
- Verifique os logs do servidor para ver erros
- Verifique se o Google Drive API está habilitada no Google Cloud Console

