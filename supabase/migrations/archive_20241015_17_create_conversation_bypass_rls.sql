-- Criar função para criar conversas que bypassa RLS
CREATE OR REPLACE FUNCTION create_conversation_bypass_rls(
    p_contact_id UUID,
    p_agent_id UUID,
    p_status conversation_status DEFAULT 'ai_handling',
    p_created_by UUID DEFAULT '00000000-0000-0000-0000-000000000004',
    p_updated_by UUID DEFAULT '00000000-0000-0000-0000-000000000004'
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    conversation_id UUID;
BEGIN
    INSERT INTO conversations (
        contact_id,
        agent_id,
        status,
        created_by,
        updated_by
    ) VALUES (
        p_contact_id,
        p_agent_id,
        p_status,
        p_created_by,
        p_updated_by
    ) RETURNING id INTO conversation_id;
    
    RETURN conversation_id;
END;
$$;

-- Permitir execução da função para service role
GRANT EXECUTE ON FUNCTION create_conversation_bypass_rls TO service_role;
GRANT EXECUTE ON FUNCTION create_conversation_bypass_rls TO authenticated;






