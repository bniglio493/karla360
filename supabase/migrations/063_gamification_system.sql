-- Gamification System Migration
-- Create all gamification tables

-- User stats table
CREATE TABLE IF NOT EXISTS user_gamification_stats (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    level INTEGER DEFAULT 1,
    xp INTEGER DEFAULT 0,
    total_xp INTEGER DEFAULT 0,
    current_streak INTEGER DEFAULT 0,
    longest_streak INTEGER DEFAULT 0,
    badges_count INTEGER DEFAULT 0,
    achievements_count INTEGER DEFAULT 0,
    last_activity_date DATE DEFAULT CURRENT_DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, organization_id)
);

-- Badges table
CREATE TABLE IF NOT EXISTS gamification_badges (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    icon VARCHAR(50) DEFAULT 'trophy',
    color VARCHAR(20) DEFAULT 'bg-blue-500',
    category VARCHAR(20) DEFAULT 'achievement' CHECK (category IN ('sales', 'marketing', 'admin', 'social', 'achievement', 'streak')),
    xp_reward INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- User badges (earned badges)
CREATE TABLE IF NOT EXISTS user_badges (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    badge_id UUID NOT NULL REFERENCES public.gamification_badges(id) ON DELETE CASCADE,
    earned_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, badge_id)
);

-- Missions table
CREATE TABLE IF NOT EXISTS gamification_missions (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    category VARCHAR(20) DEFAULT 'daily' CHECK (category IN ('daily', 'weekly', 'monthly', 'special')),
    target_value INTEGER NOT NULL,
    reward_type VARCHAR(20) DEFAULT 'xp' CHECK (reward_type IN ('xp', 'badge', 'points')),
    reward_value INTEGER DEFAULT 0,
    reward_name VARCHAR(100),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- User missions (progress tracking)
CREATE TABLE IF NOT EXISTS user_missions (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    mission_id UUID NOT NULL REFERENCES public.gamification_missions(id) ON DELETE CASCADE,
    progress INTEGER DEFAULT 0,
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'completed', 'expired')),
    started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    completed_at TIMESTAMP WITH TIME ZONE,
    UNIQUE(user_id, mission_id)
);

-- Achievements table
CREATE TABLE IF NOT EXISTS gamification_achievements (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    icon VARCHAR(50) DEFAULT 'star',
    category VARCHAR(20) DEFAULT 'achievement' CHECK (category IN ('sales', 'marketing', 'admin', 'social', 'streak', 'special')),
    target_value INTEGER NOT NULL,
    xp_reward INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- User achievements (earned achievements)
CREATE TABLE IF NOT EXISTS user_achievements (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    achievement_id UUID NOT NULL REFERENCES public.gamification_achievements(id) ON DELETE CASCADE,
    earned_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, achievement_id)
);

