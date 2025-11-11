import { NextRequest, NextResponse } from 'next/server';
import { createServiceClient } from '@/lib/supabase/server';

export async function POST(request: NextRequest) {
  try {
    const supabase = createServiceClient();

    // Criar tabelas uma por uma usando SQL direto
    const tables = [
      {
        name: 'refresh_tokens',
        sql: `
          CREATE TABLE IF NOT EXISTS refresh_tokens (
            id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
            user_id UUID NOT NULL,
            token TEXT NOT NULL UNIQUE,
            expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
            is_revoked BOOLEAN DEFAULT FALSE,
            created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
            updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
          );
        `
      },
      {
        name: 'audit_logs',
        sql: `
          CREATE TABLE IF NOT EXISTS audit_logs (
            id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
            user_id UUID,
            event_type TEXT NOT NULL,
            event_name TEXT NOT NULL,
            metadata JSONB DEFAULT '{}',
            ip_address TEXT,
            user_agent TEXT,
            organization_id UUID,
            agent_id UUID,
            message_id UUID,
            severity TEXT DEFAULT 'medium',
            created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
          );
        `
      },
      {
        name: 'whatsapp_sessions',
        sql: `
          CREATE TABLE IF NOT EXISTS whatsapp_sessions (
            id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
            agent_id UUID NOT NULL,
            organization_id UUID NOT NULL,
            phone_number TEXT,
            session_data JSONB NOT NULL DEFAULT '{}',
            qr_code TEXT,
            status TEXT NOT NULL DEFAULT 'disconnected',
            last_activity TIMESTAMP WITH TIME ZONE,
            expires_at TIMESTAMP WITH TIME ZONE,
            created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
            updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
          );
        `
      },
      {
        name: 'performance_metrics',
        sql: `
          CREATE TABLE IF NOT EXISTS performance_metrics (
            id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
            metric_type TEXT NOT NULL,
            metric_name TEXT NOT NULL,
            value DECIMAL NOT NULL,
            unit TEXT NOT NULL,
            tags JSONB DEFAULT '{}',
            organization_id UUID,
            agent_id UUID,
            created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
          );
        `
      },
      {
        name: 'system_alerts',
        sql: `
          CREATE TABLE IF NOT EXISTS system_alerts (
            id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
            alert_type TEXT NOT NULL,
            alert_name TEXT NOT NULL,
            description TEXT NOT NULL,
            status TEXT NOT NULL DEFAULT 'active',
            metadata JSONB DEFAULT '{}',
            organization_id UUID,
            agent_id UUID,
            resolved_at TIMESTAMP WITH TIME ZONE,
            resolved_by UUID,
            created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
            updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
          );
        `
      }
    ];

    const results = [];
    const errors = [];

    for (const table of tables) {
      try {
        // Usar uma abordagem diferente - inserir dados de teste para forçar criação
        const { error } = await supabase
          .from(table.name)
          .select('*')
          .limit(1);

        if (error && error.code === 'PGRST116') {
          // Tabela não existe, vamos criar usando SQL
          const { error: createError } = await supabase.rpc('exec', {
            sql: table.sql
          });

          if (createError) {
            errors.push(`${table.name}: ${createError.message}`);
          } else {
            results.push(`${table.name}: criada com sucesso`);
          }
        } else {
          results.push(`${table.name}: já existe`);
        }
      } catch (err) {
        errors.push(`${table.name}: ${err instanceof Error ? err.message : 'Erro desconhecido'}`);
      }
    }

    // Adicionar colunas na tabela users
    try {
      const { error: alterError } = await supabase.rpc('exec', {
        sql: `
          DO $$ 
          BEGIN
            IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                           WHERE table_name = 'users' AND column_name = 'password_hash') THEN
              ALTER TABLE users ADD COLUMN password_hash TEXT;
            END IF;
            
            IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                           WHERE table_name = 'users' AND column_name = 'role') THEN
              ALTER TABLE users ADD COLUMN role TEXT DEFAULT 'user';
            END IF;
            
            IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                           WHERE table_name = 'users' AND column_name = 'last_login') THEN
              ALTER TABLE users ADD COLUMN last_login TIMESTAMP WITH TIME ZONE;
            END IF;
          END $$;
        `
      });

      if (alterError) {
        errors.push(`users columns: ${alterError.message}`);
      } else {
        results.push('users: colunas adicionadas com sucesso');
      }
    } catch (err) {
      errors.push(`users columns: ${err instanceof Error ? err.message : 'Erro desconhecido'}`);
    }

    return NextResponse.json({
      success: errors.length === 0,
      message: errors.length === 0 ? 'Configuração de produção concluída!' : 'Alguns erros ocorreram',
      results,
      errors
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
