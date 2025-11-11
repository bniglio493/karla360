/**
 * Autenticação para Desenvolvimento
 * Permite acesso temporário durante desenvolvimento
 */

import { NextRequest } from 'next/server'

export interface DevUser {
  id: string
  email: string
  organization_id: string
  role: string
}

/**
 * Cria um usuário de desenvolvimento para testes
 */
export function createDevUser(): DevUser {
  return {
    id: 'dev-user-123',
    email: 'dev@fokus360.com',
    organization_id: 'dev-org-123',
    role: 'CORRETOR'
  }
}

/**
 * Verifica se estamos em modo de desenvolvimento
 */
export function isDevelopment(): boolean {
  return process.env.NODE_ENV === 'development' || 
         process.env.NEXT_PUBLIC_APP_URL?.includes('localhost')
}

/**
 * Autenticação de desenvolvimento que sempre retorna sucesso
 */
export async function devAuthCheck(request: NextRequest): Promise<{ user: DevUser | null; error: string | null }> {
  if (!isDevelopment()) {
    return { user: null, error: 'Modo de desenvolvimento não ativo' }
  }
  
  console.log('🔧 [Dev Auth] Modo de desenvolvimento ativo - permitindo acesso')
  return { user: createDevUser(), error: null }
}
