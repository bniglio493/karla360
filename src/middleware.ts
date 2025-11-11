import { NextResponse, type NextRequest } from 'next/server'
import { createServerClient } from '@supabase/ssr'

const PUBLIC_PATHS = [
  '/',
  '/site',
  '/auth/signin',
  '/auth/signup',
  '/auth/reset',
  '/auth/logout', // Added for logout
  '/admin/login',
  '/admin-login',
  '/admin/access-denied', // Página de acesso negado (sem autenticação)
  '/test-whatsapp', // Página de teste WhatsApp
  '/test-qr', // Página de teste QR Code
  '/test-qr-simple', // Página de teste QR Code simples
  '/dashboard/corretor', // Todas as páginas do corretor para teste
  '/dashboard/corretor/calendar', // Página de calendário (temporário)
  '/dashboard/corretor/gamification', // Página de gamificação (temporário)
  '/dashboard/corretor/ads', // Página de anúncios do corretor
  '/dashboard/imobiliaria', // Páginas da imobiliária (temporário)
  '/dashboard/broker', // Páginas do broker (temporário)
  '/dashboard/campanhas', // Página de campanhas
  '/api/webhooks',
  '/api/test',
  '/api/test-session', // Added for session testing
  '/api/test-send-message', // Added this line for test API
  '/api/test-send-message-ui', // Added this line for UI test API
  '/api/admin', // Added this line for admin APIs
  '/api/whatsapp', // Added this line for WhatsApp APIs
  '/api/messages', // Added this line for messages APIs
  '/api/inbox', // Added this line for inbox APIs
  '/api/contatos', // Added this line for contatos APIs
  '/api/documents', // Documents APIs (auth checked inside)
  '/api/integrations/google', // Google OAuth callbacks (authorize & callback)
  '/api/integrations/google-drive', // Google Drive OAuth and upload APIs
  '/api/meta', // Meta (Facebook/Instagram) OAuth start/callback and webhooks
  '/api/stripe', // Stripe APIs should be public (auth checked inside)
  '/api/properties', // Properties APIs should be public (auth checked inside)
  '/api/portals', // Portals APIs should be public (auth checked inside)
  '/api/ai-agents', // AI Agents test chat APIs (auth checked inside)
  '/api/test-payment-methods', // Test API
  '/api/goals', // Goals API (auth checked inside)
  '/api/planning', // Planning APIs (auth checked inside)
  '/api/tasks', // Tasks API (auth checked inside)
  '/api/leads', // Leads API (auth checked inside)
  '/api/analytics', // Analytics APIs (auth checked inside)
]

