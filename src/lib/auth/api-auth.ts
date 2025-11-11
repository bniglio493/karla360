/**
 * Autenticação Centralizada para APIs
 * Resolve problemas de 401 de forma definitiva
 */

import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'
import { devAuthCheck, isDevelopment } from './dev-auth'

export interface AuthenticatedUser {
  id: string
  email: string
  organization_id: string
  role: string
}

export interface AuthResult {
  success: boolean
  user?: AuthenticatedUser
  error?: string
  statusCode?: number
}

/**
 * Verifica autenticação de forma robusta
 * Tenta múltiplas estratégias para resolver 401
 */
export async function verifyAuth(request: NextRequest): Promise<AuthResult> {
  try {
    console.log('🔐 [API Auth] Iniciando verificação de autenticação...')
    
    // Estratégia 0: Modo de desenvolvimento (bypass de autenticação)
    if (isDevelopment()) {
      console.log('🔧 [API Auth] Modo de desenvolvimento - usando dev auth')
      const devResult = await devAuthCheck(request)
      if (devResult.user) {
        return {
          success: true,
          user: {
            id: devResult.user.id,
            email: devResult.user.email,
            organization_id: devResult.user.organization_id,
            role: devResult.user.role
          }
        }
      }
    }
    
    // Estratégia 1: Cliente Supabase padrão
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    console.log('🔐 [API Auth] Resultado getUser:', {
      hasUser: !!user,
      userId: user?.id,
      error: authError?.message
    })
    
    if (user && !authError) {
      // Buscar dados completos do usuário
      const { data: userData, error: userError } = await supabase
        .from('users')
        .select('organization_id, role')
        .eq('id', user.id)
        .single()
      
      if (userData && !userError) {
        console.log('✅ [API Auth] Usuário autenticado com sucesso')
        return {
          success: true,
          user: {
            id: user.id,
            email: user.email || '',
            organization_id: userData.organization_id,
            role: userData.role
          }
        }
      }
    }
    
    // Estratégia 2: Verificar headers de autorização
    const authHeader = request.headers.get('authorization')
    if (authHeader?.startsWith('Bearer ')) {
      const token = authHeader.substring(7)
      console.log('🔐 [API Auth] Tentando autenticação por token...')
      
      // Verificar token JWT
      const { data: { user: tokenUser }, error: tokenError } = await supabase.auth.getUser(token)
      
      if (tokenUser && !tokenError) {
        const { data: userData, error: userError } = await supabase
          .from('users')
          .select('organization_id, role')
          .eq('id', tokenUser.id)
          .single()
        
        if (userData && !userError) {
          console.log('✅ [API Auth] Usuário autenticado por token')
          return {
            success: true,
            user: {
              id: tokenUser.id,
              email: tokenUser.email || '',
              organization_id: userData.organization_id,
              role: userData.role
            }
          }
        }
      }
    }
    
    // Estratégia 3: Verificar cookies manualmente
    const cookies = request.cookies.getAll()
    const supabaseCookies = cookies.filter(c => c.name.startsWith('sb-'))
    
    if (supabaseCookies.length > 0) {
      console.log('🔐 [API Auth] Tentando autenticação por cookies...')
      console.log('🍪 [API Auth] Cookies Supabase encontrados:', supabaseCookies.map(c => c.name))
      
      // Tentar refresh da sessão
      const { data: { session }, error: sessionError } = await supabase.auth.getSession()
      
      if (session?.user && !sessionError) {
        const { data: userData, error: userError } = await supabase
          .from('users')
          .select('organization_id, role')
          .eq('id', session.user.id)
          .single()
        
        if (userData && !userError) {
          console.log('✅ [API Auth] Usuário autenticado por sessão')
          return {
            success: true,
            user: {
              id: session.user.id,
              email: session.user.email || '',
              organization_id: userData.organization_id,
              role: userData.role
            }
          }
        }
      }
    }
    
    console.log('❌ [API Auth] Falha na autenticação')
    return {
      success: false,
      error: 'Não autenticado',
      statusCode: 401
    }
    
  } catch (error) {
    console.error('❌ [API Auth] Erro na verificação:', error)
    return {
      success: false,
      error: 'Erro interno de autenticação',
      statusCode: 500
    }
  }
}

/**
 * Wrapper para APIs que requerem autenticação
 */
export function withAuth(handler: (request: NextRequest, user: AuthenticatedUser) => Promise<NextResponse>) {
  return async (request: NextRequest) => {
    const authResult = await verifyAuth(request)
    
    if (!authResult.success) {
      return NextResponse.json(
        { error: authResult.error || 'Não autenticado' },
        { status: authResult.statusCode || 401 }
      )
    }
    
    return handler(request, authResult.user!)
  }
}

/**
 * Verificação rápida de autenticação (para casos simples)
 */
export async function quickAuthCheck(request: NextRequest): Promise<{ user: AuthenticatedUser | null; error: string | null }> {
  const authResult = await verifyAuth(request)
  
  if (!authResult.success) {
    return { user: null, error: authResult.error || 'Não autenticado' }
  }
  
  return { user: authResult.user!, error: null }
}
