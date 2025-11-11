-- Corrigir RLS da tabela conversations para permitir service role
-- Primeiro, vamos desabilitar temporariamente o RLS
ALTER TABLE conversations DISABLE ROW LEVEL SECURITY;

-- Recriar as políticas RLS com suporte ao service role
ALTER TABLE conversations ENABLE ROW LEVEL SECURITY;

-- Política para SELECT - permitir service role e usuários autenticados
DROP POLICY IF EXISTS "Users can view conversations from their organization" ON conversations;
CREATE POLICY "Users can view conversations from their organization" ON conversations
    FOR SELECT USING (
        -- Permitir service role (quando auth.uid() é NULL)
        auth.uid() IS NULL OR
        contact_id IN (
            SELECT id FROM contacts 
            WHERE organization_id = (
                SELECT organization_id FROM users 
                WHERE id = auth.uid()
            )
        )
    );

-- Política para INSERT - permitir service role e usuários autenticados
DROP POLICY IF EXISTS "Users can insert conversations for their organization" ON conversations;
CREATE POLICY "Users can insert conversations for their organization" ON conversations
    FOR INSERT WITH CHECK (
        -- Permitir service role (quando auth.uid() é NULL)
        auth.uid() IS NULL OR
        contact_id IN (
            SELECT id FROM contacts 
            WHERE organization_id = (
                SELECT organization_id FROM users 
                WHERE id = auth.uid()
            )
        )
    );

-- Política para UPDATE - permitir service role e usuários autenticados
DROP POLICY IF EXISTS "Users can update conversations from their organization" ON conversations;
CREATE POLICY "Users can update conversations from their organization" ON conversations
    FOR UPDATE USING (
        -- Permitir service role (quando auth.uid() é NULL)
        auth.uid() IS NULL OR
        contact_id IN (
            SELECT id FROM contacts 
            WHERE organization_id = (
                SELECT organization_id FROM users 
                WHERE id = auth.uid()
            )
        )
    );

-- Política para DELETE - permitir service role e usuários autenticados
DROP POLICY IF EXISTS "Users can delete conversations from their organization" ON conversations;
CREATE POLICY "Users can delete conversations from their organization" ON conversations
    FOR DELETE USING (
        -- Permitir service role (quando auth.uid() é NULL)
        auth.uid() IS NULL OR
        contact_id IN (
            SELECT id FROM contacts 
            WHERE organization_id = (
                SELECT organization_id FROM users 
                WHERE id = auth.uid()
            )
        )
    );

-- Garantir que o service role tenha permissões
GRANT ALL ON conversations TO service_role;






