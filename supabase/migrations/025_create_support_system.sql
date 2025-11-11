-- Migration: Create Support System Tables
-- Description: Creates tables for chatbot support system, tickets, and knowledge base

-- Create support_tickets table
CREATE TABLE IF NOT EXISTS support_tickets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    user_email TEXT NOT NULL,
    user_name TEXT NOT NULL,
    subject TEXT NOT NULL,
    description TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'in_progress', 'resolved', 'closed')),
    priority TEXT NOT NULL DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
    category TEXT NOT NULL DEFAULT 'general' CHECK (category IN ('technical', 'billing', 'feature_request', 'bug_report', 'general')),
    version TEXT NOT NULL CHECK (version IN ('corretor', 'imobiliaria', 'broker')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    resolved_at TIMESTAMP WITH TIME ZONE,
    assigned_to UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    chatbot_attempts INTEGER DEFAULT 0,
    chatbot_responses JSONB DEFAULT '[]'::jsonb,
    human_responses JSONB DEFAULT '[]'::jsonb,
    tags TEXT[] DEFAULT '{}'
);

-- Create chatbot_configs table
CREATE TABLE IF NOT EXISTS chatbot_configs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    llm_provider TEXT NOT NULL CHECK (llm_provider IN ('openai', 'anthropic', 'google', 'custom')),
    llm_model TEXT NOT NULL,
    api_key TEXT NOT NULL,
    max_attempts INTEGER NOT NULL DEFAULT 3,
    temperature DECIMAL(3,2) NOT NULL DEFAULT 0.7,
    max_tokens INTEGER NOT NULL DEFAULT 1000,
    system_prompt TEXT NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create chatbot_messages table
CREATE TABLE IF NOT EXISTS chatbot_messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    session_id TEXT NOT NULL,
    message TEXT NOT NULL,
    response TEXT NOT NULL,
    is_from_chatbot BOOLEAN NOT NULL DEFAULT false,
    version TEXT NOT NULL CHECK (version IN ('corretor', 'imobiliaria', 'broker')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    metadata JSONB DEFAULT '{}'::jsonb
);

-- Create knowledge_base table
CREATE TABLE IF NOT EXISTS knowledge_base (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    category TEXT NOT NULL,
    version TEXT NOT NULL CHECK (version IN ('corretor', 'imobiliaria', 'broker', 'all')),
    tags TEXT[] DEFAULT '{}',
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create support_stats table for analytics
CREATE TABLE IF NOT EXISTS support_stats (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    date DATE NOT NULL,
    total_tickets INTEGER DEFAULT 0,
    open_tickets INTEGER DEFAULT 0,
    resolved_tickets INTEGER DEFAULT 0,
    avg_resolution_time_hours DECIMAL(5,2) DEFAULT 0,
    chatbot_resolution_rate DECIMAL(5,4) DEFAULT 0,
    user_satisfaction DECIMAL(3,2) DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(date)
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_support_tickets_user_id ON support_tickets(user_id);
CREATE INDEX IF NOT EXISTS idx_support_tickets_status ON support_tickets(status);
CREATE INDEX IF NOT EXISTS idx_support_tickets_priority ON support_tickets(priority);
CREATE INDEX IF NOT EXISTS idx_support_tickets_version ON support_tickets(version);
CREATE INDEX IF NOT EXISTS idx_support_tickets_created_at ON support_tickets(created_at);

CREATE INDEX IF NOT EXISTS idx_chatbot_messages_user_id ON chatbot_messages(user_id);
CREATE INDEX IF NOT EXISTS idx_chatbot_messages_session_id ON chatbot_messages(session_id);
CREATE INDEX IF NOT EXISTS idx_chatbot_messages_version ON chatbot_messages(version);
CREATE INDEX IF NOT EXISTS idx_chatbot_messages_created_at ON chatbot_messages(created_at);

CREATE INDEX IF NOT EXISTS idx_knowledge_base_version ON knowledge_base(version);
CREATE INDEX IF NOT EXISTS idx_knowledge_base_category ON knowledge_base(category);
CREATE INDEX IF NOT EXISTS idx_knowledge_base_is_active ON knowledge_base(is_active);
CREATE INDEX IF NOT EXISTS idx_knowledge_base_tags ON knowledge_base USING GIN(tags);

CREATE INDEX IF NOT EXISTS idx_support_stats_date ON support_stats(date);

-- Create updated_at trigger function if it doesn't exist
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at
CREATE TRIGGER update_support_tickets_updated_at 
    BEFORE UPDATE ON support_tickets 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_chatbot_configs_updated_at 
    BEFORE UPDATE ON chatbot_configs 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_knowledge_base_updated_at 
    BEFORE UPDATE ON knowledge_base 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Insert default chatbot configuration
INSERT INTO chatbot_configs (
    name,
    llm_provider,
    llm_model,
    api_key,
    max_attempts,
    temperature,
    max_tokens,
    system_prompt,
    is_active
) VALUES (
    'Suporte IA Fokus360',
    'openai',
    'gpt-4',
    'your-api-key-here',
    3,
    0.7,
    1000,
    'Você é um assistente de suporte especializado do sistema Fokus360. Seu objetivo é ajudar usuários com dúvidas sobre o sistema, resolver problemas técnicos e fornecer orientações. Seja sempre prestativo, claro e objetivo. Se não conseguir resolver uma questão após algumas tentativas, seja honesto e informe que criará um ticket para a equipe de suporte humano.',
    true
) ON CONFLICT DO NOTHING;

-- Insert sample knowledge base articles
INSERT INTO knowledge_base (title, content, category, version, tags, is_active) VALUES
('Como fazer login no sistema', 'Para fazer login, acesse a página inicial e clique em "Entrar". Use seu email e senha cadastrados. Se esqueceu a senha, clique em "Esqueci minha senha" e siga as instruções enviadas por email.', 'authentication', 'all', ARRAY['login', 'acesso', 'senha'], true),
('Gestão de leads - Corretor', 'Na versão Corretor, você pode gerenciar seus leads através do menu "Leads". Lá você pode adicionar novos leads, editar informações, definir status e acompanhar o progresso das negociações.', 'leads', 'corretor', ARRAY['leads', 'clientes', 'vendas'], true),
('Gestão de imóveis - Imobiliária', 'Na versão Imobiliária, acesse o menu "Imóveis" para cadastrar, editar e gerenciar seu portfólio. Você pode adicionar fotos, descrições, preços e status de disponibilidade.', 'properties', 'imobiliaria', ARRAY['imóveis', 'portfólio', 'cadastro'], true),
('Networking e relacionamentos - Broker', 'Na versão Broker, use o menu "Rede" para gerenciar seus contatos e relacionamentos. Você pode adicionar novos contatos, categorizar por tipo de negócio e acompanhar interações.', 'networking', 'broker', ARRAY['networking', 'contatos', 'relacionamentos'], true),
('Problemas de pagamento', 'Se você está com problemas de pagamento, verifique: 1) Se o cartão não expirou, 2) Se há limite disponível, 3) Se os dados estão corretos. Acesse Configurações > Assinatura para gerenciar pagamentos.', 'billing', 'all', ARRAY['pagamento', 'cobrança', 'cartão'], true)
ON CONFLICT DO NOTHING;

-- Enable RLS (Row Level Security) for all tables
ALTER TABLE support_tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE chatbot_configs ENABLE ROW LEVEL SECURITY;
ALTER TABLE chatbot_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE knowledge_base ENABLE ROW LEVEL SECURITY;
ALTER TABLE support_stats ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for support_tickets
CREATE POLICY "Users can view their own tickets" ON support_tickets
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own tickets" ON support_tickets
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own tickets" ON support_tickets
    FOR UPDATE USING (auth.uid() = user_id);

-- Create RLS policies for chatbot_messages
CREATE POLICY "Users can view their own messages" ON chatbot_messages
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own messages" ON chatbot_messages
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Create RLS policies for knowledge_base (public read access)
CREATE POLICY "Anyone can view active knowledge base articles" ON knowledge_base
    FOR SELECT USING (is_active = true);

-- Create RLS policies for chatbot_configs (admin only)
CREATE POLICY "Only admins can manage chatbot configs" ON chatbot_configs
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM auth.users 
            WHERE auth.users.id = auth.uid() 
            AND auth.users.raw_user_meta_data->>'role' = 'admin'
        )
    );

