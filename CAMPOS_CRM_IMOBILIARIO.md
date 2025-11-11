# Campos Essenciais para CRM Imobiliário Profissional

## 📋 Análise Completa - Campos Necessários

### ✅ Campos Atuais (Já Implementados)
- **Título** - Nome da propriedade
- **Tipo** - Apartamento, Casa, Comercial, etc.
- **Descrição** - Descrição geral
- **Status** - Disponível, Vendido, Alugado, etc.
- **Cidade / Estado** - Localização básica
- **Quartos / Banheiros / Vagas** - Características básicas
- **Área** - Metragem
- **Preço** - Venda e/ou Aluguel
- **Finalidade** - Venda, Aluguel ou Ambos

### ⚠️ Campos FALTANTES Cruciais

#### 1. **MÍDIA E VISUALIZAÇÃO** 🔴 Crítico
- ❌ Upload de Imagens (múltiplas, com galeria)
- ❌ Upload de Vídeos
- ❌ Tour Virtual 360°
- ❌ Foto de Capa (imagem principal)
- ❌ Planta do imóvel
- ❌ Fotos por ambiente (salas, quartos, banheiros)

#### 2. **LOCALIZAÇÃO DETALHADA** 🔴 Crítico
- ❌ Endereço completo (rua, número, complemento)
- ❌ CEP
- ❌ Bairro
- ❌ Latitude/Longitude (para mapas)
- ❌ Ponto de referência
- ❌ Região/Zona

#### 3. **CARACTERÍSTICAS FÍSICAS** 🟡 Importante
- ❌ Área construída vs Área total
- ❌ Número de suítes
- ❌ Área do terreno (casas)
- ❌ Andar
- ❌ Total de andares do prédio
- ❌ Ano de construção
- ❌ Estado de conservação
- ❌ Proximidade (escolas, transporte, etc.)

#### 4. **AMENIDADES E COMODIDADES** 🟡 Importante
- ❌ Piscina
- ❌ Academia
- ❌ Playground
- ❌ Salão de festas
- ❌ Churrasqueira
- ❌ Elevador
- ❌ Portaria 24h
- ❌ Segurança
- ❌ Jardim
- ❌ Terraço
- ❌ Varanda
- ❌ Área de serviço
- ❌ Despensa
- ❌ Lavabos

#### 5. **COMODIDADES DO APARTAMENTO** 🟡 Importante
- ❌ Mobiliado/Sem mobília
- ❌ Aceita animais
- ❌ Vaga coberta/descoberta
- ❌ Armários embutidos
- ❌ Ar condicionado
- ❌ Aquecimento
- ❌ Interfone
- ❌ Cofre

#### 6. **VALORES E CUSTOS** 🔴 Crítico
- ❌ Preço de venda
- ❌ Preço de aluguel
- ❌ Condomínio (mensal)
- ❌ IPTU (anual/mensal)
- ❌ Taxa de corretagem (% e valor)
- ❌ Desconto disponível
- ❌ Formas de pagamento aceitas
- ❌ Financiamento aceito

#### 7. **DOCUMENTAÇÃO E LEGAL** 🔴 Crítico
- ❌ Matrícula
- ❌ Escritura
- ❌ Certidões (negativas de débitos)
- ❌ Histórico de ocupação
- ❌ ITBI
- ❌ Upload de documentos
- ❌ Número da unidade
- ❌ Nome do prédio

#### 8. **INFORMAÇÕES DE CONTATO** 🟡 Importante
- ❌ Telefone do síndico
- ❌ Email do síndico
- ❌ Nome do síndico
- ❌ Contato da administradora
- ❌ Telefone do zelador

#### 9. **AGENDAMENTO E DISPONIBILIDADE** 🔴 Crítico
- ❌ Disponível a partir de (data)
- ❌ Horários para visita
- ❌ Agendamento online
- ❌ Visita virtual
- ❌ Chave disponível

#### 10. **GESTÃO E OPERAÇÃO** 🔴 Crítico
- ❌ Código da propriedade (único)
- ❌ Corretor responsável
- ❌ Dono da propriedade (contact_id)
- ❌ Data de cadastro
- ❌ Última atualização
- ❌ Última vistoria
- ❌ Data de expiração do contrato
- ❌ Tags/Palavras-chave
- ❌ Prioridade (destaque)
- ❌ Exibir na página principal
- ❌ Status no portal (ativado/desativado)

#### 11. **DESTAQUES E MARKETING** 🟢 Desejável
- ❌ Destaques (checkboxes: "Exclusivo", "Novo", "Oportunidade")
- ❌ Observações públicas
- ❌ Observações internas (não visível para cliente)
- ❌ SEO description
- ❌ Palavras-chave para busca
- ❌ Compartilhar no WhatsApp
- ❌ URL para compartilhamento

#### 12. **ANÁLISE E RELATÓRIOS** 🟢 Desejável
- ❌ Quantidade de visualizações
- ❌ Quantidade de interessados
- ❌ Tempo no mercado
- ❌ Histórico de valorização
- ❌ Comparação com mercado
- ❌ Score de venda (probabilidade)

---

## 📊 Resumo por Prioridade

### 🔴 **ALTA PRIORIDADE** (Crítico para operação)
1. ✅ Múltiplas imagens + vídeos
2. ✅ Tour virtual
3. ✅ Endereço completo + coordenadas GPS
4. ✅ Condomínio + IPTU
5. ✅ Matrícula + documentos
6. ✅ Código único da propriedade
7. ✅ Corretor responsável
8. ✅ Data de disponibilidade

### 🟡 **MÉDIA PRIORIDADE** (Importante para vendas)
1. ✅ Amenidades (piscina, academia, etc.)
2. ✅ Características físicas detalhadas
3. ✅ Informações de contato do síndico
4. ✅ Suites, andar, ano construção

### 🟢 **BAIXA PRIORIDADE** (Desejável)
1. ✅ Métricas de performance
2. ✅ Tags de SEO
3. ✅ Histórico de valorização

---

## 🎯 Implementação Sugerida

### Fase 1: **CRÍTICO** (Implementar AGORA)
- [x] Criar migração de banco de dados
- [ ] Atualizar modal de criação/edição
- [ ] Adicionar upload de imagens (múltiplas)
- [ ] Adicionar upload de vídeos
- [ ] Adicionar campos de localização completa
- [ ] Adicionar campos de custos (condomínio, IPTU)

### Fase 2: **IMPORTANTE** (Próxima sprint)
- [ ] Adicionar amenidades (checkboxes)
- [ ] Adicionar características físicas
- [ ] Adicionar informações de contato
- [ ] Adicionar área construída vs total

### Fase 3: **DESEJÁVEL** (Futuro)
- [ ] Métricas de análise
- [ ] SEO e marketing
- [ ] Histórico e relatórios

---

## 💡 Observações Importantes

1. **Upload de Mídia**: Usar Supabase Storage com organização por propriedade
2. **Coordenadas GPS**: Usar geocoding API (Google Maps) para obter automaticamente
3. **Documentos**: Armazenar em Supabase Storage com metadata
4. **Vídeos**: Considerar YouTube/Vimeo ou Supabase Storage
5. **Performance**: Otimizar imagens automaticamente (Sharp/ImageMagick)

