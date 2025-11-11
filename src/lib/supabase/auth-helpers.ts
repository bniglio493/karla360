import { createClient } from '@/lib/supabase/server'
import { createServiceClient } from '@/lib/supabase/server'

export interface AuthUser {
  id: string
  email?: string
}

export interface UserOrganization {
  userId: string
  organizationId: string
  role?: string
}

/**
 * Obtém o usuário autenticado e sua organização
 * Retorna null se não autenticado ou sem organização
 */
export async function getAuthenticatedUserAndOrg(): Promise<{
  user: AuthUser | null
  organization: UserOrganization | null
}> {
  try {
    const supabase = await createClient()
    
    // Debug: Verificar cookies disponíveis
    const { cookies } = await import('next/headers')
    const cookieStore = await cookies()
    const allCookies = cookieStore.getAll()
    const supabaseCookies = allCookies.filter(c => c.name.startsWith('sb-') || c.name.includes('supabase'))
    console.log('🍪 [Auth Helpers] Cookies Supabase encontrados:', supabaseCookies.map(c => c.name))
    
    // Tentar getUser primeiro (pode fazer refresh automaticamente)
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError) {
      // Se o erro é "Auth session missing", tentar getSession para ver se há sessão não renovada
      if (authError.message === 'Auth session missing!' || authError.message?.includes('session')) {
        console.warn('⚠️ [Auth Helpers] getUser falhou, tentando getSession...')
        
        const { data: { session }, error: sessionError } = await supabase.auth.getSession()
        
        if (sessionError) {
          console.error('❌ [Auth Helpers] Erro ao obter sessão:', sessionError.message)
        }
        
        // Se não há sessão e há cookies Supabase, pode ser que os cookies estejam corrompidos
        if (!session?.user && supabaseCookies.length > 0) {
          console.warn('⚠️ [Auth Helpers] Cookies Supabase encontrados mas sem sessão válida. Limpando cookies inválidos...')
          
          // Tentar limpar cookies inválidos (isso será feito no frontend via redirecionamento)
          // Por enquanto, apenas retornar null para forçar novo login
        }
        
        if (session?.user) {
          console.log('✅ [Auth Helpers] Sessão encontrada via getSession, usando usuário da sessão')
          // Usar usuário da sessão
          const sessionUser = session.user
          
          // Buscar organização do usuário através de memberships
          const { data: membership, error: membershipError } = await supabase
            .from('memberships')
            .select('organization_id, role')
            .eq('user_id', sessionUser.id)
            .eq('is_active', true)
            .limit(1)
            .maybeSingle()
          
          if (!membership) {
            // Tentar buscar organização direto na tabela users
            const { data: userData } = await supabase
              .from('users')
              .select('id, organization_id')
              .eq('id', sessionUser.id)
              .maybeSingle()
            
            if (userData?.organization_id) {
              return {
                user: { id: sessionUser.id, email: sessionUser.email },
                organization: {
                  userId: sessionUser.id,
                  organizationId: userData.organization_id,
                  role: undefined
                }
              }
            }
            
            return { user: { id: sessionUser.id, email: sessionUser.email }, organization: null }
          }
          
          return {
            user: { id: sessionUser.id, email: sessionUser.email },
            organization: {
              userId: sessionUser.id,
              organizationId: membership.organization_id,
              role: membership.role
            }
          }
        }
        
        console.warn('⚠️ [Auth Helpers] Sessão expirada ou inválida. Usuário precisa fazer login novamente.')
      } else {
        console.error('❌ [Auth Helpers] Erro de autenticação:', authError.message)
      }
      return { user: null, organization: null }
    }
    
    if (!user) {
      console.error('❌ [Auth Helpers] Nenhum usuário encontrado')
      return { user: null, organization: null }
    }

    console.log('✅ [Auth Helpers] Usuário autenticado:', user.id, user.email)

    // Buscar organização do usuário através de memberships
    const { data: membership, error: membershipError } = await supabase
      .from('memberships')
      .select('organization_id, role')
      .eq('user_id', user.id)
      .eq('is_active', true)
      .limit(1)
      .maybeSingle() // Usar maybeSingle() em vez de single() para não dar erro se não encontrar

    if (membershipError) {
      console.error('❌ [Auth Helpers] Erro ao buscar membership:', membershipError.message)
    }

    if (!membership) {
      console.warn('⚠️ [Auth Helpers] Nenhum membership ativo encontrado para usuário:', user.id)
      
      // Tentar buscar organização direto na tabela users (fallback)
      const { data: userData, error: userError } = await supabase
        .from('users')
        .select('id, organization_id')
        .eq('id', user.id)
        .maybeSingle()

      if (userError) {
        console.error('❌ [Auth Helpers] Erro ao buscar user data:', userError.message)
      }

      // Se user tem organization_id direto, usar isso
      if (userData?.organization_id) {
        console.log('✅ [Auth Helpers] Usando organization_id da tabela users:', userData.organization_id)
        return {
          user: { id: user.id, email: user.email },
          organization: {
            userId: user.id,
            organizationId: userData.organization_id,
            role: undefined
          }
        }
      }
      
      return { user: { id: user.id, email: user.email }, organization: null }
    }

    console.log('✅ [Auth Helpers] Membership encontrado:', membership.organization_id)
    return {
      user: { id: user.id, email: user.email },
      organization: {
        userId: user.id,
        organizationId: membership.organization_id,
        role: membership.role
      }
    }
  } catch (error) {
    console.error('❌ [Auth Helpers] Erro ao obter usuário e organização:', error)
    return { user: null, organization: null }
  }
}

/**
 * Obtém todas as organizações do usuário (útil para brokers com múltiplas imobiliárias)
 */
export async function getUserOrganizations(userId: string): Promise<string[]> {
  try {
    const supabase = createServiceClient()
    
    const { data: memberships, error } = await supabase
      .from('memberships')
      .select('organization_id')
      .eq('user_id', userId)
      .eq('is_active', true)

    if (error) {
      console.error('❌ [Auth Helpers] Erro ao buscar organizações:', error)
      return []
    }

    return memberships?.map(m => m.organization_id) || []
  } catch (error) {
    console.error('❌ [Auth Helpers] Erro ao buscar organizações:', error)
    return []
  }
}

