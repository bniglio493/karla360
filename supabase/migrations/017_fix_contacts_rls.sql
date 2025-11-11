-- Migration: 017_fix_contacts_rls.sql
-- Description: Corrige políticas RLS para permitir inserção de contatos em desenvolvimento
-- Date: 2025-01-13

-- Remover políticas existentes
DROP POLICY IF EXISTS "Users can view contacts in their organizations" ON contacts;
DROP POLICY IF EXISTS "Agents can manage contacts" ON contacts;

-- Criar políticas mais permissivas para desenvolvimento
-- Permitir visualização de contatos para usuários autenticados
CREATE POLICY "Authenticated users can view contacts" ON contacts
    FOR SELECT USING (auth.role() = 'authenticated');

-- Permitir inserção/atualização de contatos para usuários autenticados
CREATE POLICY "Authenticated users can manage contacts" ON contacts
    FOR ALL USING (auth.role() = 'authenticated');

-- Política similar para leads
DROP POLICY IF EXISTS "Users can view leads in their organizations" ON leads;
DROP POLICY IF EXISTS "Agents can manage leads" ON leads;

CREATE POLICY "Authenticated users can view leads" ON leads
    FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can manage leads" ON leads
    FOR ALL USING (auth.role() = 'authenticated');
