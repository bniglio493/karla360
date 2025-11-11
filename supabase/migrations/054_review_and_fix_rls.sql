-- Migration: Revisão e Correção de RLS para Produção
-- Data: 29/01/2025
-- Descrição: Revisar e habilitar RLS em todas as tabelas críticas conforme FASE 1.2

-- ============================================
-- 1. VERIFICAR STATUS ATUAL E HABILITAR RLS
-- ============================================

-- Tabelas Críticas - Garantir que RLS está habilitado
ALTER TABLE organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE memberships ENABLE ROW LEVEL SECURITY;
ALTER TABLE contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE properties ENABLE ROW LEVEL SECURITY;
ALTER TABLE leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- Tabelas de Assinatura e Billing
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'subscriptions' AND table_schema = 'public') THEN
        ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;
    END IF;
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'invoices' AND table_schema = 'public') THEN
        ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;
    END IF;
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'payment_methods' AND table_schema = 'public') THEN
        ALTER TABLE payment_methods ENABLE ROW LEVEL SECURITY;
    END IF;
END $$;

-- Tabelas de Conversação (se existir)
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'conversations' AND table_schema = 'public') THEN
        ALTER TABLE conversations ENABLE ROW LEVEL SECURITY;
    END IF;
END $$;

-- Tabelas de AI Agents
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'ai_agents' AND table_schema = 'public') THEN
        ALTER TABLE ai_agents ENABLE ROW LEVEL SECURITY;
    END IF;
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'ai_agent_channels' AND table_schema = 'public') THEN
        ALTER TABLE ai_agent_channels ENABLE ROW LEVEL SECURITY;
    END IF;
END $$;

-- Tabelas de Leadership Groups
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'leadership_groups' AND table_schema = 'public') THEN
        ALTER TABLE leadership_groups ENABLE ROW LEVEL SECURITY;
    END IF;
END $$;

-- ============================================
-- 2. POLÍTICAS PARA SUBSCRIPTIONS
-- ============================================

DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'subscriptions' AND table_schema = 'public') THEN
        -- Remover políticas antigas se existirem
        DROP POLICY IF EXISTS "Users can view their organization subscriptions" ON subscriptions;
        DROP POLICY IF EXISTS "Service role can manage subscriptions" ON subscriptions;
        DROP POLICY IF EXISTS "Authenticated users can view subscriptions" ON subscriptions;

        -- Política: Usuários podem ver assinaturas da sua organização
        CREATE POLICY "Users can view their organization subscriptions" ON subscriptions
            FOR SELECT
            USING (
                organization_id IN (
                    SELECT organization_id 
                    FROM memberships 
                    WHERE user_id = auth.uid() 
                    AND is_active = true
                )
                OR organization_id IN (
                    SELECT primary_organization_id 
                    FROM users 
                    WHERE id = auth.uid()
                )
            );

        -- Política: Apenas service role pode criar/atualizar assinaturas
        -- (via webhooks do Stripe)
        CREATE POLICY "Service role can manage subscriptions" ON subscriptions
            FOR ALL
            USING (current_setting('request.jwt.claims', true)::json->>'role' = 'service_role')
            WITH CHECK (current_setting('request.jwt.claims', true)::json->>'role' = 'service_role');
    END IF;
END $$;

-- ============================================
-- 3. POLÍTICAS PARA CONVERSATIONS
-- ============================================

DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'conversations' AND table_schema = 'public') THEN
        -- Remover políticas antigas
        DROP POLICY IF EXISTS "Users can view conversations in their organizations" ON conversations;
        DROP POLICY IF EXISTS "Users can manage conversations in their organizations" ON conversations;
        
        -- Política: Usuários podem ver conversas da sua organização
        CREATE POLICY "Users can view conversations in their organizations" ON conversations
            FOR SELECT
            USING (
                organization_id IN (
                    SELECT organization_id 
                    FROM memberships 
                    WHERE user_id = auth.uid() 
                    AND is_active = true
                )
            );
        
        -- Política: Agentes podem gerenciar conversas
        CREATE POLICY "Agents can manage conversations" ON conversations
            FOR ALL
            USING (
                organization_id IN (
                    SELECT organization_id 
                    FROM memberships 
                    WHERE user_id = auth.uid() 
                    AND role IN ('OWNER', 'ADMIN', 'AGENT')
                    AND is_active = true
                )
            )
            WITH CHECK (
                organization_id IN (
                    SELECT organization_id 
                    FROM memberships 
                    WHERE user_id = auth.uid() 
                    AND role IN ('OWNER', 'ADMIN', 'AGENT')
                    AND is_active = true
                )
            );
    END IF;
END $$;

-- ============================================
-- 4. POLÍTICAS PARA AI_AGENTS
-- ============================================

DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'ai_agents' AND table_schema = 'public') THEN
        -- Remover políticas antigas
        DROP POLICY IF EXISTS "Users can view ai_agents in their organizations" ON ai_agents;
        DROP POLICY IF EXISTS "Admins can manage ai_agents" ON ai_agents;
        
        -- Política: Usuários podem ver agentes IA da sua organização
        CREATE POLICY "Users can view ai_agents in their organizations" ON ai_agents
            FOR SELECT
            USING (
                organization_id IN (
                    SELECT organization_id 
                    FROM memberships 
                    WHERE user_id = auth.uid() 
                    AND is_active = true
                )
            );
        
        -- Política: Admins podem gerenciar agentes IA
        CREATE POLICY "Admins can manage ai_agents" ON ai_agents
            FOR ALL
            USING (
                organization_id IN (
                    SELECT organization_id 
                    FROM memberships 
                    WHERE user_id = auth.uid() 
                    AND role IN ('OWNER', 'ADMIN')
                    AND is_active = true
                )
            )
            WITH CHECK (
                organization_id IN (
                    SELECT organization_id 
                    FROM memberships 
                    WHERE user_id = auth.uid() 
                    AND role IN ('OWNER', 'ADMIN')
                    AND is_active = true
                )
            );
    END IF;
