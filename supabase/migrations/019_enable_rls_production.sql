-- Migration: 019_enable_rls_production.sql
-- Description: Reabilita RLS com políticas corretas para produção
-- Date: 2025-01-13

-- Reabilitar RLS
ALTER TABLE contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE leads ENABLE ROW LEVEL SECURITY;

-- Remover políticas antigas se existirem
DROP POLICY IF EXISTS "Authenticated users can view contacts" ON contacts;
DROP POLICY IF EXISTS "Authenticated users can manage contacts" ON contacts;
DROP POLICY IF EXISTS "Authenticated users can view leads" ON leads;
DROP POLICY IF EXISTS "Authenticated users can manage leads" ON leads;

-- Criar políticas mais específicas e seguras
-- Política para contatos: usuários autenticados podem ver e gerenciar contatos
CREATE POLICY "Authenticated users can manage contacts" ON contacts
    FOR ALL USING (auth.role() = 'authenticated');

-- Política para leads: usuários autenticados podem ver e gerenciar leads
CREATE POLICY "Authenticated users can manage leads" ON leads
    FOR ALL USING (auth.role() = 'authenticated');
