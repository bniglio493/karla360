'use client'

export interface AdminSession {
  isAdmin: boolean
  email: string
  loginTime: string
}

export const getAdminSession = (): AdminSession | null => {
  if (typeof window === 'undefined') return null
  
  try {
    const session = localStorage.getItem('admin_session')
    if (!session) return null
    
    const parsedSession = JSON.parse(session) as AdminSession
    
    // Verificar se a sessão não expirou (24 horas)
    const loginTime = new Date(parsedSession.loginTime)
    const now = new Date()
    const hoursDiff = (now.getTime() - loginTime.getTime()) / (1000 * 60 * 60)
    
    if (hoursDiff > 24) {
      localStorage.removeItem('admin_session')
      return null
    }
    
    return parsedSession
  } catch (error) {
    console.error('Erro ao verificar sessão admin:', error)
    return null
  }
}

export const isAdminAuthenticated = (): boolean => {
  const session = getAdminSession()
  return session?.isAdmin === true
}

export const logoutAdmin = (): void => {
  localStorage.removeItem('admin_session')
}
