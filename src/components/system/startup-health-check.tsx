'use client'

import { useEffect } from 'react'

/**
 * Componente que executa verificação de saúde do sistema ao carregar
 * Chamado automaticamente no layout principal
 * 
 * Este componente:
 * 1. Sincroniza agentes IA com sessões WhatsApp Web
 * 2. Verifica se há agentes e canais necessários
 * 3. Cria automaticamente se não existirem
 */
export function StartupHealthCheck() {
  useEffect(() => {
    // Executar apenas uma vez após carregar
    const runHealthCheck = async () => {
      try {
        // Aguardar um pouco para garantir que o servidor está pronto
        await new Promise(resolve => setTimeout(resolve, 2000))
        
        // ✅ 1. Verificar e desconectar canais se não houver agente ativo
        // NOTA: Este endpoint deve filtrar por organização do usuário logado
        // Por enquanto, não executar automaticamente para evitar problemas de isolamento
        // try {
        //   const disconnectResponse = await fetch('/api/admin/disconnect-channels-without-agent', {
        //     method: 'POST',
        //     cache: 'no-store'
        //   })

        //   if (disconnectResponse.ok) {
        //     const disconnectData = await disconnectResponse.json()
        //     if (!disconnectData.hasActiveAgents && disconnectData.disconnectedCount > 0) {
        //       console.warn('⚠️ Nenhum agente ativo encontrado. Canais desconectados:', {
        //         disconnectedCount: disconnectData.disconnectedCount
        //       })
        //     } else if (disconnectData.hasActiveAgents) {
        //       console.log('✅ Agentes ativos encontrados. Canais mantidos conectados.')
        //     }
        //   }
        // } catch (disconnectError) {
        //   console.error('Erro ao verificar/desconectar canais:', disconnectError)
        // }
        
        // ✅ 2. Sincronizar agentes WhatsApp
        try {
          const syncResponse = await fetch('/api/admin/sync-whatsapp-agents', {
            method: 'POST',
            cache: 'no-store'
          })

          if (syncResponse.ok) {
            const syncData = await syncResponse.json()
            if (syncData.results.agentsCreated > 0 || syncData.results.channelsCreated > 0) {
              console.log('✅ Sincronização de agentes WhatsApp:', {
                agentsCreated: syncData.results.agentsCreated,
                channelsCreated: syncData.results.channelsCreated
              })
            }
          }
        } catch (syncError) {
          console.error('Erro ao sincronizar agentes:', syncError)
        }

               // ✅ 3. Verificar trigger de leads (opcional)
        try {
          const fixResponse = await fetch('/api/admin/startup-fix', {
            method: 'POST',
            cache: 'no-store'
          })

          if (fixResponse.ok) {
            const data = await fixResponse.json()
            if (data.fixes && data.fixes.length > 0) {
              console.log('✅ Correções aplicadas na inicialização:', data.fixes)
            }
          }
        } catch (fixError) {
          // Silenciar erro - não é crítico
          if (process.env.NODE_ENV === 'development') {
            console.log('ℹ️ Health check não executado (servidor ainda iniciando?)')
          }
        }
      } catch (error) {
        // Silenciar erro - não é crítico
        if (process.env.NODE_ENV === 'development') {
          console.log('ℹ️ Health check não executado (servidor ainda iniciando?)')
        }
      }
    }

    runHealthCheck()
  }, [])

  return null // Componente não renderiza nada
}

