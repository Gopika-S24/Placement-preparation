import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react'
import { AuthContext } from './useAuth'
import {
  clearStoredToken,
  fetchCurrentUser,
  getStoredToken,
  loginUser,
  logoutUser,
  normalizeApiError,
  registerUnauthorizedHandler,
  registerUser,
  setStoredToken,
} from '../services/api'

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => getStoredToken())
  const [user, setUser] = useState(null)
  const [profileCompleted, setProfileCompleted] = useState(null)
  const [isInitializing, setIsInitializing] = useState(() => Boolean(getStoredToken()))

  const clearSession = useCallback(() => {
    clearStoredToken()
    setToken(null)
    setUser(null)
    setProfileCompleted(null)
  }, [])

  useEffect(() => {
    return registerUnauthorizedHandler(() => {
      clearSession()
    })
  }, [clearSession])

  const refreshUser = useCallback(async () => {
    const activeToken = getStoredToken()
    if (!activeToken) {
      clearSession()
      return null
    }

    const { user: fetchedUser, profileCompleted: fetchedStatus } =
      await fetchCurrentUser()
    setUser(fetchedUser)
    setProfileCompleted(fetchedStatus)
    return { user: fetchedUser, profileCompleted: fetchedStatus }
  }, [clearSession])

  useEffect(() => {
    let cancelled = false

    async function hydrateSession() {
      const existingToken = getStoredToken()
      if (!existingToken) {
        if (!cancelled) setIsInitializing(false)
        return
      }

      try {
        const { user: fetchedUser, profileCompleted: fetchedStatus } =
          await fetchCurrentUser()
        if (!cancelled) {
          setToken(existingToken)
          setUser(fetchedUser)
          setProfileCompleted(fetchedStatus)
        }
      } catch (err) {
        const normalized = normalizeApiError(err)
        // Clear invalid/expired tokens; also clear if session cannot be verified
        if (!cancelled) {
          clearSession()
          if (normalized.isNetworkError) {
            // Token cannot be verified while backend is offline
            clearStoredToken()
          }
        }
      } finally {
        if (!cancelled) {
          setIsInitializing(false)
        }
      }
    }

    hydrateSession()

    return () => {
      cancelled = true
    }
  }, [clearSession])

  const register = useCallback(async ({ username, password }) => {
    return registerUser({ username, password })
  }, [])

  const login = useCallback(
    async ({ username, password }) => {
      const result = await loginUser({ username, password })
      setStoredToken(result.token)
      setToken(result.token)

      let resolvedUser = result.user
      let resolvedProfileCompleted = result.profileCompleted

      // If /api/auth/login did not return user details or profile completion status,
      // query GET /api/auth/me using the newly issued JWT.
      if (!resolvedUser || resolvedProfileCompleted === null) {
        try {
          const meResult = await fetchCurrentUser()
          resolvedUser = meResult.user ?? resolvedUser
          if (meResult.profileCompleted !== null) {
            resolvedProfileCompleted = meResult.profileCompleted
          }
        } catch {
          // Keep login token & extracted user if /me isn't available yet,
          // and let downstream route logic handle null profileCompleted safely.
        }
      }

      setUser(resolvedUser)
      setProfileCompleted(resolvedProfileCompleted)

      return {
        token: result.token,
        user: resolvedUser,
        profileCompleted: resolvedProfileCompleted,
        message: result.message,
      }
    },
    [],
  )

  const logout = useCallback(async () => {
    try {
      if (getStoredToken()) {
        await logoutUser()
      }
    } finally {
      clearSession()
    }
  }, [clearSession])

  const value = useMemo(
    () => ({
      token,
      user,
      profileCompleted,
      isAuthenticated: Boolean(token),
      isInitializing,
      register,
      login,
      logout,
      refreshUser,
      clearSession,
    }),
    [
      token,
      user,
      profileCompleted,
      isInitializing,
      register,
      login,
      logout,
      refreshUser,
      clearSession,
    ],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
