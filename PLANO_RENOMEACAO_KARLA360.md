# 🔄 PLANO DE RENOMEAÇÃO: Fokus360 → Karla360

**Data:** 22 de Outubro de 2025  
**Objetivo:** Renomear todo o sistema de forma segura e organizada  
**Mudança:** `Fokus360` → `Karla360`

---

# 📋 ÍNDICE

1. [Resumo Executivo](#1-resumo-executivo)
2. [Análise de Impacto](#2-análise-de-impacto)
3. [Plano Passo a Passo](#3-plano-passo-a-passo)
4. [Checklist Completo](#4-checklist-completo)
5. [Comandos e Scripts](#5-comandos-e-scripts)
6. [Testes de Validação](#6-testes-de-validação)
7. [Rollback Plan](#7-rollback-plan)

---

# 1. RESUMO EXECUTIVO

## 1.1 O Que Será Mudado

### Mudanças de Nome:
```
Fokus360     → Karla360
fokus360     → karla360
FOKUS360     → KARLA360
Fokus 360    → Karla 360
fokus-360    → karla-360
```

### Mudanças de URL/Domínio (se aplicável):
```
fokus360.com → karla360.com (se houver)
```

## 1.2 Áreas Afetadas

```
✅ Arquivos de Código (TypeScript/JavaScript)
✅ Componentes React
✅ Documentação (Markdown)
✅ Banco de Dados (textos, descrições)
✅ Variáveis de Ambiente
✅ Configurações (package.json, etc)
✅ README e docs
✅ Comentários no código
✅ Meta tags e SEO
✅ Emails e templates
✅ Nome da pasta do projeto
✅ Repositório Git (opcional)
```

## 1.3 Estratégia Recomendada

**🎯 OPÇÃO SEGURA (Recomendada):**

1. ✅ Fazer backup COMPLETO antes
2. ✅ Renomear em branch separada
3. ✅ Testar tudo antes de merge
4. ✅ Deploy gradual (staging → produção)

**Timeline:** 1-2 dias

---

# 2. ANÁLISE DE IMPACTO

## 2.1 Arquivos Afetados (Estimativa)

### 📊 Números Aproximados:

```
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  CATEGORIA              │  ARQUIVOS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  Documentação MD        │    20+
  Código TypeScript/JS   │   100+
  Componentes React      │    50+
  Configurações          │    10+
  Banco de Dados         │     0*
  Assets/Imagens         │     5+
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  TOTAL ESTIMADO         │   185+
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

**Nota:** * O banco não tem referências hardcoded ao nome "Fokus360"

## 2.2 Locais Específicos

### 🔴 CRÍTICO (Pode quebrar o sistema):

1. **package.json**
   - Nome do projeto
   - Descrição
   - Keywords
   - Homepage
   - Repository URL

2. **Variáveis de Ambiente** (.env.example, .env.local)
   - NEXT_PUBLIC_APP_URL
   - Emails (se tiver `@fokus360.com`)

3. **Configurações**
   - next.config.js
   - vercel.json
   - tailwind.config.js (se tiver referências)

4. **Meta Tags e SEO**
   - layout.tsx (metadata)
   - Todos os page.tsx com metadata
   - manifest.json (PWA)

### 🟡 IMPORTANTE (Não quebra, mas precisa mudar):

5. **Documentação**
   - README.md
   - Todos os .md na raiz
   - /docs/**

6. **Componentes e UI**
   - Headers
   - Footers
   - Landing page
   - Dashboards
   - Emails templates

7. **Comentários no Código**
   - Comentários com "Fokus360"
   - JSDoc
   - TODO comments

### 🟢 BAIXA PRIORIDADE (Cosmético):

8. **Pasta do Projeto**
   - Renomear `/fokus360` → `/karla360`

9. **Repositório Git**
   - Nome do repo
   - URL do remote

---

# 3. PLANO PASSO A PASSO

## 3.1 PREPARAÇÃO (30 min)

### Passo 1: Backup Completo ✅

```bash
# 1. Criar backup do projeto inteiro
cd ..
cp -r fokus360 fokus360-backup-$(date +%Y%m%d-%H%M%S)

# 2. Commit de tudo que está pendente
cd fokus360
git add .
git commit -m "chore: backup antes da renomeação para Karla360"

# 3. Criar tag de backup
git tag -a v1.0.0-pre-rename -m "Backup antes de renomear para Karla360"

# 4. Push do backup (se tiver remote)
git push origin main --tags
```

### Passo 2: Criar Branch de Trabalho ✅

```bash
# Criar e ir para branch de renomeação
git checkout -b rename-to-karla360
```

### Passo 3: Fazer Busca Exploratória ✅

```bash
# Contar quantas ocorrências existem
grep -r "Fokus360" . --exclude-dir={node_modules,.next,dist,build,.git} | wc -l
grep -r "fokus360" . --exclude-dir={node_modules,.next,dist,build,.git} | wc -l
grep -r "FOKUS360" . --exclude-dir={node_modules,.next,dist,build,.git} | wc -l

# Listar todos os arquivos afetados
grep -r "Fokus360" . --exclude-dir={node_modules,.next,dist,build,.git} -l > arquivos-afetados.txt
```

---

## 3.2 RENOMEAÇÃO (2-4 horas)

### Passo 4: Arquivos de Configuração (Prioridade MÁXIMA)

#### 4.1 package.json
```bash
# Editar manualmente ou via script
```

**Antes:**
```json
{
  "name": "fokus360",
  "description": "Hub Imobiliário IA-First - SaaS completo com CRM omnichannel",
  "keywords": ["imobiliário", "saas", "crm", "ia", "nextjs", "supabase", "stripe"],
  "author": "Fokus360 Team",
  "homepage": "https://github.com/seu-usuario/fokus360#readme",
  "repository": {
    "type": "git",
    "url": "https://github.com/seu-usuario/fokus360.git"
  },
  "bugs": {
    "url": "https://github.com/seu-usuario/fokus360/issues"
  }
}
```

**Depois:**
```json
{
  "name": "karla360",
  "description": "Hub Imobiliário IA-First - SaaS completo com CRM omnichannel",
  "keywords": ["imobiliário", "saas", "crm", "ia", "nextjs", "supabase", "stripe"],
  "author": "Karla360 Team",
  "homepage": "https://github.com/seu-usuario/karla360#readme",
  "repository": {
    "type": "git",
    "url": "https://github.com/seu-usuario/karla360.git"
  },
  "bugs": {
    "url": "https://github.com/seu-usuario/karla360/issues"
  }
}
```

#### 4.2 env.example
```bash
# Editar manualmente
```

**Antes:**
```env
NEXT_PUBLIC_APP_URL=http://localhost:3000
# ... outros
```

**Depois:**
```env
NEXT_PUBLIC_APP_URL=http://localhost:3000
# (não muda se for localhost)
# Se tiver domínio:
# NEXT_PUBLIC_APP_URL=https://karla360.com
```

#### 4.3 manifest.json (PWA)
```bash
# Editar public/manifest.json
```

**Antes:**
```json
{
  "name": "Fokus360",
  "short_name": "Fokus360",
  "description": "Hub Imobiliário IA-First"
}
```

**Depois:**
```json
{
  "name": "Karla360",
  "short_name": "Karla360",
  "description": "Hub Imobiliário IA-First"
}
```

### Passo 5: Renomeação Automática com Script ✅

Criar arquivo `rename-script.sh`:

```bash
#!/bin/bash

# Script de renomeação Fokus360 → Karla360
# Execute com: chmod +x rename-script.sh && ./rename-script.sh

echo "🔄 Iniciando renomeação Fokus360 → Karla360..."

# Função para renomear em arquivo
rename_in_file() {
    local file=$1
    
    # Ignorar arquivos binários e node_modules
    if [[ $file == *"node_modules"* ]] || \
       [[ $file == *".next"* ]] || \
       [[ $file == *"dist/"* ]] || \
       [[ $file == *".git/"* ]] || \
       [[ $file == *"rename-script.sh"* ]]; then
        return
    fi
    
    # Verificar se é arquivo de texto
    if file "$file" | grep -q text; then
        # Fazer as substituições
        sed -i.bak \
            -e 's/Fokus360/Karla360/g' \
            -e 's/fokus360/karla360/g' \
            -e 's/FOKUS360/KARLA360/g' \
            -e 's/Fokus 360/Karla 360/g' \
            -e 's/fokus-360/karla-360/g' \
            "$file"
        
        # Remover backup se arquivo mudou
        if diff "$file" "$file.bak" > /dev/null 2>&1; then
            rm "$file.bak"
        else
            echo "✅ Renomeado: $file"
            rm "$file.bak"
        fi
    fi
}

export -f rename_in_file

# Encontrar e renomear em todos os arquivos
echo "📝 Renomeando em arquivos..."

find . -type f \
    ! -path "*/node_modules/*" \
    ! -path "*/.next/*" \
    ! -path "*/dist/*" \
    ! -path "*/.git/*" \
    ! -path "*/fokus360-backup-*/*" \
    -exec bash -c 'rename_in_file "$0"' {} \;

echo "✅ Renomeação concluída!"
echo ""
echo "📊 Verificando quantas ocorrências restam..."
remaining=$(grep -r "Fokus360\|fokus360\|FOKUS360" . \
    --exclude-dir={node_modules,.next,dist,build,.git} \
    2>/dev/null | wc -l)

echo "Ocorrências restantes: $remaining"
echo ""
echo "⚠️  IMPORTANTE: Revise os arquivos manualmente antes de continuar!"
```

**Executar:**
```bash
chmod +x rename-script.sh
./rename-script.sh
```

### Passo 6: Renomeações Manuais Importantes

#### 6.1 Metadata em layout.tsx
```tsx
// src/app/layout.tsx

export const metadata: Metadata = {
  title: {
    default: 'Karla360 - Hub Imobiliário IA-First',
    template: '%s | Karla360'
  },
  description: 'SaaS imobiliário completo com IA, CRM omnichannel, analytics e gamificação.',
  keywords: ['imobiliário', 'crm', 'ia', 'karla360'],
  authors: [{ name: 'Karla360 Team' }],
  openGraph: {
    title: 'Karla360',
    description: 'Hub Imobiliário IA-First',
    siteName: 'Karla360',
  }
}
```

#### 6.2 Landing Page (src/app/page.tsx)
Buscar e substituir todos os textos visíveis.

#### 6.3 Headers e Footers
```bash
# Encontrar componentes de header/footer
find src/components -name "*header*" -o -name "*footer*"
```

Editar manualmente cada um.

#### 6.4 Emails e Usuários de Teste

**Opção 1: Manter emails antigos** (mais fácil)
```
broker@fokus360.com     → Manter (já está no banco)
imobiliaria@fokus360.com → Manter
corretor@fokus360.com   → Manter
```

**Opção 2: Criar novos emails** (mais trabalho)
```
broker@karla360.com     → Criar novos no banco
imobiliaria@karla360.com
corretor@karla360.com
```

### Passo 7: Renomear Pasta do Projeto (Opcional)

**⚠️ FAZER POR ÚLTIMO, DEPOIS DE TESTAR TUDO**

```bash
# Voltar para pasta pai
cd ..

# Renomear pasta
mv fokus360 karla360

# Entrar na nova pasta
cd karla360

# Atualizar remote do git (se necessário)
git remote set-url origin https://github.com/seu-usuario/karla360.git
```

---

## 3.3 VALIDAÇÃO (1 hora)

### Passo 8: Verificar Mudanças ✅

```bash
# Ver o que foi mudado
git status

# Ver diff de alguns arquivos importantes
git diff package.json
git diff README.md
git diff src/app/layout.tsx

# Ver todos os arquivos modificados
git diff --name-only
```

### Passo 9: Buscar Ocorrências Restantes ✅

```bash
# Procurar por "Fokus" (case insensitive)
grep -ri "fokus" . \
    --exclude-dir={node_modules,.next,dist,build,.git} \
    --color=always

# Se encontrar algo, decidir se precisa mudar ou não
```

### Passo 10: Testes de Build ✅

```bash
# Limpar cache
npm run clean
rm -rf node_modules package-lock.json

# Reinstalar dependências
npm install

# Build de teste
npm run build

# Se build passar, testar localmente
npm run dev
```

### Passo 11: Checklist de Testes Manuais ✅

Abrir `http://localhost:3000` e verificar:

- [ ] **Landing page** mostra "Karla360"
- [ ] **Login page** título correto
- [ ] **Dashboard header** mostra "Karla360"
- [ ] **Footer** mostra "Karla360"
- [ ] **Aba do navegador** título correto
- [ ] **Emails de teste** ainda funcionam
- [ ] **Criar agente IA** funciona
- [ ] **Inbox** funciona
- [ ] **CRM** funciona
- [ ] **WhatsApp** ainda conecta
- [ ] **Não há erros no console**
- [ ] **Não há warnings de build**

---

## 3.4 COMMIT E DEPLOY (30 min)

### Passo 12: Commit das Mudanças ✅

```bash
# Ver status final
git status

# Adicionar tudo
git add .

# Commit
git commit -m "refactor: renomear projeto de Fokus360 para Karla360

BREAKING CHANGE: Nome do projeto mudado de Fokus360 para Karla360

Mudanças:
- Nome em package.json
- Todas as referências em código
- Documentação completa
- Meta tags e SEO
- Componentes de UI
- Configurações

Testado: ✅ Build OK | ✅ Testes manuais OK
"

# Push para branch
git push origin rename-to-karla360
```

### Passo 13: Merge para Main ✅

```bash
# Voltar para main
git checkout main

# Merge da branch
git merge rename-to-karla360

# Push para main
git push origin main

# Deletar branch de trabalho
git branch -d rename-to-karla360
git push origin --delete rename-to-karla360
```

### Passo 14: Deploy (se aplicável) ✅

#### Se usar Vercel:

1. **Atualizar variáveis de ambiente** no painel Vercel
2. **Redeploy** automático acontecerá no push
3. **Testar** em staging primeiro
4. **Promover** para produção

#### Variáveis a verificar:
```env
NEXT_PUBLIC_APP_URL → Mudar para karla360.com (se tiver)
Emails → Verificar se precisam mudar
```

---

# 4. CHECKLIST COMPLETO

## 4.1 Antes de Começar

```
✅ Backup completo feito
✅ Branch de trabalho criada
✅ Equipe notificada da mudança
✅ Tempo reservado (4-6 horas)
✅ Sem deploy em produção agendado
```

## 4.2 Arquivos Principais

### Configurações:
```
✅ package.json
✅ package-lock.json (auto-gerado)
✅ .env.example
✅ .env.local (não commitado)
✅ next.config.js
✅ vercel.json
✅ manifest.json (PWA)
```

### Documentação:
```
✅ README.md
✅ INSTALL.md
✅ FEATURES.md
✅ ADVANCED_FEATURES.md
✅ QUICK_SETUP.md
✅ INICIO_RAPIDO.md
✅ PLANO_TECNICO_PRODUCAO.md
✅ DOCUMENTACAO_COMPLETA_DESENVOLVEDOR.md
✅ Todos os outros .md na raiz
✅ /docs/** (se houver)
```

### Código:
```
✅ src/app/layout.tsx (metadata)
✅ src/app/page.tsx (landing)
✅ src/components/layout/header.tsx
✅ src/components/layout/footer.tsx
✅ src/components/** (buscar "Fokus")
✅ Comentários no código
```

### Variáveis de Ambiente:
```
✅ NEXT_PUBLIC_APP_URL
✅ Emails (@fokus360.com → @karla360.com?)
✅ Verificar .env.production
```

### Assets:
```
✅ Favicon (pode manter ou trocar)
✅ Logo (se tiver texto "Fokus360")
✅ OG Image (se tiver)
✅ Screenshots de docs
```

## 4.3 Testes

### Build:
```
✅ npm run clean
✅ npm install
✅ npm run build → Sem erros
✅ npm run dev → Funciona
```

### Funcionalidades:
```
✅ Login funciona
✅ Dashboard carrega
✅ Agentes IA CRUD
✅ Inbox funciona
✅ WhatsApp conecta
✅ CRM funciona
✅ Nenhum erro no console
```

### Visual:
```
✅ Título da página correto
✅ Header mostra "Karla360"
✅ Footer mostra "Karla360"
✅ Landing page texto correto
✅ Meta tags corretas
```

## 4.4 Deploy

```
✅ Branch mergeada
✅ Push para main
✅ Variáveis de ambiente atualizadas
✅ Deploy em staging testado
✅ Deploy em produção OK
✅ DNS (se mudou domínio)
✅ SSL certificado OK
```

---

# 5. COMANDOS E SCRIPTS

## 5.1 Script de Busca

```bash
#!/bin/bash
# buscar-fokus.sh - Encontrar todas as ocorrências

echo "🔍 Buscando 'Fokus' em todos os arquivos..."
echo ""

echo "📄 Arquivos com 'Fokus360':"
grep -ril "Fokus360" . \
    --exclude-dir={node_modules,.next,dist,build,.git,fokus360-backup-*} \
    | sort

echo ""
echo "📊 Total de ocorrências:"
grep -ri "fokus" . \
    --exclude-dir={node_modules,.next,dist,build,.git,fokus360-backup-*} \
    | wc -l
```

## 5.2 Script de Verificação Pós-Rename

```bash
#!/bin/bash
# verificar-rename.sh

echo "🔍 Verificando se ainda existe 'Fokus'..."

# Buscar "Fokus" (exceto em backups)
found=$(grep -ri "fokus" . \
    --exclude-dir={node_modules,.next,dist,build,.git,fokus360-backup-*} \
    2>/dev/null | wc -l)

if [ $found -eq 0 ]; then
    echo "✅ Nenhuma ocorrência de 'Fokus' encontrada!"
    echo "✅ Renomeação completa!"
else
    echo "⚠️  Ainda existem $found ocorrências de 'Fokus'"
    echo ""
    echo "Arquivos:"
    grep -ril "fokus" . \
        --exclude-dir={node_modules,.next,dist,build,.git,fokus360-backup-*}
fi
```

## 5.3 Script de Rollback

```bash
#!/bin/bash
# rollback.sh - Voltar para Fokus360

echo "⚠️  ROLLBACK: Voltando para Fokus360..."
echo ""
read -p "Tem certeza? (yes/no) " confirm

if [ "$confirm" != "yes" ]; then
    echo "❌ Cancelado"
    exit 1
fi

# Voltar para commit anterior
git reset --hard HEAD~1

# Forçar push (CUIDADO!)
# git push origin main --force

echo "✅ Rollback completo!"
```

---

# 6. TESTES DE VALIDAÇÃO

## 6.1 Testes Automatizados

Se tiver testes, rodar:

```bash
npm run test
npm run test:e2e
```

Verificar se passam com o novo nome.

## 6.2 Testes Manuais

### Teste 1: Busca Global
- Abrir app
- Usar busca global (Ctrl+K)
- Verificar se aparece "Karla360" nos resultados

### Teste 2: Notificações
- Criar um lead
- Verificar notificação toast
- Ver se menciona "Karla360"

### Teste 3: Email (se tiver)
- Trigger um email
- Verificar assunto e corpo
- Ver se está "Karla360"

### Teste 4: PWA
- Instalar PWA
- Verificar nome do app instalado
- Ver se é "Karla360"

### Teste 5: Meta Tags
```bash
# Verificar meta tags
curl http://localhost:3000 | grep -i "fokus"
# Não deve retornar nada

curl http://localhost:3000 | grep -i "karla"
# Deve retornar várias linhas
```

---

# 7. ROLLBACK PLAN

## 7.1 Se Algo Der Errado ANTES do Merge

```bash
# 1. Descartar mudanças
git checkout .

# 2. Voltar para main
git checkout main

# 3. Deletar branch
git branch -D rename-to-karla360
```

## 7.2 Se Algo Der Errado DEPOIS do Merge

```bash
# 1. Restaurar do backup
cd ..
rm -rf karla360  # ou fokus360
cp -r fokus360-backup-YYYYMMDD-HHMMSS fokus360
cd fokus360

# 2. Ou reverter commit
git revert HEAD
git push origin main
```

## 7.3 Se Algo Der Errado em PRODUÇÃO

```bash
# 1. Deploy do commit anterior
git revert HEAD
git push origin main
# Vercel vai fazer redeploy automático

# 2. Ou restaurar da tag
git reset --hard v1.0.0-pre-rename
git push origin main --force  # CUIDADO!
```

---

# 8. CONSIDERAÇÕES ESPECIAIS

## 8.1 Banco de Dados

✅ **ÓTIMA NOTÍCIA:** O banco de dados **NÃO** tem referências hardcoded ao nome "Fokus360"!

Todas as tabelas usam campos genéricos como:
- `organization_id`
- `user_id`
- `name` (texto livre)

**Não precisa alterar nada no banco!** 🎉

## 8.2 WhatsApp Sessions

As sessões do WhatsApp estão em:
```
/baileys_session/
/whatsapp_sessions/
```

Essas pastas **NÃO** precisam ser renomeadas.

## 8.3 Logs e Arquivos Temporários

```
/logs/
/temp/
/.next/
/dist/
```

Não precisam ser renomeados (são ignorados pelo git).

## 8.4 Domínio e DNS

Se for mudar o domínio:

```
fokus360.com → karla360.com
```

**Checklist:**
- [ ] Comprar domínio karla360.com
- [ ] Configurar DNS
- [ ] SSL certificado
- [ ] Atualizar NEXT_PUBLIC_APP_URL
- [ ] Atualizar webhooks (Stripe, WhatsApp)
- [ ] Redirect de fokus360.com → karla360.com (301)

---

# 9. TIMELINE RECOMENDADA

## Opção 1: RÁPIDA (4-6 horas)

```
09:00 - 09:30  │ Backup e preparação
09:30 - 10:00  │ Criar branch e exploração
10:00 - 12:00  │ Renomeação automática + manual
12:00 - 13:00  │ Almoço
13:00 - 14:00  │ Validação e testes
14:00 - 14:30  │ Commit e merge
14:30 - 15:00  │ Deploy e verificação final
```

## Opção 2: SEGURA (2 dias)

```
DIA 1:
09:00 - 12:00  │ Backup, branch, renomeação
12:00 - 13:00  │ Almoço
13:00 - 17:00  │ Validação exaustiva
17:00 - 18:00  │ Code review com equipe

DIA 2:
09:00 - 10:00  │ Últimos ajustes
10:00 - 11:00  │ Merge e commit
11:00 - 12:00  │ Deploy staging
12:00 - 13:00  │ Almoço
13:00 - 14:00  │ Testes em staging
14:00 - 15:00  │ Deploy produção
15:00 - 16:00  │ Monitoramento
```

---

# 10. PERGUNTAS FREQUENTES

## Q1: E se eu esquecer de mudar algo?

**R:** Use a busca global:
```bash
grep -ri "fokus" . --exclude-dir={node_modules,.next}
```

Você pode fazer commits incrementais depois.

## Q2: Preciso mudar o nome da pasta do projeto?

**R:** Não é obrigatório, mas é recomendado para consistência. Faça por último.

## Q3: E os emails de teste no banco?

**R:** Pode manter `@fokus360.com`. São apenas dados de teste.

## Q4: Preciso avisar usuários?

**R:** Se tiver usuários em produção, sim! Envie um email avisando.

## Q5: E o repositório Git?

**R:** Você pode:
1. Manter o nome atual (mais fácil)
2. Renomear no GitHub/GitLab
3. Criar repo novo e migrar

## Q6: Quanto tempo demora?

**R:** 
- Renomeação: 2-4 horas
- Testes: 1-2 horas
- Deploy: 30min - 1h
- **Total: 4-7 horas**

---

# 11. COMANDOS PRONTOS

## Sequência Completa (Copy/Paste):

```bash
# ============================================
# SEQUÊNCIA COMPLETA DE RENOMEAÇÃO
# ============================================

# 1. BACKUP
cd ..
cp -r fokus360 fokus360-backup-$(date +%Y%m%d-%H%M%S)
cd fokus360

# 2. COMMIT ATUAL
git add .
git commit -m "chore: backup antes da renomeação"
git tag -a v1.0.0-pre-rename -m "Backup antes de renomear para Karla360"

# 3. BRANCH
git checkout -b rename-to-karla360

# 4. EXPLORAÇÃO
grep -ri "fokus" . --exclude-dir={node_modules,.next,dist,build,.git} | wc -l

# 5. RENOMEAÇÃO (usar script acima ou manual)

# 6. BUILD TEST
npm run clean
npm install
npm run build

# 7. TEST LOCAL
npm run dev
# Abrir http://localhost:3000 e testar

# 8. COMMIT
git add .
git commit -m "refactor: renomear projeto de Fokus360 para Karla360"

# 9. MERGE
git checkout main
git merge rename-to-karla360

# 10. PUSH
git push origin main

# 11. CLEANUP
git branch -d rename-to-karla360

# ✅ PRONTO!
```

---

# 12. CONCLUSÃO

## ✅ Checklist Final:

```
✅ Backup criado
✅ Branch criada
✅ Arquivos renomeados
✅ Build OK
✅ Testes OK
✅ Commit feito
✅ Merge OK
✅ Deploy OK
✅ Verificação final OK
✅ Equipe notificada
✅ Documentação atualizada
```

## 🎯 Próximos Passos:

1. **Monitorar** erros nos primeiros dias
2. **Atualizar** qualquer doc que esqueceu
3. **Comunicar** a mudança (se necessário)
4. **Deletar** backups antigos (depois de 1 mês)

---

**Documento criado em:** 22 de Outubro de 2025  
**Versão:** 1.0.0  
**Status:** ✅ Pronto para Execução

**Dúvidas?** Revise este documento antes de começar!

---

# 🚀 ESTÁ PRONTO PARA COMEÇAR?

**Recomendação:** Siga a **Opção 1: RÁPIDA** se você:
- ✅ Tem backup
- ✅ Não tem usuários em produção ainda
- ✅ Pode dedicar 4-6 horas

**Recomendação:** Siga a **Opção 2: SEGURA** se você:
- ✅ Tem usuários em produção
- ✅ Quer code review
- ✅ Prefere menos risco

---

**BOA SORTE! 🍀**

Qualquer dúvida, revise a seção correspondente acima!

