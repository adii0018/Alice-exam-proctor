import { createContext, useContext, useState, useCallback, useRef, useEffect } from 'react'
import { studentAPI } from '../utils/api'
import { useAuth } from './AuthContext'

const StudentDataContext = createContext(null)

const CACHE_TTL_MS = 60_000

export const StudentDataProvider = ({ children }) => {
  const { user } = useAuth()
  const [dashboard, setDashboard] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const lastFetchedAtRef = useRef(0)
  const inflightRef = useRef(null)
  const userId = user?.id || user?._id || null

  // Reset cached student data whenever the active user changes or logs out
  useEffect(() => {
    setDashboard(null)
    setError(null)
    setLoading(false)
    lastFetchedAtRef.current = 0
    inflightRef.current = null
  }, [userId])

  const ensureDashboard = useCallback(
    async ({ force = false } = {}) => {
      if (!userId || user?.role !== 'student') return null

      const isFresh = dashboard && Date.now() - lastFetchedAtRef.current < CACHE_TTL_MS
      if (!force && isFresh) return dashboard

      if (inflightRef.current) return inflightRef.current

      if (!dashboard) setLoading(true)
      setError(null)

      const req = studentAPI
        .dashboard()
        .then((res) => {
          const data = res.data || null
          setDashboard(data)
          lastFetchedAtRef.current = Date.now()
          return data
        })
        .catch((err) => {
          setError(err)
          return null
        })
        .finally(() => {
          setLoading(false)
          inflightRef.current = null
        })

      inflightRef.current = req
      return req
    },
    [userId, user?.role, dashboard]
  )

  return (
    <StudentDataContext.Provider
      value={{
        dashboard,
        loading,
        error,
        ensureDashboard,
        refreshDashboard: () => ensureDashboard({ force: true }),
      }}
    >
      {children}
    </StudentDataContext.Provider>
  )
}

export const useStudentData = () => {
  const ctx = useContext(StudentDataContext)
  if (!ctx) throw new Error('useStudentData must be used inside StudentDataProvider')
  return ctx
}
