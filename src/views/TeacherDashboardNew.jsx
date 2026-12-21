import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AlertCircle, Award, FileText, RefreshCw, ShieldAlert, Users } from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuth } from '../contexts/AuthContext'
import { useTheme } from '../contexts/ThemeContext'
import api, { flagAPI, quizAPI } from '../utils/api'
import TeacherLayout from '../components/teacher/TeacherLayout'
import TeacherWelcomeCard from '../components/teacher/TeacherWelcomeCard'
import StatCard from '../components/teacher/StatCard'
import ExamTable from '../components/teacher/ExamTable'
import LiveMonitorCard from '../components/teacher/LiveMonitorCard'
import PerformanceChart from '../components/teacher/PerformanceChart'
import ViolationsTable from '../components/teacher/ViolationsTable'

export default function TeacherDashboardNew() {
  const { user } = useAuth()
  const { darkMode } = useTheme()
  const navigate = useNavigate()

  const [quizzes, setQuizzes] = useState([])
  const [flags, setFlags] = useState([])
  const [stats, setStats] = useState({
    activeExams: 0,
    totalExams: 0,
    totalStudents: 0,
    violations: 0,
    avgScore: 0,
    totalSubmissions: 0,
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchDashboardData = useCallback(async () => {
    try {
      setError('')
      const [quizzesRes, flagsRes, statsRes] = await Promise.all([
        quizAPI.getAll().catch(() => ({ data: [] })),
        flagAPI.getAll().catch(() => ({ data: [] })),
        api.get('/teacher/dashboard-stats/').catch(() => ({ data: {} })),
      ])

      const quizList = Array.isArray(quizzesRes.data) ? quizzesRes.data : []
      const flagList = Array.isArray(flagsRes.data) ? flagsRes.data : []
      const backendStats = statsRes.data || {}

      const activeExamsCount = quizList.filter((q) => Boolean(q.is_active)).length
      const unresolvedFlags = flagList.filter(
        (f) => String(f.status || 'pending').toLowerCase() !== 'resolved'
      ).length

      setQuizzes(quizList)
      setFlags(flagList)
      setStats({
        activeExams: activeExamsCount,
        totalExams: quizList.length,
        totalStudents: backendStats.total_students ?? 0,
        violations: unresolvedFlags,
        avgScore: Math.round(backendStats.average_score ?? backendStats.avg_score ?? 0),
        totalSubmissions: backendStats.total_submissions ?? 0,
      })
    } catch (err) {
      setError(err.response?.data?.error || 'Could not load dashboard metrics.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchDashboardData()
  }, [fetchDashboardData])

  const handleExamAction = async (action, exam) => {
    if (action === 'create') {
      navigate('/teacher/exams?create=1')
      return
    }
    if (action === 'edit' && exam) {
      navigate(`/teacher/exams?edit=${exam.id}`)
      return
    }
    if (action === 'results' && exam) {
      navigate(`/teacher/results?exam=${exam.id}`)
      return
    }
    if (action === 'toggle' && exam) {
      try {
        await quizAPI.toggleActive(exam.id)
        toast.success(exam.is_active !== false ? 'Exam paused' : 'Exam activated')
        fetchDashboardData()
      } catch {
        toast.error('Failed to update exam status')
      }
      return
    }
    if (action === 'delete' && exam) {
      try {
        await quizAPI.delete(exam.id)
        toast.success('Exam deleted')
        fetchDashboardData()
      } catch {
        toast.error('Failed to delete exam')
      }
    }
  }

  return (
    <TeacherLayout unreadNotifications={stats.violations}>
      <div className="space-y-6">
        {error && (
          <div
            className={`flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-sm ${
              darkMode
                ? 'border-rose-500/25 bg-rose-500/12 text-rose-200'
                : 'border-rose-200 bg-rose-50 text-rose-700'
            }`}
          >
            <span className="inline-flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              {error}
            </span>
            <button
              type="button"
              onClick={fetchDashboardData}
              className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/20 px-3 py-1 text-xs font-semibold hover:bg-rose-500/30"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Retry
            </button>
          </div>
        )}

        <TeacherWelcomeCard
          teacherName={user?.name || 'Teacher'}
          onCreateExam={() => navigate('/teacher/exams?create=1')}
          onOpenResults={() => navigate('/teacher/results')}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <StatCard
            icon={FileText}
            label="Active Exams"
            value={stats.activeExams}
            change={`${stats.totalExams} total`}
            trend="up"
            color="emerald"
            loading={loading}
          />
          <StatCard
            icon={Users}
            label="Total Students"
            value={stats.totalStudents}
            change={`${stats.totalSubmissions} attempts`}
            trend="neutral"
            color="blue"
            loading={loading}
          />
          <StatCard
            icon={ShieldAlert}
            label="Open Alerts"
            value={stats.violations}
            change={stats.violations > 0 ? 'Needs review' : 'All clear'}
            trend={stats.violations > 0 ? 'down' : 'up'}
            color="rose"
            loading={loading}
          />
          <StatCard
            icon={Award}
            label="Average Score"
            value={`${stats.avgScore}%`}
            change="Across submissions"
            trend="up"
            color="amber"
            loading={loading}
          />
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <div className="xl:col-span-2 space-y-6">
            <ExamTable
              exams={quizzes}
              loading={loading}
              onAction={handleExamAction}
              headerLinkLabel="Manage All"
              onHeaderLinkClick={() => navigate('/teacher/exams')}
            />
            <ViolationsTable violations={flags} />
          </div>

          <div className="space-y-6">
            <LiveMonitorCard activeExams={quizzes} flaggedCount={stats.violations} />
            <PerformanceChart quizzes={quizzes} stats={stats} />
          </div>
        </div>
      </div>
    </TeacherLayout>
  )
}
