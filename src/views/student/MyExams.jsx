import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Calendar, Clock, CheckCircle2, Play, FileText, Search, KeyRound } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import DashboardLayout from '../../components/student/DashboardLayout'
import { useTheme } from '../../contexts/ThemeContext'
import { useStudentData } from '../../contexts/StudentDataContext'

const MyExams = () => {
  const navigate = useNavigate()
  const { darkMode } = useTheme()
  const [filter, setFilter] = useState('all')
  const [search, setSearch] = useState('')
  const { dashboard, loading, error, ensureDashboard } = useStudentData()

  useEffect(() => {
    ensureDashboard()
  }, [ensureDashboard])

  const attempted = dashboard?.attempted_exams || []
  const available = dashboard?.available_exams || []

  const attemptedMapped = attempted.map((s) => ({
    id: s.quiz_id,
    title: s.quiz_title,
    subject: s.teacher_name || 'Instructor',
    date: s.submitted_at,
    duration: typeof s.quiz_duration === 'number' ? `${s.quiz_duration} min` : '—',
    status: 'completed',
    score: typeof s.score_percentage === 'number' ? s.score_percentage : null,
    totalQuestions: typeof s.questions_count === 'number' ? s.questions_count : 0,
  }))

  const availableMapped = available.map((q) => ({
    id: q.quiz_id,
    title: q.quiz_title,
    subject: q.teacher_name || 'Instructor',
    date: null,
    duration: typeof q.quiz_duration === 'number' ? `${q.quiz_duration} min` : '—',
    status: 'upcoming',
    score: null,
    totalQuestions: q.questions_count || 0,
    code: q.quiz_code,
  }))

  const allMapped = [...availableMapped, ...attemptedMapped]
  const baseList =
    filter === 'completed' ? attemptedMapped : filter === 'upcoming' ? availableMapped : allMapped

  const filteredExams = search.trim()
    ? baseList.filter(
        (ex) =>
          (ex.title || '').toLowerCase().includes(search.trim().toLowerCase()) ||
          (ex.subject || '').toLowerCase().includes(search.trim().toLowerCase())
      )
    : baseList

  const tabs = [
    { key: 'all', label: 'All Exams', count: allMapped.length },
    { key: 'upcoming', label: 'Upcoming', count: availableMapped.length },
    { key: 'completed', label: 'Completed', count: attemptedMapped.length },
  ]

  return (
    <DashboardLayout title="My Exams">
      <div className="space-y-6">
        {/* Controls Row: iOS Segmented Control + Search */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div
            className={`inline-flex rounded-2xl border p-1 backdrop-blur-xl ${
              darkMode
                ? 'border-white/[0.1] bg-white/[0.05]'
                : 'border-black/[0.06] bg-black/[0.04]'
            }`}
          >
            {tabs.map((tab) => {
              const active = filter === tab.key
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setFilter(tab.key)}
                  className={`relative z-10 flex items-center gap-1.5 rounded-[14px] px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                    active
                      ? darkMode
                        ? 'text-white'
                        : 'text-slate-950'
                      : darkMode
                      ? 'text-zinc-400 hover:text-zinc-200'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="myExamsSegPill"
                      transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                      className={`absolute inset-0 -z-10 rounded-[14px] ${
                        darkMode
                          ? 'bg-white/[0.14] shadow-[0_2px_10px_rgba(0,0,0,0.35),inset_0_1px_0_rgba(255,255,255,0.16)]'
                          : 'bg-white shadow-sm'
                      }`}
                    />
                  )}
                  <span>{tab.label}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums ${
                      active
                        ? darkMode
                          ? 'bg-white/15 text-white'
                          : 'bg-slate-900/10 text-slate-900'
                        : darkMode
                        ? 'bg-white/[0.06] text-zinc-400'
                        : 'bg-black/[0.05] text-slate-600'
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              )
            })}
          </div>

          <div className="relative w-full sm:w-64">
            <Search
              className={`pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 ${
                darkMode ? 'text-zinc-400' : 'text-slate-400'
              }`}
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search exams..."
              className={`w-full rounded-2xl border py-2.5 pl-10 pr-4 text-xs sm:text-sm outline-none backdrop-blur-xl transition-all ${
                darkMode
                  ? 'border-white/[0.1] bg-white/[0.05] text-white placeholder:text-zinc-500 focus:border-[#0a84ff]/70 focus:bg-white/[0.08]'
                  : 'border-black/[0.06] bg-white/80 text-slate-900 placeholder:text-slate-400 focus:border-[#0a84ff]'
              }`}
            />
          </div>
        </div>

        {/* Loading Skeleton */}
        {loading && !dashboard && (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className={`h-52 animate-pulse rounded-[24px] border ${
                  darkMode ? 'border-white/[0.08] bg-white/[0.04]' : 'border-black/[0.06] bg-white/70'
                }`}
              />
            ))}
          </div>
        )}

        {/* Error */}
        {!loading && error && !dashboard && (
          <div
            className={`rounded-[22px] border p-6 text-center text-sm ${
              darkMode
                ? 'border-[#ff453a]/30 bg-[#ff453a]/10 text-[#ff6961]'
                : 'border-red-200 bg-red-50 text-red-700'
            }`}
          >
            Failed to load your exams. Please refresh the page.
          </div>
        )}

        {/* Exams Grid */}
        {(!loading || dashboard) && !(error && !dashboard) && filteredExams.length > 0 && (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredExams.map((exam, index) => {
              const isCompleted = exam.status === 'completed'
              return (
                <motion.div
                  key={`${exam.status}-${exam.id}-${index}`}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: Math.min(index * 0.04, 0.25) }}
                  className={`flex flex-col justify-between rounded-[24px] border p-5 backdrop-blur-2xl transition-all duration-200 hover:-translate-y-0.5 ${
                    darkMode
                      ? 'border-white/[0.12] bg-gradient-to-b from-[#17171b]/90 to-[#0a0a0c]/95 shadow-[0_18px_42px_rgba(0,0,0,0.68),inset_0_1px_0_0_rgba(255,255,255,0.13)] hover:border-white/25'
                      : 'border-black/[0.06] bg-white/80 shadow-[0_10px_28px_rgba(15,23,42,0.05)] hover:border-[#0a84ff]/40'
                  }`}
                >
                  <div>
                    <div className="mb-4 flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className={`truncate text-base font-bold ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                          {exam.title}
                        </h3>
                        <p className={`mt-0.5 truncate text-xs ${darkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
                          {exam.subject}
                        </p>
                      </div>
                      <span
                        className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                          isCompleted
                            ? darkMode
                              ? 'border-white/15 bg-white/[0.08] text-zinc-200'
                              : 'border-black/[0.06] bg-slate-100 text-slate-700'
                            : darkMode
                            ? 'border-[#30d158]/30 bg-[#30d158]/15 text-[#30d158]'
                            : 'border-emerald-200 bg-emerald-50 text-emerald-700'
                        }`}
                      >
                        {isCompleted ? 'Completed' : 'Upcoming'}
                      </span>
                    </div>

                    <div className={`mb-4 space-y-2 text-xs ${darkMode ? 'text-zinc-400' : 'text-slate-600'}`}>
                      <div className="flex items-center gap-2">
                        <Calendar className="h-3.5 w-3.5 shrink-0 text-[#0a84ff]" />
                        <span>
                          {exam.date
                            ? new Date(exam.date).toLocaleDateString('en-US', {
                                month: 'short',
                                day: 'numeric',
                                year: 'numeric',
                              })
                            : 'Available anytime'}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="h-3.5 w-3.5 shrink-0 text-[#ff9f0a]" />
                        <span>{exam.duration}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <FileText className="h-3.5 w-3.5 shrink-0 text-[#bf5af2]" />
                        <span>{exam.totalQuestions} Questions</span>
                      </div>
                    </div>

                    {isCompleted && exam.score !== null && (
                      <div
                        className={`mb-4 rounded-[16px] border p-3 ${
                          darkMode
                            ? 'border-white/[0.08] bg-white/[0.04]'
                            : 'border-black/[0.05] bg-black/[0.02]'
                        }`}
                      >
                        <div className="flex items-center justify-between text-xs">
                          <span className={darkMode ? 'text-zinc-400' : 'text-slate-600'}>Score</span>
                          <span className="font-bold tabular-nums text-[#30d158]">
                            {Number(exam.score).toFixed(1)}%
                          </span>
                        </div>
                        <div
                          className={`mt-2 h-1.5 w-full overflow-hidden rounded-full ${
                            darkMode ? 'bg-white/10' : 'bg-slate-200'
                          }`}
                        >
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-[#0a84ff] to-[#30d158]"
                            style={{ width: `${Math.min(100, Math.max(0, Number(exam.score)))}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  {exam.status === 'upcoming' ? (
                    <button
                      type="button"
                      onClick={() => navigate(`/student/exam/${exam.id}`)}
                      className="flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-b from-[#0a84ff] to-[#0066cc] py-2.5 text-xs font-semibold text-white shadow-[0_4px_14px_rgba(10,132,255,0.3)] transition-all hover:brightness-110 active:scale-[0.98] cursor-pointer"
                    >
                      <Play className="h-3.5 w-3.5" />
                      <span>Join Now</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => navigate(`/student/exam/${exam.id}/result`)}
                      className={`flex w-full items-center justify-center gap-2 rounded-full border py-2.5 text-xs font-semibold transition-all active:scale-[0.98] cursor-pointer ${
                        darkMode
                          ? 'border-white/[0.12] bg-white/[0.06] text-zinc-100 hover:bg-white/[0.12]'
                          : 'border-black/[0.08] bg-black/[0.04] text-slate-800 hover:bg-black/[0.08]'
                      }`}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#30d158]" />
                      <span>View Results</span>
                    </button>
                  )}
                </motion.div>
              )
            })}
          </div>
        )}

        {/* Empty State */}
        {(!loading || dashboard) && !(error && !dashboard) && filteredExams.length === 0 && (
          <div
            className={`flex flex-col items-center justify-center rounded-[24px] border border-dashed px-6 py-14 text-center backdrop-blur-xl ${
              darkMode ? 'border-white/15 bg-[#101013]/80' : 'border-black/10 bg-white/70'
            }`}
          >
            <div
              className={`mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border ${
                darkMode
                  ? 'border-white/[0.14] bg-gradient-to-b from-white/[0.12] to-white/[0.03] text-[#34d399] shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]'
                  : 'border-black/[0.07] bg-slate-900/[0.05] text-emerald-600'
              }`}
            >
              <FileText className="h-5 w-5" />
            </div>
            <h3 className={`text-sm font-bold ${darkMode ? 'text-white' : 'text-slate-900'}`}>
              No exams found
            </h3>
            <p className={`mt-1 text-xs ${darkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
              {search.trim()
                ? `No results match "${search}".`
                : `You have no ${filter === 'all' ? '' : filter + ' '}exams at the moment.`}
            </p>
            <button
              type="button"
              onClick={() => navigate('/student/join')}
              className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-gradient-to-b from-[#0a84ff] to-[#0066cc] px-4 py-2 text-xs font-semibold text-white shadow-[0_4px_14px_rgba(10,132,255,0.3)] transition-all hover:brightness-110 active:scale-95 cursor-pointer"
            >
              <KeyRound className="h-3.5 w-3.5" />
              <span>Join with Exam Code</span>
            </button>
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}

export default MyExams
