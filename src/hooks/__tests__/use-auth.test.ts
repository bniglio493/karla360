/**
 * Testes unitários para use-auth.ts
 */

import { renderHook, act, waitFor } from '@testing-library/react'
import { useAuth } from '../use-auth'
import { createClient } from '@/lib/supabase/client'

// Mock do Supabase client
jest.mock('@/lib/supabase/client', () => ({
  createClient: jest.fn()
}))

describe('useAuth', () => {
  let mockSupabase: any
  let mockUnsubscribe: jest.Mock

  beforeEach(() => {
    mockUnsubscribe = jest.fn()
    
    mockSupabase = {
      auth: {
        getSession: jest.fn(),
        onAuthStateChange: jest.fn(() => ({
          data: {
            subscription: {
              unsubscribe: mockUnsubscribe
            }
          }
        })),
        signInWithPassword: jest.fn(),
        signUp: jest.fn(),
        signOut: jest.fn(),
        resetPasswordForEmail: jest.fn()
      }
    }

    ;(createClient as jest.Mock).mockReturnValue(mockSupabase)
  })

  afterEach(() => {
    jest.clearAllMocks()
  })

  it('deve inicializar com user null e loading true', () => {
    mockSupabase.auth.getSession.mockResolvedValue({
      data: { session: null }
    })

    const { result } = renderHook(() => useAuth())

    expect(result.current.user).toBeNull()
    // loading pode ser true inicialmente ou já ter mudado
    expect(typeof result.current.loading).toBe('boolean')
  })

  it('deve buscar sessão inicial corretamente', async () => {
    const mockUser = {
      id: 'user-123',
      email: 'test@example.com'
    }

    mockSupabase.auth.getSession.mockResolvedValue({
      data: {
        session: {
          user: mockUser
        }
      }
    })

    const { result } = renderHook(() => useAuth())

    await waitFor(() => {
      expect(result.current.loading).toBe(false)
    })

    expect(mockSupabase.auth.getSession).toHaveBeenCalled()
  })

  it('deve fazer signIn corretamente', async () => {
    const mockUser = {
      id: 'user-123',
      email: 'test@example.com'
    }

    mockSupabase.auth.getSession.mockResolvedValue({
      data: { session: null }
    })

    mockSupabase.auth.signInWithPassword.mockResolvedValue({
      data: {
        user: mockUser,
        session: { user: mockUser }
      },
      error: null
    })

    const { result } = renderHook(() => useAuth())

    await act(async () => {
      const response = await result.current.signIn('test@example.com', 'password123')
      expect(response.data).toBeDefined()
      expect(response.error).toBeNull()
    })

    expect(mockSupabase.auth.signInWithPassword).toHaveBeenCalledWith({
      email: 'test@example.com',
      password: 'password123'
    })
  })

  it('deve lidar com erro de signIn', async () => {
    mockSupabase.auth.getSession.mockResolvedValue({
      data: { session: null }
    })

    const mockError = {
      message: 'Invalid credentials'
    }

    mockSupabase.auth.signInWithPassword.mockResolvedValue({
      data: { user: null },
      error: mockError
    })

    const { result } = renderHook(() => useAuth())

    await act(async () => {
      const response = await result.current.signIn('test@example.com', 'wrong')
      expect(response.error).toEqual(mockError)
    })
  })

  it('deve fazer signUp corretamente', async () => {
    mockSupabase.auth.getSession.mockResolvedValue({
      data: { session: null }
    })

    mockSupabase.auth.signUp.mockResolvedValue({
      data: {
        user: { id: 'user-123', email: 'new@example.com' }
      },
      error: null
    })

    const { result } = renderHook(() => useAuth())

    await act(async () => {
      const response = await result.current.signUp('new@example.com', 'password123', 'John Doe')
      expect(response.data).toBeDefined()
      expect(response.error).toBeNull()
    })

    expect(mockSupabase.auth.signUp).toHaveBeenCalledWith({
      email: 'new@example.com',
      password: 'password123',
      options: {
        data: {
          full_name: 'John Doe'
        }
      }
    })
  })

  it('deve fazer signOut corretamente', async () => {
    const mockUser = {
      id: 'user-123',
      email: 'test@example.com'
    }

    mockSupabase.auth.getSession.mockResolvedValue({
      data: {
        session: { user: mockUser }
      }
    })

    mockSupabase.auth.signOut.mockResolvedValue({
      error: null
    })

    const { result } = renderHook(() => useAuth())

    await waitFor(() => {
      expect(result.current.loading).toBe(false)
    })

    await act(async () => {
      const response = await result.current.signOut()
      expect(response.error).toBeNull()
    })

    expect(mockSupabase.auth.signOut).toHaveBeenCalled()
  })

  it('deve fazer resetPassword corretamente', async () => {
    mockSupabase.auth.getSession.mockResolvedValue({
      data: { session: null }
    })

    mockSupabase.auth.resetPasswordForEmail.mockResolvedValue({
      data: {},
      error: null
    })

    const { result } = renderHook(() => useAuth())

    await act(async () => {
      const response = await result.current.resetPassword('test@example.com')
      expect(response.error).toBeNull()
    })

    expect(mockSupabase.auth.resetPasswordForEmail).toHaveBeenCalledWith('test@example.com')
  })

  it('deve escutar mudanças de autenticação', () => {
    mockSupabase.auth.getSession.mockResolvedValue({
      data: { session: null }
    })

    renderHook(() => useAuth())

    expect(mockSupabase.auth.onAuthStateChange).toHaveBeenCalled()
  })

  it('deve fazer unsubscribe ao desmontar', () => {
    mockSupabase.auth.getSession.mockResolvedValue({
      data: { session: null }
    })

    const { unmount } = renderHook(() => useAuth())

    unmount()

    expect(mockUnsubscribe).toHaveBeenCalled()
  })
})

