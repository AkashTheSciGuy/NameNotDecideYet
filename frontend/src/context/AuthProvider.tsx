import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'

import { AuthContext } from './AuthContext'
import { authApi } from '../api/auth'
import { TOKEN_KEY } from '../api/client'

import type {
  User,
  LoginCredentials,
  RegisterCredentials,
} from '../types/auth'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    let cancelled = false

    async function initializeAuth() {
      const token = sessionStorage.getItem(TOKEN_KEY)

      try {
        if (token) {
          const currentUser = await authApi.me()

          if (!cancelled) {
            setUser(currentUser)
          }
        }
      } catch {
        if (!cancelled) {
          sessionStorage.removeItem(TOKEN_KEY)
          setUser(null)
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false)
        }
      }
    }

    void initializeAuth()

    return () => {
      cancelled = true
    }
  }, [])

  async function login(data: LoginCredentials) {
    const response = await authApi.login(data)

    sessionStorage.setItem(TOKEN_KEY, response.access_token)

    try {
      const currentUser = await authApi.me()
      setUser(currentUser)
    } catch (error) {
      sessionStorage.removeItem(TOKEN_KEY)
      setUser(null)
      throw error
    }
  }

  async function register(data: RegisterCredentials) {
    return authApi.register(data)
  }

  function logout() {
    sessionStorage.removeItem(TOKEN_KEY)
    setUser(null)
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        isLoading,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