function isPublicPath(pathname: string) {
  return PUBLIC_PATHS.some((p) => pathname === p || pathname.startsWith(p + '/'))
}

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl

  // ignore assets e arquivos estáticos
  if (
    pathname.startsWith('/_next/') ||
    pathname.startsWith('/assets/') ||
    pathname.startsWith('/public/') ||
    pathname === '/favicon.ico' ||
    pathname === '/robots.txt' ||
    pathname === '/sitemap.xml'
  ) {
    return NextResponse.next()
  }

  let response = NextResponse.next({
    request: {
      headers: req.headers,
    },
  })

  // CRÍTICO: Atualizar sessão do Supabase em TODAS as requisições
  // Silenciar logs para rotas de API que não precisam de autenticação
  const isApiRoute = pathname.startsWith('/api/')
  const shouldLog =
    !isApiRoute ||
    (process.env.NODE_ENV === 'development' && pathname.includes('/api/admin')) ||
    pathname.startsWith('/api/analytics')
  
  if (shouldLog) {
    console.log('🔐 [Middleware] Processando:', pathname)
  }
  
  const allCookies = req.cookies.getAll()
  if (shouldLog) {
    console.log('🍪 [Middleware] Cookies recebidos:', allCookies.map(c => c.name))
  }
  
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL || 'http://localhost:54321',
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6ImFub24iLCJleHAiOjE5ODM4MTI5OTZ9.CRXP1A7WOeoJeXxjNni43kdQwgnWNReilDMblYTn_I0',
    {
      cookies: {
        getAll() {
          return req.cookies.getAll()
        },
        setAll(cookiesToSet) {
          if (shouldLog) {
            console.log('🍪 [Middleware] Definindo cookies:', cookiesToSet.map(c => c.name))
          }
          cookiesToSet.forEach(({ name, value, options }) => {
            req.cookies.set(name, value)
            response.cookies.set(name, value, options)
          })
        },
      },
    }
  )

  // CRÍTICO: Verificar sessão primeiro (pode estar sendo criada ainda após login)
  const { data: { session: currentSession } } = await supabase.auth.getSession()
  
  // Se há sessão mas está expirada ou próxima de expirar, fazer refresh
  if (currentSession) {
    try {
      const expiresAt = currentSession.expires_at ? currentSession.expires_at * 1000 : null
      const now = Date.now()
      const fiveMinutes = 5 * 60 * 1000
      
      // Se a sessão expira em menos de 5 minutos, fazer refresh
      if (expiresAt && (expiresAt - now) < fiveMinutes) {
        if (shouldLog) {
          console.log('🔄 [Middleware] Sessão expirando em breve, fazendo refresh...')
        }
        await supabase.auth.refreshSession()
      }
    } catch (refreshError) {
      // Se o refresh falhar, continuar com a verificação normal
      // Não bloquear a requisição por erro de refresh
      if (shouldLog) {
        console.warn('⚠️ [Middleware] Erro ao fazer refresh (não crítico):', refreshError)
      }
    }
  }

  // IMPORTANTE: Verificar usuário após refresh
  // Se há sessão mas getUser() falha, pode ser que a sessão ainda esteja sendo processada
  const { data: { user: middlewareUser }, error: middlewareError } = await supabase.auth.getUser()
  
  // ✅ CRÍTICO: Se getUser() falhar mas houver sessão, usar usuário da sessão (pode ser timing após login)
  let effectiveUser = middlewareUser
  if (!middlewareUser && currentSession && currentSession.user) {
    if (shouldLog) {
      console.warn('⚠️ [Middleware] getUser() falhou mas há sessão válida. Usando usuário da sessão (pode ser timing após login)')
    }
    // Usar o usuário da sessão diretamente
    effectiveUser = currentSession.user
  }
  
  // Silenciar logs de erro de autenticação para rotas de API
  if (shouldLog) {
    console.log('🔐 [Middleware] Resultado getUser:', {
      hasUser: !!middlewareUser,
      hasEffectiveUser: !!effectiveUser,
      userId: effectiveUser?.id,
      error: middlewareError?.message
    })
  }
  
  // Debug adicional - apenas quando necessário
  // NÃO bloquear por erros temporários de rede
  if (middlewareError && shouldLog && middlewareError.message !== 'Auth session missing!') {
    console.log('🔐 [Middleware] Erro detalhado:', middlewareError)
  }
  
  // Verificar se há sessão (para debug)
  if (shouldLog && process.env.NODE_ENV === 'development') {
    console.log('🔐 [Middleware] Sessão:', {
      hasSession: !!currentSession,
      userId: currentSession?.user?.id,
      expiresAt: currentSession?.expires_at,
      expiresIn: currentSession?.expires_at ? `${Math.round((currentSession.expires_at * 1000 - Date.now()) / 1000 / 60)} min` : 'N/A'
    })
  }

  // rotas públicas SEM login obrigatório
  if (isPublicPath(pathname)) {
    return response
  }

  // Para rotas /admin/*, verificar sessão de admin primeiro
  if (pathname.startsWith('/admin') && pathname !== '/admin/login') {
    const adminSessionCookie = req.cookies.get('admin_session')
    if (adminSessionCookie?.value) {
      try {
        const adminSession = JSON.parse(decodeURIComponent(adminSessionCookie.value))
        if (adminSession.isAdmin && adminSession.email) {
          console.log('🔐 [Middleware] Sessão de admin válida, permitindo acesso')
          return response
        }
      } catch (e) {
        console.log('🔐 [Middleware] Erro ao parsear sessão de admin:', e)
      }
    }
    
    // Se não há sessão de admin válida, mas há sessão Supabase, verificar se é admin
    if (effectiveUser) {
      const adminEmails = [
        'admin@fokus360.com',
        'bruno@fokus360.com',
        'dev@fokus360.com',
        'bruno.niglio@gmail.com',
        'admin@fokus360.pt',
        'admin@karla360.com' // Adicionar email do login simples
      ]
      
      if (adminEmails.includes(effectiveUser.email?.toLowerCase() || '')) {
        if (shouldLog) {
          console.log('🔐 [Middleware] Usuário Supabase é admin, permitindo acesso')
        }
        return response
      }
    }
    
    // Se não é admin e não tem sessão de admin, redirecionar para login de admin
    console.log('🔐 [Middleware] Redirecionando para login admin (sem sessão admin)')
    const redirectUrl = req.nextUrl.clone()
    redirectUrl.pathname = '/admin/login'
    return NextResponse.redirect(redirectUrl)
  }

  // Para rotas privadas, verificar se há sessão válida (usar effectiveUser que já considera sessão)
  // IMPORTANTE: Só redirecionar se realmente não houver sessão e não for erro temporário
  if (!effectiveUser) {
    // Verificar novamente se há sessão (pode ser um erro temporário de rede)
    const { data: { session: finalSessionCheck } } = await supabase.auth.getSession()
    
    if (!finalSessionCheck) {
      // Realmente não há sessão - redirecionar para login
      if (shouldLog) {
        console.log('🔐 [Middleware] Redirecionando para login (sem usuário e sem sessão)')
      }
      const redirectUrl = req.nextUrl.clone()
      redirectUrl.pathname = '/auth/signin'
      return NextResponse.redirect(redirectUrl)
    } else {
      // Há sessão mas getUser() falhou - pode ser erro temporário
      // Permitir acesso mas logar o problema
      if (shouldLog) {
        console.warn('⚠️ [Middleware] Sessão existe mas getUser() falhou. Permitindo acesso (pode ser erro temporário)')
      }
    }
  }

  if (shouldLog) {
    console.log('🔐 [Middleware] Usuário autenticado, permitindo acesso')
  }
  // Se chegou aqui, o usuário está autenticado e pode prosseguir
  return response
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml).*)',
  ],
}