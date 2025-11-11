-- Migration: 027_disable_rls_messages.sql
-- Description: Desabilita RLS para tabela messages para desenvolvimento
-- Date: 2025-01-14

-- Desabilitar RLS para tabela messages
ALTER TABLE messages DISABLE ROW LEVEL SECURITY;

