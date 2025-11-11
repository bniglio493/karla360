import { NextRequest, NextResponse } from 'next/server';
import { createServiceClient } from '@/lib/supabase/server';

export async function POST(request: NextRequest) {
  try {
    const supabase = createServiceClient();

    // SQL para criar as tabelas de produção
    const createTablesSQL = `
      -- Tabela refresh_tokens
      CREATE TABLE IF NOT EXISTS refresh_tokens (
        id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
        user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        token TEXT NOT NULL UNIQUE,
        expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
        is_revoked BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );

      -- Tabela audit_logs
      CREATE TABLE IF NOT EXISTS audit_logs (
        id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
        user_id UUID REFERENCES users(id) ON DELETE SET NULL,
        event_type TEXT NOT NULL,
        event_name TEXT NOT NULL,
        metadata JSONB DEFAULT '{}',
        ip_address INET,
        user_agent TEXT,
        organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
        agent_id UUID REFERENCES ai_agents(id) ON DELETE CASCADE,
        message_id UUID,
        severity TEXT DEFAULT 'medium',
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );

      -- Tabela whatsapp_sessions
      CREATE TABLE IF NOT EXISTS whatsapp_sessions (
        id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
        agent_id UUID NOT NULL REFERENCES ai_agents(id) ON DELETE CASCADE,
        organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
        phone_number TEXT,
        session_data JSONB NOT NULL DEFAULT '{}',
        qr_code TEXT,
        status TEXT NOT NULL DEFAULT 'disconnected',
        last_activity TIMESTAMP WITH TIME ZONE,
        expires_at TIMESTAMP WITH TIME ZONE,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );

      -- Tabela performance_metrics
      CREATE TABLE IF NOT EXISTS performance_metrics (
        id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
        metric_type TEXT NOT NULL,
        metric_name TEXT NOT NULL,
        value DECIMAL NOT NULL,
        unit TEXT NOT NULL,
        tags JSONB DEFAULT '{}',
        organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
        agent_id UUID REFERENCES ai_agents(id) ON DELETE CASCADE,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );

      -- Tabela system_alerts
      CREATE TABLE IF NOT EXISTS system_alerts (
        id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
        alert_type TEXT NOT NULL,
        alert_name TEXT NOT NULL,
        description TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'active',
        metadata JSONB DEFAULT '{}',
        organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
        agent_id UUID REFERENCES ai_agents(id) ON DELETE CASCADE,
        resolved_at TIMESTAMP WITH TIME ZONE,
        resolved_by UUID REFERENCES users(id) ON DELETE SET NULL,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );

      -- Adicionar colunas na tabela users
      DO $$ 
      BEGIN
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                       WHERE table_name = 'users' AND column_name = 'password_hash') THEN
          ALTER TABLE users ADD COLUMN password_hash TEXT;
        END IF;
        
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                       WHERE table_name = 'users' AND column_name = 'role') THEN
          ALTER TABLE users ADD COLUMN role TEXT DEFAULT 'user' CHECK (role IN ('admin', 'user', 'agent'));
        END IF;
        
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                       WHERE table_name = 'users' AND column_name = 'last_login') THEN
          ALTER TABLE users ADD COLUMN last_login TIMESTAMP WITH TIME ZONE;
        END IF;
      END $$;

      -- Criar índices para performance
      CREATE INDEX IF NOT EXISTS idx_refresh_tokens_user_id ON refresh_tokens(user_id);
      CREATE INDEX IF NOT EXISTS idx_refresh_tokens_token ON refresh_tokens(token);
      CREATE INDEX IF NOT EXISTS idx_audit_logs_user_id ON audit_logs(user_id);
      CREATE INDEX IF NOT EXISTS idx_audit_logs_event_type ON audit_logs(event_type);
      CREATE INDEX IF NOT EXISTS idx_whatsapp_sessions_agent_id ON whatsapp_sessions(agent_id);
      CREATE INDEX IF NOT EXISTS idx_whatsapp_sessions_organization_id ON whatsapp_sessions(organization_id);
      CREATE INDEX IF NOT EXISTS idx_performance_metrics_type ON performance_metrics(metric_type);
      CREATE INDEX IF NOT EXISTS idx_system_alerts_type ON system_alerts(alert_type);
      CREATE INDEX IF NOT EXISTS idx_system_alerts_status ON system_alerts(status);
    `;

    // Executar SQL usando uma função RPC personalizada
    const { data, error } = await supabase.rpc('exec_sql', {
      sql: createTablesSQL
    });

    if (error) {
      console.error('❌ Erro ao executar SQL:', error);
      return NextResponse.json({
        success: false,
        error: 'Erro ao criar tabelas',
        details: error.message
      }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      message: 'Tabelas de produção criadas com sucesso!',
      tables: [
        'refresh_tokens',
        'audit_logs', 
        'whatsapp_sessions',
        'performance_metrics',
        'system_alerts'
      ]
    });

  } catch (error) {
    console.error('❌ Erro ao configurar produção:', error);
    return NextResponse.json({
      success: false,
      error: 'Erro interno do servidor',
      details: error instanceof Error ? error.message : 'Erro desconhecido'
    }, { status: 500 });
  }
}
