import { createContext, useContext, useState, useEffect } from 'react'
import api from '../utils/api'

const AuthContext = createContext(null)

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (token) {
      api.defaults.headers.common['Authorization'] = `Bearer ${token}`
      const storedUser = localStorage.getItem('user')
      if (storedUser) {
        try { setUser(JSON.parse(storedUser)) } catch { /* ignore */ }
      }
      fetchUser()
    } else {
      setLoading(false)
    }

    const handleStorageChange = (e) => {
      if (e.key !== 'token' && e.key !== 'user') return
      const nextToken = localStorage.getItem('token')
      const nextRawUser = localStorage.getItem('user')
      if (!nextToken || !nextRawUser) {
        delete api.defaults.headers.common['Authorization']
        setUser(null)
        return
      }
      api.defaults.headers.common['Authorization'] = `Bearer ${nextToken}`
      try {
        setUser(normalizeUser(JSON.parse(nextRawUser)))
      } catch {
        setUser(null)
      }
    }

    window.addEventListener('storage', handleStorageChange)
    return () => window.removeEventListener('storage', handleStorageChange)
  }, [])

  const normalizeUser = (u) => ({
    ...u,
    _id: u._id || u.id,
    id: u.id || u._id,
  })

  const persistSession = (token, rawUser) => {
    const normalized = normalizeUser(rawUser)
    localStorage.setItem('token', token)
    localStorage.setItem('user', JSON.stringify(normalized))
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`
    setUser(normalized)
    return normalized
  }

  const fetchUser = async () => {
    try {
      const response = await api.get('/auth/me/')
      const normalized = normalizeUser(response.data)
      setUser(normalized)
      localStorage.setItem('user', JSON.stringify(normalized))
    } catch (error) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      delete api.defaults.headers.common['Authorization']
      setUser(null)
    } finally {
      setLoading(false)
    }
  }

  const login = async (email, password) => {
    const response = await api.post('/auth/login/', { email, password })
    return persistSession(response.data.token, response.data.user)
  }

  const register = async (userData) => {
    const response = await api.post('/auth/register/', userData)
    return persistSession(response.data.token, response.data.user)
  }

  const googleLogin = async (accessToken, role = null) => {
    const payload = { credential: accessToken }
    if (role) payload.role = role
    const response = await api.post('/auth/google/', payload)

    if (response.data?.needs_role_selection) {
      return {
        needsRoleSelection: true,
        onboardingToken: response.data.onboarding_token,
        email: response.data.email,
        name: response.data.name,
        picture: response.data.picture,
      }
    }

    const normalized = persistSession(response.data.token, response.data.user)
    return { user: normalized }
  }

  const completeGoogleSignup = async (onboardingToken, role) => {
    const response = await api.post('/auth/google/complete/', {
      onboarding_token: onboardingToken,
      role,
    })
    return persistSession(response.data.token, response.data.user)
  }

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    delete api.defaults.headers.common['Authorization']
    setUser(null)
  }

  const updateUser = (updatedUserData) => {
    const normalized = normalizeUser(updatedUserData)
    setUser(normalized)
    localStorage.setItem('user', JSON.stringify(normalized))
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        googleLogin,
        completeGoogleSignup,
        logout,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
