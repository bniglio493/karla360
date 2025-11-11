-- Migration: 018_disable_rls_for_testing.sql
-- Description: Desabilita RLS temporariamente para testes
-- Date: 2025-01-13

-- Desabilitar RLS temporariamente para testes
ALTER TABLE contacts DISABLE ROW LEVEL SECURITY;
ALTER TABLE leads DISABLE ROW LEVEL SECURITY;
