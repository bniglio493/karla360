/**
 * Google Calendar OAuth Callback Route
 * 
 * Recebe o callback do Google após autorização e salva os tokens
 */

import { NextResponse } from 'next/server'
import { exchangeCodeForTokens, saveGoogleCredentials } from '@/lib/integrations/google-calendar'

export const runtime = 'nodejs'

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const code = searchParams.get('code')
    const state = searchParams.get('state') // Agent ID ou JSON com dados adicionais
    const error = searchParams.get('error')

    // Construir base URL com fallback
    const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || `http://localhost:3000`

    const parseState = (value: string | null) => {
      if (!value) return { agentId: '', returnTo: null as string | null }

      try {
        const parsed = JSON.parse(value)
        if (parsed && typeof parsed === 'object' && parsed.agentId) {
          return {
            agentId: String(parsed.agentId),
            returnTo: typeof parsed.returnTo === 'string' ? parsed.returnTo : null
          }
        }
      } catch (_) {
        // Não é JSON, assume string simples
      }

      return { agentId: value, returnTo: null }
    }

    const sanitizeReturnPath = (path: string | null) => {
      if (!path) return null

      try {
        const url = new URL(path, 'http://localhost')
        if (!url.pathname.startsWith('/')) return null
        const search = url.searchParams.toString()
        return search ? `${url.pathname}?${search}` : url.pathname
      } catch (_) {
        if (path.startsWith('/')) {
          return path
        }
        return null
      }
    }

    const buildPath = (basePath: string, params: Record<string, string | undefined>) => {
      const url = new URL(basePath, 'http://localhost')
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          url.searchParams.set(key, value)
        }
      })
      const search = url.searchParams.toString()
      return search ? `${url.pathname}?${search}` : url.pathname
    }

    const { agentId: parsedAgentId, returnTo: parsedReturnTo } = parseState(state)
    const agentId = parsedAgentId
    const sanitizedReturnTo = sanitizeReturnPath(parsedReturnTo)
    const defaultIntegrationsPath = `/dashboard/corretor/agentes-ia/${agentId}`

    // Verificar se usuário negou acesso
    if (error) {
      console.warn(`⚠️ [Google OAuth] Usuário negou acesso: ${error}`)
      const redirectPath = sanitizedReturnTo
        ? buildPath(sanitizedReturnTo, { google_auth: 'denied', agent_id: agentId })
        : `${defaultIntegrationsPath}?tab=integracoes&google_auth=denied`

      return NextResponse.redirect(`${baseUrl}${redirectPath}`)
    }

    if (!code || !state) {
      return NextResponse.json(
        { error: 'Invalid callback: missing code or state' },
        { status: 400 }
      )
    }

    console.log(`🔐 [Google OAuth] Processando callback para agente ${agentId}`)

    // Trocar código por tokens
    console.log(`🔑 [Google OAuth] Trocando código por tokens...`)
    const credentials = await exchangeCodeForTokens(code)
    console.log(`✅ [Google OAuth] Tokens recebidos do Google`)

        // Salvar no banco
        console.log(`💾 [Google OAuth] Salvando credenciais no banco...`)
        await saveGoogleCredentials(agentId, credentials)
        console.log(`✅ [Google OAuth] Tokens salvos com sucesso`)
        
        // Aguardar um pouco para garantir que o banco processou e propagou
        console.log(`⏳ [Google OAuth] Aguardando 3s para garantir gravação e propagação...`)
        await new Promise(resolve => setTimeout(resolve, 3000))
        console.log(`📡 [Google OAuth] Aguardou 3s para garantir gravação no banco`)

        let redirectPath: string

        if (sanitizedReturnTo) {
          redirectPath = buildPath(sanitizedReturnTo, {
            google_auth: 'success',
            agent_id: agentId
          })
        } else {
          redirectPath = `${defaultIntegrationsPath}/integrations/google-calendar/setup?authorized=true`
        }

        return NextResponse.redirect(`${baseUrl}${redirectPath}`)

  } catch (error: any) {
    console.error('❌ [Google OAuth] Erro no callback:', error)
    
    // Redirecionar com erro
    const searchParams = new URL(req.url).searchParams
    const { agentId: parsedAgentId, returnTo: parsedReturnTo } = parseState(searchParams.get('state'))
    const sanitizedReturnTo = sanitizeReturnPath(parsedReturnTo)
    const agentId = parsedAgentId || ''
    const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || `http://localhost:3000`
    const defaultIntegrationsPath = `/dashboard/corretor/agentes-ia/${agentId}`
    const redirectPath = sanitizedReturnTo
      ? buildPath(sanitizedReturnTo, {
          google_auth: 'error',
          agent_id: agentId,
          message: error instanceof Error ? error.message : 'Erro desconhecido'
        })
      : `${defaultIntegrationsPath}?tab=integracoes&google_auth=error&message=${encodeURIComponent(error.message)}`
    
    return NextResponse.redirect(`${baseUrl}${redirectPath}`)
  }
}