-- Create RLS policies for support_stats (admin only)
CREATE POLICY "Only admins can view support stats" ON support_stats
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM auth.users 
            WHERE auth.users.id = auth.uid() 
            AND auth.users.raw_user_meta_data->>'role' = 'admin'
        )
    );

-- Create function to get support statistics
CREATE OR REPLACE FUNCTION get_support_stats()
RETURNS TABLE (
    total_tickets BIGINT,
    open_tickets BIGINT,
    resolved_tickets BIGINT,
    avg_resolution_time DECIMAL,
    chatbot_resolution_rate DECIMAL,
    user_satisfaction DECIMAL
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        COUNT(*) as total_tickets,
        COUNT(*) FILTER (WHERE status = 'open') as open_tickets,
        COUNT(*) FILTER (WHERE status = 'resolved') as resolved_tickets,
        COALESCE(AVG(EXTRACT(EPOCH FROM (resolved_at - created_at)) / 3600), 0) as avg_resolution_time,
        COALESCE(
            COUNT(*) FILTER (WHERE chatbot_attempts > 0 AND status = 'resolved')::DECIMAL / 
            NULLIF(COUNT(*) FILTER (WHERE chatbot_attempts > 0), 0), 
            0
        ) as chatbot_resolution_rate,
        4.2 as user_satisfaction -- Mock value, implement real satisfaction tracking
    FROM support_tickets
    WHERE created_at >= NOW() - INTERVAL '30 days';
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create function to search knowledge base
CREATE OR REPLACE FUNCTION search_knowledge_base(
    search_query TEXT,
    target_version TEXT DEFAULT 'all'
)
RETURNS TABLE (
    id UUID,
    title TEXT,
    content TEXT,
    category TEXT,
    version TEXT,
    tags TEXT[],
    relevance_score INTEGER
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        kb.id,
        kb.title,
        kb.content,
        kb.category,
        kb.version,
        kb.tags,
        (
            CASE 
                WHEN kb.title ILIKE '%' || search_query || '%' THEN 3
                WHEN kb.content ILIKE '%' || search_query || '%' THEN 2
                WHEN EXISTS (
                    SELECT 1 FROM unnest(kb.tags) as tag 
                    WHERE tag ILIKE '%' || search_query || '%'
                ) THEN 1
                ELSE 0
            END
        ) as relevance_score
    FROM knowledge_base kb
    WHERE 
        kb.is_active = true
        AND (target_version = 'all' OR kb.version = target_version OR kb.version = 'all')
        AND (
            kb.title ILIKE '%' || search_query || '%'
            OR kb.content ILIKE '%' || search_query || '%'
            OR EXISTS (
                SELECT 1 FROM unnest(kb.tags) as tag 
                WHERE tag ILIKE '%' || search_query || '%'
            )
        )
    ORDER BY relevance_score DESC, kb.updated_at DESC;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
