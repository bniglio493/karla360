'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function AdminLoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    // Credenciais de admin para desenvolvimento
    if (email === 'admin@karla360.com' && password === 'admin123') {
      // Salvar sessão de admin no localStorage
      const sessionData = {
        isAdmin: true,
        email: email,
        loginTime: new Date().toISOString()
      }
      localStorage.setItem('admin_session', JSON.stringify(sessionData))
      
      // Criar cookie para o middleware poder verificar (válido por 7 dias)
      const expires = new Date()
      expires.setTime(expires.getTime() + 7 * 24 * 60 * 60 * 1000) // 7 dias
      document.cookie = `admin_session=${encodeURIComponent(JSON.stringify(sessionData))}; expires=${expires.toUTCString()}; path=/; SameSite=Lax`
      
      // Aguardar um momento para garantir que o cookie seja salvo antes do redirecionamento
      setTimeout(() => {
        // Usar window.location.href para forçar reload completo e o middleware pegar o cookie
        window.location.href = '/admin'
      }, 100)
    } else {
      setError('Credenciais inválidas. Use: admin@karla360.com / admin123')
      setLoading(false)
    }
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#f9fafb', padding: '20px' }}>
      <div style={{ maxWidth: '400px', width: '100%' }}>
        <div style={{ textAlign: 'center', marginBottom: '30px' }}>
          <div style={{ width: '48px', height: '48px', backgroundColor: '#2563eb', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
            <svg width="24" height="24" fill="white" viewBox="0 0 24 24">
              <path d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          </div>
          <h2 style={{ fontSize: '24px', fontWeight: 'bold', color: '#111827', margin: '0 0 8px' }}>
            Admin Login
          </h2>
          <p style={{ fontSize: '14px', color: '#6b7280', margin: 0 }}>
            Acesso administrativo ao Karla360
          </p>
        </div>

        <div style={{ backgroundColor: 'white', padding: '32px 24px', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
          <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#374151', marginBottom: '8px' }}>
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@karla360.com"
                autoComplete="email"
                required
                style={{ width: '100%', padding: '8px 12px', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '14px', outline: 'none', boxSizing: 'border-box' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#374151', marginBottom: '8px' }}>
                Senha
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="admin123"
                autoComplete="current-password"
                required
                style={{ width: '100%', padding: '8px 12px', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '14px', outline: 'none', boxSizing: 'border-box' }}
              />
            </div>

            {error && (
              <div style={{ backgroundColor: '#fef2f2', border: '1px solid #fecaca', borderRadius: '6px', padding: '12px' }}>
                <p style={{ fontSize: '14px', color: '#dc2626', margin: 0 }}>{error}</p>
              </div>
            )}

            <button 
              type="submit" 
              disabled={loading}
              style={{ 
                width: '100%', 
                padding: '8px 16px', 
                backgroundColor: loading ? '#9ca3af' : '#2563eb', 
                color: 'white', 
                border: 'none', 
                borderRadius: '6px', 
                fontSize: '14px', 
                fontWeight: '500', 
                cursor: loading ? 'not-allowed' : 'pointer',
                outline: 'none'
              }}
            >
              {loading ? 'Entrando...' : 'Entrar como Admin'}
            </button>
          </form>

          <div style={{ marginTop: '24px', padding: '16px', backgroundColor: '#eff6ff', borderRadius: '6px' }}>
            <h3 style={{ fontSize: '14px', fontWeight: '500', color: '#1e40af', margin: '0 0 8px' }}>
              Credenciais de Desenvolvimento:
            </h3>
            <p style={{ fontSize: '12px', color: '#1e40af', margin: 0 }}>
              <strong>Email:</strong> admin@karla360.com<br />
              <strong>Senha:</strong> admin123
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}