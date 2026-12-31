import { createContext, useContext, useEffect, useState, type ReactNode } from "react"
import {
  completeOnboarding as completeOnboardingRequest,
  fetchMe,
  login as loginRequest,
  logout as logoutRequest,
  register as registerRequest,
  updateAccount as updateAccountRequest,
  type AuthUser,
  type LoginInput,
  type RegisterInput,
  type UpdateAccountInput,
} from "./authApi"

interface AuthValue {
  user: AuthUser | null
  loading: boolean
  login: (input: LoginInput) => Promise<AuthUser>
  register: (input: RegisterInput) => Promise<AuthUser>
  updateAccount: (input: UpdateAccountInput) => Promise<AuthUser>
  completeOnboarding: (username: string) => Promise<AuthUser>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false

    fetchMe()
      .then((me) => {
        if (!cancelled) setUser(me)
      })
      .catch(() => {
        if (!cancelled) setUser(null)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [])

  async function login(input: LoginInput) {
    const me = await loginRequest(input)
    setUser(me)
    return me
  }

  async function register(input: RegisterInput) {
    const me = await registerRequest(input)
    setUser(me)
    return me
  }

  async function updateAccount(input: UpdateAccountInput) {
    const me = await updateAccountRequest(input)
    setUser(me)
    return me
  }

  async function completeOnboarding(username: string) {
    const me = await completeOnboardingRequest({ username })
    setUser(me)
    return me
  }

  async function logout() {
    try {
      await logoutRequest()
    } finally {
      setUser(null)
    }
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        updateAccount,
        completeOnboarding,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const value = useContext(AuthContext)
  if (!value) throw new Error("useAuth must be used inside AuthProvider")
  return value
}
