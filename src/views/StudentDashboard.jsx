import { useEffect } from 'react'
import { motion } from 'framer-motion'
import { RefreshCw } from 'lucide-react'
import DashboardLayout from '../components/student/DashboardLayout'
import WelcomeCard from '../components/student/WelcomeCard'
import UpcomingExams from '../components/student/UpcomingExams'
import RecentResults from '../components/student/RecentResults'
import PerformanceSummary from '../components/student/PerformanceSummary'
import { useTheme } from '../contexts/ThemeContext'
import { useStudentData } from '../contexts/StudentDataContext'

const StudentDashboard = () => {
  const { darkMode } = useTheme()
  const { dashboard, loading, error, ensureDashboard, refreshDashboard } = useStudentData()

  useEffect(() => {
    ensureDashboard()
  }, [ensureDashboard])

  return (
    <DashboardLayout title="Dashboard">
      <div className="space-y-6 md:space-y-7">
        {/* Error Banner with Retry */}
        {error && !dashboard && (
          <div
            className={`flex items-center justify-between gap-4 rounded-2xl border px-4 py-3 text-sm ${
              darkMode
                ? 'border-red-500/30 bg-red-500/10 text-red-300'
                : 'border-red-200 bg-red-50 text-red-700'
            }`}
          >
            <span>Failed to load live dashboard metrics. Showing cached or empty view.</span>
            <button
              type="button"
              onClick={refreshDashboard}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                darkMode
                  ? 'bg-red-500/20 hover:bg-red-500/30 text-red-200'
                  : 'bg-red-100 hover:bg-red-200 text-red-800'
              }`}
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Retry
            </button>
          </div>
        )}

        {/* Welcome Hero */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
          <WelcomeCard stats={dashboard?.stats || null} loading={loading && !dashboard} />
        </motion.div>

        {/* Upcoming Exams & Recent Results */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-7">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.08 }}
            className="lg:col-span-8"
          >
            <UpcomingExams exams={dashboard?.available_exams || []} loading={loading && !dashboard} />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.14 }}
            className="lg:col-span-4"
          >
            <RecentResults results={dashboard?.attempted_exams || []} />
          </motion.div>
        </div>

        {/* Performance Summary */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.18 }}
        >
          <PerformanceSummary
            dashboardStats={dashboard?.stats || null}
            activityScores={dashboard?.stats?.activity_scores_last_7_days || []}
          />
        </motion.div>
      </div>
    </DashboardLayout>
  )
}

export default StudentDashboard
