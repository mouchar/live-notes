/**
 * Authentication context and provider.
 */

import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react'
import { api, ApiError } from '../services/api'

/**
 * User type from API.
 */
export interface User {
  id: number
  email: string
  display_name: string
  auth_provider: 'github' | 'google' | 'email'
  created_at: string
}

/**
 * Auth context state and methods.
 */
interface AuthContextType {
  user: User | null
  isLoading: boolean
  isAuthenticated: boolean
  login: (email: string, password: string) => Promise<void>
  register: (email: string, displayName: string, password: string) => Promise<void>
  logout: () => Promise<void>
  refreshUser: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | null>(null)

/**
 * Hook to access auth context.
 */
export function useAuth(): AuthContextType {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

interface AuthProviderProps {
  children: ReactNode
}

/**
 * Auth provider component.
 */
export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  const refreshUser = useCallback(async () => {
    try {
      const userData = await api.get<User>('/auth/me')
      setUser(userData)
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        setUser(null)
      } else {
        console.error('Failed to fetch user:', error)
      }
    }
  }, [])

  useEffect(() => {
    const initAuth = async () => {
      await refreshUser()
      setIsLoading(false)
    }
    initAuth()
  }, [refreshUser])

  const login = async (email: string, password: string) => {
    const params = new URLSearchParams()
    params.append('username', email)
    params.append('password', password)
    const userData = await api.postForm<User>('/auth/login', params)
    setUser(userData)
  }

  const register = async (email: string, displayName: string, password: string) => {
    const userData = await api.post<User>('/auth/register', {
      email,
      display_name: displayName,
      password,
    })
    setUser(userData)
  }

  const logout = async () => {
    await api.post('/auth/logout')
    setUser(null)
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: !!user,
        login,
        register,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
