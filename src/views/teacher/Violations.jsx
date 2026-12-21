import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { AlertOctagon, AlertTriangle, BookOpen, ChevronRight, Search, Shield, Users } from 'lucide-react'
import toast from 'react-hot-toast'
import { useTheme } from '../../contexts/ThemeContext'
import { flagAPI, quizAPI } from '../../utils/api'
import useViolationWebSocket from '../../hooks/useViolationWebSocket'
import TeacherLayout from '../../components/teacher/TeacherLayout'
import QuizViolationsModal from '../../components/teacher/QuizViolationsModal'

export default function TeacherViolations() {
  const { darkMode } = useTheme()
  const [quizzes, setQuizzes] = useState([])
  const [flags, setFlags] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedQuiz, setSelectedQuiz] = useState(null)
  const [search, setSearch] = useState('')
  const [severityFilter, setSeverityFilter] = useState('all')
  const knownIdsRef = useRef(new Set())

  const notifyNew = useCallback((newFlags) => {
    if (!newFlags.length) return
    newFlags.slice(0, 2).forEach((f) => {
      toast(`${f.student_name || 'Student'} — ${f.type || 'Violation'}`, {
        icon: '🚨',
      })
    })
  }, [])

  const initialLoad = useCallback(async () => {
    try {
      setLoading(true)
      const [qRes, fRes] = await Promise.all([quizAPI.getAll(), flagAPI.getAll()])
      const qData = Array.isArray(qRes.data) ? qRes.data : []
      const fData = Array.isArray(fRes.data) ? fRes.data : []
      setQuizzes(qData)
      setFlags(fData)
      knownIdsRef.current = new Set(fData.map((f) => f._id || f.id))
    } catch {
      toast.error('Failed to load violations')
    } finally {
      setLoading(false)
    }
  }, [])

  const pollFlags = useCallback(async () => {
    try {
      const fRes = await flagAPI.getAll()
      const allFlags = Array.isArray(fRes.data) ? fRes.data : []
      const brandNew = allFlags.filter((f) => !knownIdsRef.current.has(f._id || f.id))
      if (brandNew.length > 0) {
        brandNew.forEach((f) => knownIdsRef.current.add(f._id || f.id))
        setFlags(allFlags)
        notifyNew(brandNew)
      }
    } catch {
      // silent poll error
    }
  }, [notifyNew])

  useEffect(() => {
    initialLoad()
    const timer = setInterval(pollFlags, 15000)
    return () => clearInterval(timer)
  }, [initialLoad, pollFlags])

  useViolationWebSocket({
    enabled: true,
    onViolation: () => {
      pollFlags()
    },
  })

  const flagsByQuiz = useMemo(() => {
    return quizzes.reduce((acc, q) => {
      const qid = q._id || q.id
      acc[qid] = flags.filter((f) => f.quiz_id === qid || String(f.quiz_id) === String(qid))
      return acc
    }, {})
  }, [quizzes, flags])

  const stats = useMemo(() => {
    const high = flags.filter((f) => f.severity?.toLowerCase() === 'high').length
    const medium = flags.filter((f) => f.severity?.toLowerCase() === 'medium').length
    const affected = quizzes.filter((q) => (flagsByQuiz[q._id || q.id] || []).length > 0).length
    return {
      total: flags.length,
      high,
      medium,
      affected,
    }
  }, [flags, quizzes, flagsByQuiz])

  const filteredQuizzes = useMemo(() => {
    const qStr = search.trim().toLowerCase()
    return quizzes
      .filter((quiz) => {
        const qFlags = flagsByQuiz[quiz._id || quiz.id] || []
        if (
          severityFilter !== 'all' &&
          !qFlags.some((f) => f.severity?.toLowerCase() === severityFilter)
        ) {
          return false
        }
        if (!qStr) return true
        return (
          quiz.title?.toLowerCase().includes(qStr) ||
          quiz.code?.toLowerCase().includes(qStr)
        )
      })
      .sort((a, b) => {
        const af = (flagsByQuiz[a._id || a.id] || []).length
        const bf = (flagsByQuiz[b._id || b.id] || []).length
        return bf - af
      })
  }, [quizzes, flagsByQuiz, severityFilter, search])

  return (
    <TeacherLayout unreadNotifications={flags.filter((f) => String(f.status || 'pending').toLowerCase() !== 'resolved').length}>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className={`text-2xl sm:text-3xl font-bold tracking-tight ${darkMode ? 'text-white' : 'text-slate-900'}`}>
              Violation Monitor
            </h1>
            <p className={`mt-1 text-sm ${darkMode ? 'text-zinc-400' : 'text-slate-600'}`}>
              Select an assessment to inspect per-student proctoring alerts and severity logs.
            </p>
          </div>
          <span
            className={`self-start inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium ${
              darkMode
                ? 'border-amber-400/20 bg-amber-500/10 text-amber-300'
                : 'border-amber-200 bg-amber-50 text-amber-700'
            }`}
          >
            Violation logs auto-delete 7 days after exam creation
          </span>
        </div>

        {/* Summary strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Total Violations', value: stats.total, icon: AlertTriangle, color: 'text-rose-400' },
            { label: 'High Severity', value: stats.high, icon: AlertOctagon, color: 'text-rose-400' },
            { label: 'Medium Severity', value: stats.medium, icon: AlertTriangle, color: 'text-amber-400' },
            { label: 'Quizzes Affected', value: stats.affected, icon: BookOpen, color: 'text-sky-400' },
          ].map((item) => {
            const Icon = item.icon
            return (
              <div
                key={item.label}
                className={`rounded-[22px] border p-5 backdrop-blur-2xl ${
                  darkMode
                    ? 'border-white/[0.11] bg-gradient-to-b from-[#17171b]/90 to-[#0c0c0f]/95'
                    : 'crystal-card-light'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className={`text-xs font-medium ${darkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
                    {item.label}
                  </span>
                  <Icon className={`w-4 h-4 ${item.color}`} />
                </div>
                <p className={`mt-2 text-2xl font-bold ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                  {loading ? '—' : item.value}
                </p>
              </div>
            )
          })}
        </div>

        {/* Filter bar */}
        <div
          className={`flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between rounded-[22px] border p-4 backdrop-blur-2xl ${
            darkMode ? 'border-white/[0.1] bg-[#111115]/85' : 'crystal-card-light'
          }`}
        >
          <div className="relative flex-1">
            <Search className={`absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 ${darkMode ? 'text-zinc-500' : 'text-slate-400'}`} />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search exam title or access code..."
              className={`w-full rounded-xl border pl-10 pr-4 py-2.5 text-sm outline-none ${
                darkMode
                  ? 'border-white/[0.1] bg-white/[0.05] text-white placeholder:text-zinc-500'
                  : 'border-black/[0.08] bg-slate-50 text-slate-900 placeholder:text-slate-400'
              }`}
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {['all', 'high', 'medium', 'low'].map((level) => {
              const active = severityFilter === level
              return (
                <button
                  key={level}
                  type="button"
                  onClick={() => setSeverityFilter(level)}
                  className={`rounded-full px-4 py-2 text-xs font-semibold capitalize transition-all ${
                    active
                      ? 'bg-rose-500 text-white shadow-sm'
                      : darkMode
                      ? 'bg-white/[0.06] text-zinc-400 hover:text-white'
                      : 'bg-slate-100 text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {level === 'all' ? 'All Exams' : level}
                </button>
              )
            })}
          </div>
        </div>

        {/* Quiz cards */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className={`h-40 animate-pulse rounded-[22px] ${darkMode ? 'bg-white/[0.05]' : 'bg-slate-200'}`} />
            ))}
          </div>
        ) : filteredQuizzes.length === 0 ? (
          <div
            className={`rounded-[24px] border p-12 text-center backdrop-blur-2xl ${
              darkMode
                ? 'border-white/[0.11] bg-gradient-to-b from-[#17171b]/90 to-[#0c0c0f]/95'
                : 'border-black/[0.06] bg-white/85'
            }`}
          >
            <Shield className="w-10 h-10 mx-auto mb-3 text-emerald-400" />
            <p className={`text-base font-semibold ${darkMode ? 'text-white' : 'text-slate-900'}`}>
              {search || severityFilter !== 'all' ? 'No exams match this filter' : 'All assessments are clean'}
            </p>
            <p className={`text-xs mt-1 ${darkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
              {search || severityFilter !== 'all'
                ? 'Try clearing the search query or severity pill.'
                : 'No integrity alerts have been logged yet.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredQuizzes.map((quiz) => {
              const qid = quiz._id || quiz.id
              const qFlags = flagsByQuiz[qid] || []
              const highCount = qFlags.filter((f) => f.severity?.toLowerCase() === 'high').length
              const medCount = qFlags.filter((f) => f.severity?.toLowerCase() === 'medium').length
              const studentCount = new Set(qFlags.map((f) => f.student_id).filter(Boolean)).size

              return (
                <motion.button
                  key={qid}
                  type="button"
                  whileHover={{ y: -2 }}
                  onClick={() => setSelectedQuiz({ id: qid, name: quiz.title })}
                  className={`text-left rounded-[22px] border p-5 backdrop-blur-2xl transition-all ${
                    darkMode
                      ? 'border-white/[0.11] bg-gradient-to-b from-[#17171b]/90 to-[#0c0c0f]/95 hover:border-white/[0.22]'
                      : 'crystal-card-light hover:border-blue-300'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className={`truncate text-base font-semibold ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                        {quiz.title}
                      </h3>
                      <p className={`mt-0.5 font-mono text-xs ${darkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
                        Code: {quiz.code}
                      </p>
                    </div>
                    <ChevronRight className={`w-4 h-4 shrink-0 ${darkMode ? 'text-zinc-500' : 'text-slate-400'}`} />
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    {quiz.violations_expired ? (
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          darkMode
                            ? 'bg-amber-500/15 text-amber-300'
                            : 'bg-amber-50 text-amber-700'
                        }`}
                      >
                        7-Day Logs Cleared
                      </span>
                    ) : (
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          qFlags.length > 0
                            ? darkMode
                              ? 'bg-rose-500/20 text-rose-300'
                              : 'bg-rose-50 text-rose-700'
                            : darkMode
                            ? 'bg-emerald-500/15 text-emerald-300'
                            : 'bg-emerald-50 text-emerald-700'
                        }`}
                      >
                        {qFlags.length} flag{qFlags.length === 1 ? '' : 's'}
                      </span>
                    )}

                    {highCount > 0 && (
                      <span className="rounded-full bg-rose-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-rose-400">
                        {highCount} high
                      </span>
                    )}
                    {medCount > 0 && (
                      <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-amber-400">
                        {medCount} med
                      </span>
                    )}
                  </div>

                  <div className={`mt-4 flex items-center justify-between text-xs pt-3 border-t ${darkMode ? 'border-white/[0.08] text-zinc-400' : 'border-black/[0.06] text-slate-500'}`}>
                    <span className="inline-flex items-center gap-1">
                      <Users className="w-3.5 h-3.5" />
                      {studentCount} flagged student{studentCount === 1 ? '' : 's'}
                    </span>
                    <span className="text-sky-400 font-semibold">Inspect logs</span>
                  </div>
                </motion.button>
              )
            })}
          </div>
        )}
      </div>

      <AnimatePresence>
        {selectedQuiz && (
          <QuizViolationsModal quiz={selectedQuiz} onClose={() => setSelectedQuiz(null)} />
        )}
      </AnimatePresence>
    </TeacherLayout>
  )
}
