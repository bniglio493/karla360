import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { cookies } from 'next/headers'

export async function GET(request: NextRequest) {
  try {
    console.log('🔍 [Test Session] Iniciando teste de sessão...')
    console.log('🔍 [Test Session] Headers recebidos:')
    console.log('  - Cookie:', request.headers.get('cookie'))
    console.log('  - User-Agent:', request.headers.get('user-agent')?.substring(0, 50))
    
    // Verificar TODOS os cookies recebidos
    const cookieStore = await cookies()
    const allCookies = cookieStore.getAll()
    
    console.log('🍪 [Test Session] Total de cookies recebidos:', allCookies.length)
    console.log('🍪 [Test Session] Cookies detalhados:')
    allCookies.forEach(c => {
      console.log(`  - ${c.name}: ${c.value?.substring(0, 50)}... (${c.value?.length} chars)`)
    })
    
    const supabase = await createClient()
    console.log('🔍 [Test Session] Supabase client criado')

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    console.log('🔍 [Test Session] Resultado:', {
      hasUser: !!user,
      userId: user?.id,
      userEmail: user?.email,
      authError: authError?.message,
      authErrorName: authError?.name,
      authErrorStatus: authError?.status
    })

    return NextResponse.json({
      success: true,
      authenticated: !!user,
      user: user ? {
        id: user.id,
        email: user.email,
      } : null,
      error: authError?.message || null,
      debug: {
        totalCookies: allCookies.length,
        cookieNames: allCookies.map(c => c.name),
        supabaseCookies: allCookies.filter(c => c.name.startsWith('sb-')).map(c => ({
          name: c.name,
          length: c.value?.length || 0
        })),
        rawCookieHeader: request.headers.get('cookie')?.substring(0, 200) + '...',
      }
    })
  } catch (error: any) {
    console.error('❌ [Test Session] Erro:', error)
    return NextResponse.json({
      success: false,
      error: error.message,
    }, { status: 500 })
  }
}

