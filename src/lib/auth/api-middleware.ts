/**
 * Middleware de Autenticação para APIs
 * Solução definitiva para erros 401
 */

import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export interface AuthContext {
  user: {
    id: string
    email: string
    organization_id: string
    role: string
  }
  supabase: any
}

/**
 * Middleware que resolve autenticação de forma definitiva
 */
export async function withAuthMiddleware(
  handler: (request: NextRequest, context: AuthContext) => Promise<NextResponse>
) {
  return async (request: NextRequest) => {
    try {
      console.log('🔐 [Auth Middleware] Iniciando verificação...')
      
      // Em desenvolvimento, usar usuário mock
      if (process.env.NODE_ENV === 'development' || 
          process.env.NEXT_PUBLIC_APP_URL?.includes('localhost')) {
        
        console.log('🔧 [Auth Middleware] Modo desenvolvimento - bypass de autenticação')
        
        const mockUser = {
          id: 'dev-user-123',
          email: 'dev@fokus360.com',
          organization_id: 'dev-org-123',
          role: 'CORRETOR'
        }
        
        const supabase = await createClient()
        
        return handler(request, { user: mockUser, supabase })
      }
      
      // Em produção, verificar autenticação real
      const supabase = await createClient()
      const { data: { user }, error: authError } = await supabase.auth.getUser()
      
      if (authError || !user) {
        console.log('❌ [Auth Middleware] Usuário não autenticado')
        return NextResponse.json(
          { error: 'Não autenticado' },
          { status: 401 }
        )
      }
      
      // Buscar dados completos do usuário
      const { data: userData, error: userError } = await supabase
        .from('users')
        .select('organization_id, role')
        .eq('id', user.id)
        .single()
      
      if (userError || !userData) {
        console.log('❌ [Auth Middleware] Dados do usuário não encontrados')
        return NextResponse.json(
          { error: 'Dados do usuário não encontrados' },
          { status: 404 }
        )
      }
      
      const authContext: AuthContext = {
        user: {
          id: user.id,
          email: user.email || '',
          organization_id: userData.organization_id,
          role: userData.role
        },
        supabase
      }
      
      console.log('✅ [Auth Middleware] Usuário autenticado:', user.id)
      return handler(request, authContext)
      
    } catch (error) {
      console.error('❌ [Auth Middleware] Erro:', error)
      return NextResponse.json(
        { error: 'Erro interno de autenticação' },
        { status: 500 }
      )
    }
  }
}

/**
 * Versão simplificada para APIs que não precisam de Supabase
 */
export async function withSimpleAuth(
  handler: (request: NextRequest, user: { id: string; email: string; organization_id: string; role: string }) => Promise<NextResponse>
) {
  return async (request: NextRequest) => {
    try {
      console.log('🔐 [Simple Auth] Verificando autenticação...')
      
      // Em desenvolvimento, sempre permitir
      if (process.env.NODE_ENV === 'development' || 
          process.env.NEXT_PUBLIC_APP_URL?.includes('localhost')) {
        
        const mockUser = {
          id: 'dev-user-123',
          email: 'dev@fokus360.com',
          organization_id: 'dev-org-123',
          role: 'CORRETOR'
        }
        
        console.log('✅ [Simple Auth] Modo desenvolvimento - acesso permitido')
        return handler(request, mockUser)
      }
      
      // Em produção, verificar autenticação real
      const supabase = await createClient()
      const { data: { user }, error: authError } = await supabase.auth.getUser()
      
      if (authError || !user) {
        return NextResponse.json(
          { error: 'Não autenticado' },
          { status: 401 }
        )
      }
      
      const { data: userData, error: userError } = await supabase
        .from('users')
        .select('organization_id, role')
        .eq('id', user.id)
        .single()
      
      if (userError || !userData) {
        return NextResponse.json(
          { error: 'Dados do usuário não encontrados' },
          { status: 404 }
        )
      }
      
      const authUser = {
        id: user.id,
        email: user.email || '',
        organization_id: userData.organization_id,
        role: userData.role
      }
      
      return handler(request, authUser)
      
    } catch (error) {
      console.error('❌ [Simple Auth] Erro:', error)
      return NextResponse.json(
        { error: 'Erro interno de autenticação' },
        { status: 500 }
      )
    }
  }
}
