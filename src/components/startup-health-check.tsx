// Componente para verificar e sincronizar agentes após reset do banco
// Este componente executa automaticamente ao carregar a aplicação

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';

export function StartupHealthCheck() {
  const [fixesApplied, setFixesApplied] = useState<string[]>([]);
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    async function checkAndSync() {
      try {
        const supabase = createClient();
        const fixes: string[] = [];

        // ✅ CRÍTICO: Verificar autenticação e obter organização do usuário logado
        const { data: { session } } = await supabase.auth.getSession();
        
        if (!session?.user) {
          // Usuário não autenticado, não fazer verificações
          setIsChecking(false);
          return;
        }

        // Buscar organização do usuário logado
        const { data: userData, error: userError } = await supabase
          .from('users')
          .select('primary_organization_id')
          .eq('id', session.user.id)
          .maybeSingle();

        if (userError || !userData?.primary_organization_id) {
          // Usuário sem organização, não verificar agentes
          console.log('ℹ️ Usuário sem organização. Agentes serão verificados após configuração.');
          setIsChecking(false);
          return;
        }

        const userOrganizationId = userData.primary_organization_id;

        // ✅ 1. Verificar se organização padrão existe (apenas para sistema)
        // Não criar organização padrão automaticamente para novos usuários

        // ✅ 2. Verificar se há agentes IA ativos APENAS da organização do usuário
        // NÃO criar agente padrão automaticamente - usuário deve criar manualmente
        const { data: agents, error: agentsError } = await supabase
          .from('ai_agents')
          .select('id, name, organization_id')
          .eq('is_active', true)
          .eq('organization_id', userOrganizationId) // ✅ CRÍTICO: Filtrar por organização do usuário
          .limit(10);

        if (agentsError) {
          console.warn('⚠️ Erro ao verificar agentes:', agentsError.message);
        }

        if (!agents || agents.length === 0) {
          // Não criar agente automaticamente - deixar o usuário criar através da interface
          console.log('ℹ️ Nenhum agente encontrado para sua organização. Use a interface para criar um agente.');
        } else {
          console.log(`✅ Encontrados ${agents.length} agente(s) ativo(s) para sua organização`);
          
          // Verificar se agentes têm canal WhatsApp Web
          const { data: channels, error: channelsError } = await supabase
            .from('ai_agent_channels')
            .select('agent_id')
            .eq('channel_type', 'WHATSAPP_WEB')
            .eq('is_active', true)
            .in('agent_id', agents.map(a => a.id));

          if (!channelsError && (!channels || channels.length === 0)) {
            // Não criar canal automaticamente - usuário deve ativar manualmente
            console.log('ℹ️ Nenhum canal WhatsApp Web ativo encontrado. Ative os canais através da interface de agentes.');
          } else {
            console.log(`✅ ${channels?.length || 0} canal(is) WhatsApp Web ativo(s) encontrado(s)`);
          }
        }

        // ✅ 3. Verificar trigger de criação de leads
        const { data: triggerCheck, error: triggerError } = await supabase
          .rpc('exec_sql', {
            sql: `
              SELECT EXISTS(
                SELECT 1 FROM pg_trigger 
                WHERE tgname = 'auto_create_lead_from_message_trigger'
              ) as trigger_exists;
            `
          });

        if (triggerCheck && !triggerCheck.trigger_exists) {
          fixes.push('⚠️ Trigger de criação de leads não encontrado - execute migration 074');
        } else {
          fixes.push('✅ Trigger de criação de leads verificado');
        }

        setFixesApplied(fixes);
      } catch (error) {
        console.error('❌ Erro no health check:', error);
        setFixesApplied(['❌ Erro ao verificar sistema']);
      } finally {
        setIsChecking(false);
      }
    }

    checkAndSync();
  }, []);

  if (isChecking) {
    return null; // Não mostrar nada enquanto verifica
  }

  if (fixesApplied.length === 0) {
    return null; // Não mostrar nada se não há correções
  }

  return (
    <div className="fixed bottom-4 right-4 bg-blue-50 border border-blue-200 rounded-lg p-4 shadow-lg max-w-md z-50">
      <h3 className="font-semibold text-blue-900 mb-2">🔧 Correções Aplicadas na Inicialização</h3>
      <ul className="text-sm text-blue-800 space-y-1">
        {fixesApplied.map((fix, index) => (
          <li key={index}>{fix}</li>
        ))}
      </ul>
    </div>
  );
}

