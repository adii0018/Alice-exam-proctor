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
  }, [])

  const normalizeUser = (u) => ({
    ...u,
    _id: u._id || u.id,
    id: u.id || u._id,
  })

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
    // Mock login for demo admin account
    if (email === 'adii@gmail.com' && password === 'adii001') {
      const mockUser = {
        _id: 'admin_demo_id',
        id: 'admin_demo_id',
        name: 'Adii Admin',
        email: 'adii@gmail.com',
        role: 'admin',
      }
      const mockToken = 'mock-admin-token-12345'

      localStorage.setItem('token', mockToken)
      localStorage.setItem('user', JSON.stringify(mockUser))
      api.defaults.headers.common['Authorization'] = `Bearer ${mockToken}`
      setUser(mockUser)
      return mockUser
    }

    const response = await api.post('/auth/login/', { email, password })
    const { token } = response.data
    const normalized = normalizeUser(response.data.user)
    localStorage.setItem('token', token)
    localStorage.setItem('user', JSON.stringify(normalized))
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`
    setUser(normalized)
    return normalized
  }

  const register = async (userData) => {
    const response = await api.post('/auth/register/', userData)
    const { token } = response.data
    const normalized = normalizeUser(response.data.user)
    localStorage.setItem('token', token)
    localStorage.setItem('user', JSON.stringify(normalized))
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`
    setUser(normalized)
    return normalized
  }

  const googleLogin = async (accessToken, role = 'student') => {
    const response = await api.post('/auth/google/', { credential: accessToken, role })
    const { token } = response.data
    const normalized = normalizeUser(response.data.user)
    localStorage.setItem('token', token)
    localStorage.setItem('user', JSON.stringify(normalized))
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`
    setUser(normalized)
    return normalized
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
    <AuthContext.Provider value={{ user, loading, login, register, googleLogin, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
