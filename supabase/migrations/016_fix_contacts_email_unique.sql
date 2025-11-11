-- Migration: 016_fix_contacts_email_unique.sql
-- Description: Adiciona constraint única no email da tabela contacts
-- Date: 2025-01-13

-- Adicionar constraint única no email da tabela contacts
ALTER TABLE contacts 
ADD CONSTRAINT contacts_email_unique UNIQUE (email);

-- Adicionar constraint única no email da tabela contacts por organização
-- (caso queira permitir o mesmo email em organizações diferentes)
-- ALTER TABLE contacts 
-- ADD CONSTRAINT contacts_email_org_unique UNIQUE (email, organization_id);
