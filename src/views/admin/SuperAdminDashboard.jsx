import { useState, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import {
  Users,
  FileText,
  GraduationCap,
  ShieldAlert,
  ArrowRight,
  RefreshCw,
  Download,
  Cpu,
  UserCheck,
  Activity,
} from 'lucide-react'
import toast from 'react-hot-toast'
import AdminLayout from '../../components/admin/AdminLayout'
import { useTheme } from '../../contexts/ThemeContext'
import { useAuth } from '../../contexts/AuthContext'
import { adminAPI } from '../../utils/api'

const formatTimeAgo = (iso) => {
  if (!iso) return 'Just now'
  const diffSec = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000))
  if (diffSec < 60) return `${diffSec}s ago`
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`
  return new Date(iso).toLocaleDateString('en-IN')
}

const SuperAdminDashboard = () => {
  const navigate = useNavigate()
  const { darkMode } = useTheme()
  const { user } = useAuth()

  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [refreshing, setRefreshing] = useState(false)

  const fetchStats = useCallback(async (isManual = false) => {
    if (isManual) setRefreshing(true)
    setError('')
    try {
      const res = await adminAPI.dashboardStats()
      setData(res.data)
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load live admin metrics')
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [])

  useEffect(() => {
    fetchStats(false)
  }, [fetchStats])

  const stats = data || {
    totalUsers: 0,
    totalStudents: 0,
    totalTeachers: 0,
    totalAdmins: 0,
    totalExams: 0,
    activeExams: 0,
    totalSubmissions: 0,
    totalViolations: 0,
    violationsToday: 0,
    examDistribution: { live: 0, completed: 0, scheduled: 0, stopped: 0 },
    recentActivity: [],
  }

  const dist = stats.examDistribution || { live: 0, completed: 0, scheduled: 0, stopped: 0 }
  const totalExamCount = Math.max(1, dist.live + dist.completed + dist.scheduled + dist.stopped)

  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'

  const downloadReport = () => {
    const rows = [
      ['Metric', 'Value'],
      ['Total Users', stats.totalUsers],
      ['Total Students', stats.totalStudents],
      ['Total Teachers', stats.totalTeachers],
      ['Total Exams', stats.totalExams],
      ['Active Live Exams', stats.activeExams],
      ['Total Submissions', stats.totalSubmissions],
      ['Total Violations', stats.totalViolations],
      ['Violations Today', stats.violationsToday],
      ['Generated At', new Date().toLocaleString()],
    ]
    const csv = rows.map((r) => r.join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `alice-admin-report-${Date.now()}.csv`
    a.click()
    URL.revokeObjectURL(url)
    toast.success('Report exported!')
  }

  const cardSurface = darkMode
    ? 'border-white/[0.12] bg-gradient-to-b from-[#17171b]/90 to-[#0a0a0c]/95 shadow-[0_18px_42px_rgba(0,0,0,0.68),inset_0_1px_0_0_rgba(255,255,255,0.13)]'
    : 'crystal-card-light'

  return (
    <AdminLayout title="Dashboard">
      <div className="space-y-6 md:space-y-7">
        {/* Error Banner */}
        {error && (
          <div
            className={`flex items-center justify-between gap-4 rounded-2xl border px-4 py-3 text-sm ${
              darkMode
                ? 'border-red-500/30 bg-red-500/10 text-red-300'
                : 'border-red-200 bg-red-50 text-red-700'
            }`}
          >
            <span>{error}</span>
            <button
              type="button"
              onClick={() => fetchStats(true)}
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

        {/* Hero Welcome Card (exact Student OS WelcomeCard aesthetic) */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className={`relative overflow-hidden rounded-[26px] border p-6 sm:p-7 backdrop-blur-2xl ${
            darkMode
              ? 'border-white/[0.13] bg-gradient-to-br from-[#19191e]/95 via-[#101013]/95 to-[#08080a]/95 text-white shadow-[0_22px_54px_rgba(0,0,0,0.75),inset_0_1px_0_0_rgba(255,255,255,0.15)]'
              : 'crystal-hero-light text-slate-900'
          }`}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-20 -right-16 h-72 w-72 rounded-full blur-3xl"
            style={{
              background: darkMode
                ? 'radial-gradient(circle, rgba(228,228,231,0.11) 0%, rgba(113,113,122,0.05) 52%, transparent 72%)'
                : 'radial-gradient(circle, rgba(10,132,255,0.16) 0%, rgba(52,199,89,0.08) 50%, transparent 72%)',
            }}
          />

          <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-xl space-y-4">
              <div
                className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold ${
                  darkMode
                    ? 'border-[#30d158]/30 bg-[#30d158]/10 text-[#30d158]'
                    : 'border-emerald-200 bg-emerald-50 text-emerald-700'
                }`}
              >
                <Cpu className="h-3.5 w-3.5" />
                <span>Admin Command Center · MongoDB Live</span>
                <span className="h-1.5 w-1.5 rounded-full bg-[#30d158] animate-pulse" />
              </div>

              <div>
                <h1 className="text-2xl font-bold tracking-tight sm:text-[32px] leading-tight">
                  <span className={darkMode ? 'text-zinc-300 font-semibold' : 'text-slate-600 font-semibold'}>
                    {greeting},{' '}
                  </span>
                  <span className={darkMode ? 'text-[#34d399]' : 'text-[#059669]'}>
                    {user?.name || 'Admin'}
                  </span>
                </h1>
                <p className={`mt-1.5 text-sm leading-relaxed ${darkMode ? 'text-zinc-400' : 'text-slate-600'}`}>
                  Manage real platform accounts, monitor live exams, and review proctoring alerts from one unified workspace.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => navigate('/admin/users')}
                  className="inline-flex items-center gap-2 rounded-full bg-gradient-to-b from-[#0a84ff] to-[#0066cc] px-5 py-2.5 text-xs sm:text-sm font-semibold text-white shadow-[0_6px_20px_rgba(10,132,255,0.35),inset_0_1px_0_rgba(255,255,255,0.25)] transition-all hover:brightness-110 active:scale-95 cursor-pointer"
                >
                  <span>Manage Users</span>
                  <ArrowRight className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={() => navigate('/admin/exams')}
                  className={`inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-xs sm:text-sm font-semibold transition-all active:scale-95 cursor-pointer ${
                    darkMode
                      ? 'border-white/[0.12] bg-white/[0.06] text-zinc-100 hover:bg-white/[0.12]'
                      : 'border-black/[0.08] bg-black/[0.04] text-slate-800 hover:bg-black/[0.08]'
                  }`}
                >
                  <FileText className="h-4 w-4" />
                  <span>Monitor Exams</span>
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 lg:flex-col lg:items-end">
              <button
                type="button"
                onClick={() => fetchStats(true)}
                disabled={refreshing}
                className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition-all cursor-pointer disabled:opacity-60 ${
                  darkMode
                    ? 'border-white/[0.12] bg-white/[0.05] text-zinc-200 hover:bg-white/[0.1]'
                    : 'border-black/[0.08] bg-black/[0.04] text-slate-700 hover:bg-black/[0.08]'
                }`}
              >
                <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
                <span>Refresh</span>
              </button>

              <button
                type="button"
                onClick={downloadReport}
                className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition-all cursor-pointer ${
                  darkMode
                    ? 'border-white/[0.12] bg-white/[0.05] text-zinc-200 hover:bg-white/[0.1]'
                    : 'border-black/[0.08] bg-black/[0.04] text-slate-700 hover:bg-black/[0.08]'
                }`}
              >
                <Download className="h-3.5 w-3.5" />
                <span>Export CSV</span>
              </button>
            </div>
          </div>
        </motion.section>

        {/* 4 Metric Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              title: 'Total Users',
              value: stats.totalUsers,
              sub: `${stats.totalAdmins} admin${stats.totalAdmins === 1 ? '' : 's'}`,
              icon: Users,
              accent: darkMode ? 'text-[#34d399] bg-emerald-500/15 border-emerald-400/25' : 'text-emerald-700 bg-emerald-50 border-emerald-200',
              link: '/admin/users',
            },
            {
              title: 'Students',
              value: stats.totalStudents,
              sub: `${stats.totalSubmissions} exam submissions`,
              icon: GraduationCap,
              accent: darkMode ? 'text-[#0a84ff] bg-[#0a84ff]/15 border-[#0a84ff]/25' : 'text-blue-700 bg-blue-50 border-blue-200',
              link: '/admin/users',
            },
            {
              title: 'Teachers',
              value: stats.totalTeachers,
              sub: `${stats.totalExams} total exams`,
              icon: UserCheck,
              accent: darkMode ? 'text-purple-400 bg-purple-500/15 border-purple-400/25' : 'text-purple-700 bg-purple-50 border-purple-200',
              link: '/admin/users',
            },
            {
              title: 'Active Exams',
              value: stats.activeExams,
              sub: `${stats.violationsToday} violations today`,
              icon: ShieldAlert,
              accent: darkMode ? 'text-amber-300 bg-amber-500/15 border-amber-400/25' : 'text-amber-700 bg-amber-50 border-amber-200',
              link: '/admin/exams',
            },
          ].map((stat, idx) => {
            const Icon = stat.icon
            return (
              <motion.button
                key={stat.title}
                type="button"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: idx * 0.05 }}
                onClick={() => navigate(stat.link)}
                className={`group flex flex-col justify-between rounded-[24px] border p-5 text-left backdrop-blur-2xl transition-all duration-200 hover:-translate-y-0.5 cursor-pointer ${cardSurface}`}
              >
                <div className="flex items-center justify-between gap-3">
                  <span className={`text-xs font-semibold uppercase tracking-wider ${darkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
                    {stat.title}
                  </span>
                  <span className={`flex h-9 w-9 items-center justify-center rounded-xl border ${stat.accent}`}>
                    <Icon className="h-4 w-4" />
                  </span>
                </div>
                <div className="mt-4">
                  <div className={`text-3xl font-bold tracking-tight tabular-nums ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                    {loading && !data ? '—' : Number(stat.value || 0).toLocaleString()}
                  </div>
                  <p className={`mt-1 text-xs ${darkMode ? 'text-zinc-400' : 'text-slate-500'}`}>{stat.sub}</p>
                </div>
              </motion.button>
            )
          })}
        </div>

        {/* Lower Split: Exam Distribution + Live Activity */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-7">
          {/* Exam Distribution */}
          <motion.section
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.12 }}
            className={`lg:col-span-7 rounded-[24px] border p-5 sm:p-6 backdrop-blur-2xl ${cardSurface}`}
          >
            <div className="mb-5 flex items-center justify-between gap-4">
              <div>
                <h3 className={`text-base font-bold tracking-tight ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                  Exam Status Matrix
                </h3>
                <p className={`text-xs ${darkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
                  Live breakdown across all quizzes in MongoDB
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate('/admin/exams')}
                className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold text-[#0a84ff] hover:bg-[#0a84ff]/10 transition-colors cursor-pointer"
              >
                <span>All Exams</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { label: 'Live', count: dist.live, color: '#30d158' },
                { label: 'Draft', count: dist.scheduled, color: '#0a84ff' },
                { label: 'Completed', count: dist.completed, color: '#a1a1aa' },
                { label: 'Stopped', count: dist.stopped, color: '#ff453a' },
              ].map((item) => (
                <div
                  key={item.label}
                  onClick={() => navigate('/admin/exams')}
                  className={`rounded-[18px] border p-4 text-center transition-colors cursor-pointer ${
                    darkMode
                      ? 'border-white/[0.08] bg-white/[0.03] hover:bg-white/[0.06]'
                      : 'border-black/[0.06] bg-white hover:bg-slate-50'
                  }`}
                >
                  <div className="text-2xl font-bold tabular-nums" style={{ color: item.color }}>
                    {item.count}
                  </div>
                  <div className={`mt-1 text-[11px] font-semibold uppercase tracking-wider ${darkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
                    {item.label}
                  </div>
                </div>
              ))}
            </div>

            {/* Proportional Bar */}
            <div className={`mt-5 h-3 w-full overflow-hidden rounded-full flex ${darkMode ? 'bg-white/[0.06]' : 'bg-slate-200'}`}>
              {[
                { label: 'Live', count: dist.live, color: '#30d158' },
                { label: 'Draft', count: dist.scheduled, color: '#0a84ff' },
                { label: 'Completed', count: dist.completed, color: '#a1a1aa' },
                { label: 'Stopped', count: dist.stopped, color: '#ff453a' },
              ].map((seg) =>
                seg.count > 0 ? (
                  <div
                    key={seg.label}
                    title={`${seg.label}: ${seg.count}`}
                    style={{ width: `${(seg.count / totalExamCount) * 100}%`, backgroundColor: seg.color }}
                    className="h-full transition-all duration-500"
                  />
                ) : null
              )}
            </div>

            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div
                className={`flex items-center justify-between rounded-[16px] border px-4 py-3 ${
                  darkMode ? 'border-white/[0.07] bg-white/[0.03]' : 'border-black/[0.05] bg-slate-50/70'
                }`}
              >
                <span className={`text-xs font-medium ${darkMode ? 'text-zinc-400' : 'text-slate-600'}`}>
                  Total Proctoring Alerts
                </span>
                <span className={`text-sm font-bold tabular-nums ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                  {stats.totalViolations}
                </span>
              </div>
              <div
                className={`flex items-center justify-between rounded-[16px] border px-4 py-3 ${
                  darkMode ? 'border-white/[0.07] bg-white/[0.03]' : 'border-black/[0.05] bg-slate-50/70'
                }`}
              >
                <span className={`text-xs font-medium ${darkMode ? 'text-zinc-400' : 'text-slate-600'}`}>
                  Total Quiz Submissions
                </span>
                <span className={`text-sm font-bold tabular-nums ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                  {stats.totalSubmissions}
                </span>
              </div>
            </div>
          </motion.section>

          {/* Real Activity Stream */}
          <motion.section
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.16 }}
            className={`lg:col-span-5 rounded-[24px] border p-5 sm:p-6 backdrop-blur-2xl ${cardSurface}`}
          >
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className={`text-base font-bold tracking-tight ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                  Recent Activity
                </h3>
                <p className={`text-xs ${darkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
                  Latest registrations, submissions &amp; alerts
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#30d158]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#30d158]">
                <Activity className="h-3 w-3" />
                Live
              </span>
            </div>

            {stats.recentActivity?.length === 0 ? (
              <div
                className={`flex flex-col items-center justify-center rounded-[18px] border border-dashed py-12 text-center ${
                  darkMode ? 'border-white/15 bg-white/[0.02]' : 'border-black/10 bg-black/[0.02]'
                }`}
              >
                <p className={`text-sm font-semibold ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                  No recent activity yet
                </p>
                <p className={`mt-1 text-xs ${darkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
                  Platform events will appear here automatically.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {stats.recentActivity.map((act) => {
                  const dotColor =
                    act.type === 'alert' ? '#ff453a' : act.type === 'exam' ? '#0a84ff' : '#30d158'
                  return (
                    <div
                      key={act.id}
                      className={`flex items-start gap-3 rounded-[16px] border px-3.5 py-3 transition-colors ${
                        darkMode
                          ? 'border-white/[0.07] bg-white/[0.03]'
                          : 'border-black/[0.05] bg-white'
                      }`}
                    >
                      <span
                        className="mt-1.5 h-2 w-2 shrink-0 rounded-full"
                        style={{ backgroundColor: dotColor }}
                      />
                      <div className="min-w-0 flex-1">
                        <p className={`truncate text-xs font-semibold ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                          {act.title}
                        </p>
                        <p className={`mt-0.5 text-[11px] ${darkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
                          {act.author} · {formatTimeAgo(act.timestamp)}
                        </p>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </motion.section>
        </div>
      </div>
    </AdminLayout>
  )
}

export default SuperAdminDashboard