-- XP transactions table (for tracking XP history)
CREATE TABLE IF NOT EXISTS xp_transactions (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    amount INTEGER NOT NULL,
    source VARCHAR(50) NOT NULL, -- 'mission', 'badge', 'achievement', 'manual'
    source_id UUID, -- ID of the source (mission_id, badge_id, etc.)
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_user_gamification_stats_user_id ON user_gamification_stats(user_id);
CREATE INDEX IF NOT EXISTS idx_user_gamification_stats_organization_id ON user_gamification_stats(organization_id);
CREATE INDEX IF NOT EXISTS idx_user_badges_user_id ON user_badges(user_id);
CREATE INDEX IF NOT EXISTS idx_user_missions_user_id ON user_missions(user_id);
CREATE INDEX IF NOT EXISTS idx_user_achievements_user_id ON user_achievements(user_id);
CREATE INDEX IF NOT EXISTS idx_xp_transactions_user_id ON xp_transactions(user_id);

-- Triggers for updated_at
CREATE TRIGGER update_user_gamification_stats_updated_at 
    BEFORE UPDATE ON user_gamification_stats
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- RLS Policies
ALTER TABLE user_gamification_stats ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_badges ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_missions ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE xp_transactions ENABLE ROW LEVEL SECURITY;

-- User can view their own stats
CREATE POLICY "Users can view their own gamification stats" ON user_gamification_stats
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can view their own badges" ON user_badges
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can view their own missions" ON user_missions
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can view their own achievements" ON user_achievements
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can view their own XP transactions" ON xp_transactions
    FOR SELECT USING (auth.uid() = user_id);

-- Public read access for badges, missions, achievements (for display)
ALTER TABLE gamification_badges ENABLE ROW LEVEL SECURITY;
ALTER TABLE gamification_missions ENABLE ROW LEVEL SECURITY;
ALTER TABLE gamification_achievements ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view active badges" ON gamification_badges
    FOR SELECT USING (is_active = true);

CREATE POLICY "Anyone can view active missions" ON gamification_missions
    FOR SELECT USING (is_active = true);

CREATE POLICY "Anyone can view active achievements" ON gamification_achievements
    FOR SELECT USING (is_active = true);

-- Insert default badges
INSERT INTO gamification_badges (name, description, icon, color, category, xp_reward) VALUES
('Primeiro Lead', 'Qualificou seu primeiro lead', 'target', 'bg-blue-500', 'sales', 100),
('Vendedor de Ouro', 'Fechou 10 deals em um mês', 'trophy', 'bg-yellow-500', 'sales', 500),
('Mestre da IA', 'Usou IA para qualificar 100 leads', 'zap', 'bg-purple-500', 'marketing', 300),
('Lenda Imobiliária', 'Fechou R$ 1M em vendas', 'crown', 'bg-red-500', 'sales', 1000),
('Social Butterfly', 'Conectou-se com 50 clientes', 'users', 'bg-green-500', 'social', 200),
('Punctual Pro', 'Manteve 30 dias de pontualidade', 'clock', 'bg-orange-500', 'streak', 250),
('Primeiro Contato', 'Fez seu primeiro contato com um lead', 'target', 'bg-blue-500', 'sales', 50),
('Deal Fechado', 'Fechou seu primeiro deal', 'trophy', 'bg-yellow-500', 'sales', 200),
('Meta Mensal', 'Atingiu sua meta mensal de vendas', 'star', 'bg-green-500', 'sales', 300),
('Streak Master', 'Manteve 30 dias consecutivos de atividade', 'flame', 'bg-orange-500', 'streak', 400),
('Social Pro', 'Conectou-se com 100 clientes', 'users', 'bg-purple-500', 'social', 300)
ON CONFLICT DO NOTHING;

-- Insert default missions
INSERT INTO gamification_missions (title, description, category, target_value, reward_type, reward_value) VALUES
('Meta Semanal', 'Qualificar 20 leads esta semana', 'weekly', 20, 'xp', 500),
('Desafio de Vendas', 'Fechar 3 deals este mês', 'monthly', 3, 'xp', 1000),
('Explorador de Canais', 'Usar todos os canais de comunicação', 'weekly', 4, 'xp', 300),
('Mestre da IA', 'Usar IA para 50 qualificações', 'monthly', 50, 'xp', 800)
ON CONFLICT DO NOTHING;

-- Insert default achievements
INSERT INTO gamification_achievements (title, description, icon, category, target_value, xp_reward) VALUES
('Primeiro Contato', 'Fez seu primeiro contato com um lead', 'target', 'sales', 1, 50),
('Deal Fechado', 'Fechou seu primeiro deal', 'trophy', 'sales', 1, 200),
('Meta Mensal', 'Atingiu sua meta mensal de vendas', 'star', 'sales', 1, 300),
('Streak Master', 'Manteve 30 dias consecutivos de atividade', 'flame', 'streak', 30, 400),
('Social Pro', 'Conectou-se com 100 clientes', 'users', 'social', 100, 300)
ON CONFLICT DO NOTHING;
