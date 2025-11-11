-- Migration: 020_disable_rls_completely.sql
-- Description: Desabilita RLS completamente para desenvolvimento
-- Date: 2025-01-14

-- Desabilitar RLS completamente para desenvolvimento
ALTER TABLE contacts DISABLE ROW LEVEL SECURITY;
ALTER TABLE leads DISABLE ROW LEVEL SECURITY;
ALTER TABLE lead_interactions DISABLE ROW LEVEL SECURITY;
