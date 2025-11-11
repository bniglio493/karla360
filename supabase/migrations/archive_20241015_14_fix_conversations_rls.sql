-- Permitir inserção de conversas com service role
DROP POLICY IF EXISTS "Users can insert conversations for their organization" ON conversations;
CREATE POLICY "Users can insert conversations for their organization" ON conversations
    FOR INSERT WITH CHECK (
        -- Permitir se for service role (sem auth.uid())
        auth.uid() IS NULL OR
        contact_id IN (
            SELECT id FROM contacts 
            WHERE organization_id = (
                SELECT organization_id FROM users 
                WHERE id = auth.uid()
            )
        )
    );

-- Permitir atualização de conversas com service role
DROP POLICY IF EXISTS "Users can update conversations from their organization" ON conversations;
CREATE POLICY "Users can update conversations from their organization" ON conversations
    FOR UPDATE USING (
        -- Permitir se for service role (sem auth.uid())
        auth.uid() IS NULL OR
        contact_id IN (
            SELECT id FROM contacts 
            WHERE organization_id = (
                SELECT organization_id FROM users 
                WHERE id = auth.uid()
            )
        )
    );






