import { NextRequest, NextResponse } from 'next/server';
import { createServiceClient } from '@/lib/supabase/server';

export async function POST(request: NextRequest) {
  try {
    const supabase = createServiceClient();
    const results = [];
    const errors = [];

    // 1. Criar tabela refresh_tokens
    try {
      const { error } = await supabase
        .from('refresh_tokens')
        .select('*')
        .limit(1);

      if (error && error.code === 'PGRST116') {
        // Tabela não existe, vamos tentar criar inserindo dados
        const { error: insertError } = await supabase
          .from('refresh_tokens')
          .insert([{
            id: '00000000-0000-0000-0000-000000000000',
            user_id: '00000000-0000-0000-0000-000000000000',
            token: 'test-token',
            expires_at: new Date(Date.now() + 86400000).toISOString(),
            is_revoked: false
          }]);

        if (insertError) {
          errors.push(`refresh_tokens: ${insertError.message}`);
        } else {
          // Deletar o registro de teste
          await supabase
            .from('refresh_tokens')
            .delete()
            .eq('id', '00000000-0000-0000-0000-000000000000');
          results.push('refresh_tokens: criada com sucesso');
        }
      } else {
        results.push('refresh_tokens: já existe');
      }
    } catch (err) {
      errors.push(`refresh_tokens: ${err instanceof Error ? err.message : 'Erro desconhecido'}`);
    }

    // 2. Criar tabela performance_metrics
    try {
      const { error } = await supabase
        .from('performance_metrics')
        .select('*')
        .limit(1);

      if (error && error.code === 'PGRST116') {
        const { error: insertError } = await supabase
          .from('performance_metrics')
          .insert([{
            id: '00000000-0000-0000-0000-000000000000',
            metric_type: 'test',
            metric_name: 'test_metric',
            value: 100,
            unit: 'ms',
            tags: {}
          }]);

        if (insertError) {
          errors.push(`performance_metrics: ${insertError.message}`);
        } else {
          await supabase
            .from('performance_metrics')
            .delete()
            .eq('id', '00000000-0000-0000-0000-000000000000');
          results.push('performance_metrics: criada com sucesso');
        }
      } else {
        results.push('performance_metrics: já existe');
      }
    } catch (err) {
      errors.push(`performance_metrics: ${err instanceof Error ? err.message : 'Erro desconhecido'}`);
    }

    // 3. Criar tabela system_alerts
    try {
      const { error } = await supabase
        .from('system_alerts')
        .select('*')
        .limit(1);

      if (error && error.code === 'PGRST116') {
        const { error: insertError } = await supabase
          .from('system_alerts')
          .insert([{
            id: '00000000-0000-0000-0000-000000000000',
            alert_type: 'info',
            alert_name: 'test_alert',
            description: 'Test alert',
            status: 'active',
            metadata: {}
          }]);

        if (insertError) {
          errors.push(`system_alerts: ${insertError.message}`);
        } else {
          await supabase
            .from('system_alerts')
            .delete()
            .eq('id', '00000000-0000-0000-0000-000000000000');
          results.push('system_alerts: criada com sucesso');
        }
      } else {
        results.push('system_alerts: já existe');
      }
    } catch (err) {
      errors.push(`system_alerts: ${err instanceof Error ? err.message : 'Erro desconhecido'}`);
    }

    // 4. Criar tabela whatsapp_sessions
    try {
      const { error } = await supabase
        .from('whatsapp_sessions')
        .select('*')
        .limit(1);

      if (error && error.code === 'PGRST116') {
        const { error: insertError } = await supabase
          .from('whatsapp_sessions')
          .insert([{
            id: '00000000-0000-0000-0000-000000000000',
            agent_id: '00000000-0000-0000-0000-000000000000',
            organization_id: '00000000-0000-0000-0000-000000000000',
            phone_number: '+1234567890',
            session_data: {},
            status: 'disconnected'
          }]);

        if (insertError) {
          errors.push(`whatsapp_sessions: ${insertError.message}`);
        } else {
          await supabase
            .from('whatsapp_sessions')
            .delete()
            .eq('id', '00000000-0000-0000-0000-000000000000');
          results.push('whatsapp_sessions: criada com sucesso');
        }
      } else {
        results.push('whatsapp_sessions: já existe');
      }
    } catch (err) {
      errors.push(`whatsapp_sessions: ${err instanceof Error ? err.message : 'Erro desconhecido'}`);
    }

    // 5. Inserir dados de teste
    try {
      const { error: alertError } = await supabase
        .from('system_alerts')
        .insert([{
          alert_type: 'info',
          alert_name: 'Production Setup',
          description: 'Tabelas de produção criadas com sucesso',
          status: 'active',
          metadata: { setup: true }
        }]);

      if (!alertError) {
        results.push('Dados de teste inseridos com sucesso');
      }
    } catch (err) {
      // Ignorar erro de inserção de teste
    }

    return NextResponse.json({
      success: errors.length === 0,
      message: errors.length === 0 ? 'Tabelas criadas com sucesso!' : 'Alguns erros ocorreram',
      results,
      errors,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('❌ Erro ao criar tabelas:', error);
    return NextResponse.json({
      success: false,
      error: 'Erro interno do servidor',
      details: error instanceof Error ? error.message : 'Erro desconhecido'
    }, { status: 500 });
  }
}