END $$;

-- ============================================
-- 5. POLÍTICAS PARA AI_AGENT_CHANNELS
-- ============================================

DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'ai_agent_channels' AND table_schema = 'public') THEN
        DROP POLICY IF EXISTS "Users can view channels of their org agents" ON ai_agent_channels;
        DROP POLICY IF EXISTS "Admins can manage channels" ON ai_agent_channels;
        
        -- Via ai_agents (join necessário na query)
        CREATE POLICY "Users can view channels of their org agents" ON ai_agent_channels
            FOR SELECT
            USING (
                agent_id IN (
                    SELECT id FROM ai_agents
                    WHERE organization_id IN (
                        SELECT organization_id 
                        FROM memberships 
                        WHERE user_id = auth.uid() 
                        AND is_active = true
                    )
                )
            );
        
        CREATE POLICY "Admins can manage channels" ON ai_agent_channels
            FOR ALL
            USING (
                agent_id IN (
                    SELECT id FROM ai_agents
                    WHERE organization_id IN (
                        SELECT organization_id 
                        FROM memberships 
                        WHERE user_id = auth.uid() 
                        AND role IN ('OWNER', 'ADMIN')
                        AND is_active = true
                    )
                )
            );
    END IF;
END $$;

-- ============================================
-- 6. POLÍTICAS PARA LEADERSHIP_GROUPS
-- ============================================

DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'leadership_groups' AND table_schema = 'public') THEN
        DROP POLICY IF EXISTS "Users can view groups in their organizations" ON leadership_groups;
        DROP POLICY IF EXISTS "Leaders can manage their groups" ON leadership_groups;
        
        -- Política: Usuários podem ver grupos da sua organização
        CREATE POLICY "Users can view groups in their organizations" ON leadership_groups
            FOR SELECT
            USING (
                organization_id IN (
                    SELECT organization_id 
                    FROM memberships 
                    WHERE user_id = auth.uid() 
                    AND is_active = true
                )
            );
        
        -- Política: Líderes podem gerenciar seus grupos
        CREATE POLICY "Leaders can manage their groups" ON leadership_groups
            FOR ALL
            USING (
                leader_id = auth.uid()
                OR organization_id IN (
                    SELECT organization_id 
                    FROM memberships 
                    WHERE user_id = auth.uid() 
                    AND role IN ('OWNER', 'ADMIN')
                    AND is_active = true
                )
            )
            WITH CHECK (
                leader_id = auth.uid()
                OR organization_id IN (
                    SELECT organization_id 
                    FROM memberships 
                    WHERE user_id = auth.uid() 
                    AND role IN ('OWNER', 'ADMIN')
                    AND is_active = true
                )
            );
    END IF;
END $$;

-- ============================================
-- 7. VERIFICAR E CORRIGIR POLÍTICAS DE MESSAGES
-- ============================================

-- Remover políticas antigas se existirem
DROP POLICY IF EXISTS "Users can view messages in their organizations" ON messages;
DROP POLICY IF EXISTS "Agents can manage messages" ON messages;
DROP POLICY IF EXISTS "Authenticated users can manage messages" ON messages;

-- Política: Usuários podem ver mensagens da sua organização
CREATE POLICY "Users can view messages in their organizations" ON messages
    FOR SELECT
    USING (
        organization_id IN (
            SELECT organization_id 
            FROM memberships 
            WHERE user_id = auth.uid() 
            AND is_active = true
        )
        OR contact_id IN (
            SELECT id FROM contacts
            WHERE organization_id IN (
                SELECT organization_id 
                FROM memberships 
                WHERE user_id = auth.uid() 
                AND is_active = true
            )
        )
    );

-- Política: Agentes podem gerenciar mensagens
CREATE POLICY "Agents can manage messages" ON messages
    FOR ALL
    USING (
        organization_id IN (
            SELECT organization_id 
            FROM memberships 
            WHERE user_id = auth.uid() 
            AND role IN ('OWNER', 'ADMIN', 'AGENT')
            AND is_active = true
        )
    )
    WITH CHECK (
        organization_id IN (
            SELECT organization_id 
            FROM memberships 
            WHERE user_id = auth.uid() 
            AND role IN ('OWNER', 'ADMIN', 'AGENT')
            AND is_active = true
        )
    );

-- ============================================
-- 8. LOG E CONFIRMAÇÃO
-- ============================================

DO $$
BEGIN
    RAISE NOTICE '✅ RLS revisado e corrigido para produção!';
    RAISE NOTICE '📋 Tabelas críticas com RLS habilitado:';
    RAISE NOTICE '  - organizations, users, memberships';
    RAISE NOTICE '  - contacts, properties, leads';
    RAISE NOTICE '  - messages, tasks, subscriptions';
    RAISE NOTICE '  - conversations (se existir)';
    RAISE NOTICE '  - ai_agents e ai_agent_channels (se existir)';
    RAISE NOTICE '  - leadership_groups (se existir)';
END $$;

