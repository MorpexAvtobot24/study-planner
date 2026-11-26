import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { httpClient } from '../api/httpClient'
import type { AuthUser } from '../types/task'

interface LoginResponse extends AuthUser {
  accessToken: string
  refreshToken: string
}

interface AuthContextValue {
  user: AuthUser | null
  accessToken: string | null
  isAuthenticated: boolean
  login: (username: string, password: string) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)
const STORAGE_KEY = 'study_planner_auth'

interface StoredSession {
  user: AuthUser
  accessToken: string
}

function readStoredSession(): StoredSession | null {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as StoredSession
    if (parsed?.accessToken && parsed?.user) {
      httpClient.setAuthToken(parsed.accessToken)
      return parsed
    }
  } catch {
    sessionStorage.removeItem(STORAGE_KEY)
  }
  return null
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<StoredSession | null>(() => readStoredSession())

  useEffect(() => {
    httpClient.setAuthToken(session?.accessToken ?? null)
    if (session) {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(session))
    } else {
      sessionStorage.removeItem(STORAGE_KEY)
    }
  }, [session])

  async function login(username: string, password: string) {
    const data = await httpClient.request<LoginResponse>('/auth/login', {
      method: 'POST',
      body: { username, password, expiresInMins: 60 },
    })

    httpClient.setAuthToken(data.accessToken)

    const me = await httpClient.request<AuthUser>('/auth/me', {
      requiresAuth: true,
    })

    setSession({
      accessToken: data.accessToken,
      user: {
        id: me.id,
        username: me.username,
        email: me.email,
        firstName: me.firstName,
        lastName: me.lastName,
      },
    })
  }

  function logout() {
    httpClient.setAuthToken(null)
    setSession(null)
  }

  return (
    <AuthContext.Provider
      value={{
        user: session?.user ?? null,
        accessToken: session?.accessToken ?? null,
        isAuthenticated: Boolean(session?.accessToken),
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth має використовуватися всередині AuthProvider')
  return ctx
}