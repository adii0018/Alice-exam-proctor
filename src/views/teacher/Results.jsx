import { useCallback, useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowUpRight,
  Award,
  CheckCircle2,
  ChevronRight,
  Clock,
  FileText,
  HelpCircle,
  Search,
  TrendingUp,
  Users,
} from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuth } from '../../contexts/AuthContext'
import { useTheme } from '../../contexts/ThemeContext'
import { quizAPI, teacherAPI } from '../../utils/api'
import useWebSocket from '../../hooks/useWebSocket'
import TeacherLayout from '../../components/teacher/TeacherLayout'
import SpotlightCard from '../../components/reactbits/official/SpotlightCard'

function formatSubmittedAt(raw) {
  if (!raw) return 'Recently submitted'
  const date = new Date(raw)
  if (Number.isNaN(date.getTime())) return 'Recently submitted'
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export default function TeacherResults() {
  const { user } = useAuth()
  const { darkMode } = useTheme()
  const [searchParams, setSearchParams] = useSearchParams()

  const selectedExamId = searchParams.get('exam') || ''

  const [quizzes, setQuizzes] = useState([])
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  const teacherId = user?._id || user?.id || ''
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : ''
  const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:8000'
  const wsBase = apiUrl.replace('http://', 'ws://').replace('https://', 'wss://').replace('/api', '')
  const wsUrl =
    teacherId && token
      ? `${wsBase}/ws/teacher/monitor/${teacherId}/?token=${encodeURIComponent(token)}`
      : null

  const fetchResultsData = useCallback(async () => {
    try {
      const [quizListRes, allRes] = await Promise.all([
        quizAPI.getAll().catch(() => ({ data: [] })),
        teacherAPI.allResults().catch(() => ({ data: { results: [] } })),
      ])
      const quizData = Array.isArray(quizListRes.data) ? quizListRes.data : []
      const resData = Array.isArray(allRes.data) ? allRes.data : allRes.data?.results || []
      setQuizzes(quizData)
      setResults(resData)
    } catch {
      toast.error('Failed to load results')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchResultsData()
  }, [fetchResultsData])

  const onWsMessage = useCallback(
    (data) => {
      if (
        data?.type === 'QUIZ_SUBMISSION' ||
        data?.type === 'submission' ||
        data?.type === 'quiz_submitted'
      ) {
        fetchResultsData()
      }
    },
    [fetchResultsData]
  )

  const onWsError = useCallback(() => {}, [])

  useWebSocket({
    url: wsUrl,
    enabled: Boolean(wsUrl),
    onMessage: onWsMessage,
    onError: onWsError,
  })

  // Group results by quiz_id for fast O(1) lookup
  const resultsByQuiz = useMemo(() => {
    const map = {}
    for (const row of results) {
      const key = String(row.quiz_id || '')
      if (!key) continue
      if (!map[key]) map[key] = []
      map[key].push(row)
    }
    return map
  }, [results])

  const examCards = useMemo(() => {
    const q = search.trim().toLowerCase()
    return quizzes
      .map((exam) => {
        const id = String(exam.id || exam._id)
        const subs = resultsByQuiz[id] || []
        const totalSubs = subs.length
        const avgScore = totalSubs
          ? Math.round(subs.reduce((acc, r) => acc + (Number(r.score) || 0), 0) / totalSubs)
          : 0
        const passed = subs.filter((r) => (Number(r.score) || 0) >= 60).length
        const passRate = totalSubs ? Math.round((passed / totalSubs) * 100) : 0
        return {
          ...exam,
          id,
          submissions: subs,
          totalSubmissions: totalSubs,
          avgScore,
          passRate,
          totalQuestions: exam.questions?.length || 0,
        }
      })
      .filter((exam) => {
        if (!q) return true
        return (
          exam.title?.toLowerCase().includes(q) ||
          exam.code?.toLowerCase().includes(q)
        )
      })
      .sort((a, b) => b.totalSubmissions - a.totalSubmissions)
  }, [quizzes, resultsByQuiz, search])

  const selectedExam = useMemo(() => {
    if (!selectedExamId) return null
    return examCards.find((e) => e.id === String(selectedExamId)) || null
  }, [examCards, selectedExamId])

  const selectedStudents = useMemo(() => {
    if (!selectedExam) return []
    const q = search.trim().toLowerCase()
    return selectedExam.submissions.filter((row) => {
      if (!q) return true
      return (
        row.student_name?.toLowerCase().includes(q) ||
        row.student_email?.toLowerCase().includes(q)
      )
    })
  }, [selectedExam, search])

  const overallStats = useMemo(() => {
    const totalAttempts = results.length
    const avgScore = totalAttempts
      ? Math.round(results.reduce((acc, r) => acc + (Number(r.score) || 0), 0) / totalAttempts)
      : 0
    const passedCount = results.filter((r) => (Number(r.score) || 0) >= 60).length
    const passRate = totalAttempts ? Math.round((passedCount / totalAttempts) * 100) : 0
    return {
      totalExams: quizzes.length,
      totalAttempts,
      avgScore,
      passRate,
    }
  }, [quizzes.length, results])

  const openExamResults = (examId) => {
    setSearch('')
    setSearchParams({ exam: String(examId) })
  }

  const backToExams = () => {
    setSearch('')
    setSearchParams({}, { replace: false })
  }

  return (
    <TeacherLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="space-y-1">
            {selectedExam && (
              <button
                type="button"
                onClick={backToExams}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold mb-1.5 transition-colors ${
                  darkMode
                    ? 'border-white/[0.12] bg-white/[0.06] text-zinc-200 hover:bg-white/[0.12]'
                    : 'border-black/[0.08] bg-white text-slate-700 hover:bg-slate-100'
                }`}
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>All Exams</span>
              </button>
            )}
            <h1 className={`text-2xl sm:text-3xl font-bold tracking-tight ${darkMode ? 'text-white' : 'text-slate-900'}`}>
              {selectedExam ? selectedExam.title : 'Student Results'}
            </h1>
            <p className={`text-sm ${darkMode ? 'text-zinc-400' : 'text-slate-600'}`}>
              {selectedExam
                ? `Access code ${selectedExam.code} · ${selectedExam.totalQuestions} questions · ${selectedExam.totalSubmissions} student attempt${selectedExam.totalSubmissions === 1 ? '' : 's'}`
                : 'Select an exam card below to view individual student results, attempts, and scores.'}
            </p>
          </div>
        </div>

        {/* Summary Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {(selectedExam
            ? [
                { label: 'Submissions', value: selectedExam.totalSubmissions, icon: Users, color: 'text-sky-400' },
                { label: 'Total Questions', value: selectedExam.totalQuestions, icon: HelpCircle, color: 'text-violet-400' },
                { label: 'Exam Average', value: `${selectedExam.avgScore}%`, icon: TrendingUp, color: 'text-emerald-400' },
                { label: 'Pass Rate', value: `${selectedExam.passRate}%`, icon: CheckCircle2, color: 'text-amber-400' },
              ]
            : [
                { label: 'Total Exams', value: overallStats.totalExams, icon: FileText, color: 'text-violet-400' },
                { label: 'Total Attempts', value: overallStats.totalAttempts, icon: Users, color: 'text-sky-400' },
                { label: 'Average Score', value: `${overallStats.avgScore}%`, icon: TrendingUp, color: 'text-emerald-400' },
                { label: 'Pass Rate', value: `${overallStats.passRate}%`, icon: CheckCircle2, color: 'text-amber-400' },
              ]
          ).map((card) => {
            const Icon = card.icon
            return (
              <div
                key={card.label}
                className={`rounded-[22px] border p-5 backdrop-blur-2xl ${
                  darkMode
                    ? 'border-white/[0.11] bg-gradient-to-b from-[#17171b]/90 to-[#0c0c0f]/95'
                    : 'crystal-card-light'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className={`text-xs font-medium ${darkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
                    {card.label}
                  </span>
                  <Icon className={`w-4 h-4 ${card.color}`} />
                </div>
                <p className={`mt-2 text-2xl font-bold ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                  {loading ? '—' : card.value}
                </p>
              </div>
            )
          })}
        </div>

        {/* Search */}
        <div
          className={`rounded-[22px] border p-4 backdrop-blur-2xl ${
            darkMode ? 'border-white/[0.1] bg-[#111115]/85' : 'crystal-card-light'
          }`}
        >
          <div className="relative">
            <Search className={`absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 ${darkMode ? 'text-zinc-500' : 'text-slate-400'}`} />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={
                selectedExam
                  ? 'Search student name or email in this exam...'
                  : 'Search exam title or access code...'
              }
              className={`w-full rounded-xl border pl-10 pr-4 py-2.5 text-sm outline-none ${
                darkMode
                  ? 'border-white/[0.1] bg-white/[0.05] text-white placeholder:text-zinc-500 focus:border-emerald-400/40'
                  : 'border-black/[0.08] bg-slate-50 text-slate-900 placeholder:text-slate-400 focus:border-sky-400'
              }`}
            />
          </div>
        </div>

        {/* Content: Either Exam Cards Grid OR Selected Exam's Student Result Cards */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className={`h-44 animate-pulse rounded-[24px] ${darkMode ? 'bg-white/[0.05]' : 'bg-slate-200'}`}
              />
            ))}
          </div>
        ) : !selectedExam ? (
          examCards.length === 0 ? (
            <div
              className={`rounded-[24px] border p-12 text-center backdrop-blur-2xl ${
                darkMode
                  ? 'border-white/[0.11] bg-gradient-to-b from-[#17171b]/90 to-[#0c0c0f]/95'
                  : 'border-black/[0.06] bg-white/85'
              }`}
            >
              <Award className={`w-10 h-10 mx-auto mb-3 ${darkMode ? 'text-zinc-500' : 'text-slate-400'}`} />
              <p className={`text-base font-semibold ${darkMode ? 'text-zinc-200' : 'text-slate-800'}`}>
                No exams found
              </p>
              <p className={`text-xs mt-1 ${darkMode ? 'text-zinc-500' : 'text-slate-500'}`}>
                Create an exam first; once students submit, their results will appear inside that exam card.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {examCards.map((exam) => {
                const isActive = exam.is_active !== false
                return (
                  <SpotlightCard
                    key={exam.id}
                    theme={darkMode ? 'dark' : 'light'}
                    spotlightColor={darkMode ? '#34d399' : '#0a84ff'}
                    intensity={0.14}
                    spotlightSize={230}
                    borderGlow={0.55}
                    onClick={() => openExamResults(exam.id)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => e.key === 'Enter' && openExamResults(exam.id)}
                    className="cursor-pointer !p-5 !rounded-[24px] transition-transform duration-200 hover:-translate-y-0.5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span
                            className={`h-2 w-2 rounded-full shrink-0 ${
                              isActive ? 'bg-emerald-400' : 'bg-zinc-500'
                            }`}
                          />
                          <h2 className={`truncate text-base font-bold ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                            {exam.title}
                          </h2>
                        </div>
                        <p className={`mt-1 font-mono text-xs ${darkMode ? 'text-emerald-300' : 'text-emerald-700'}`}>
                          Code: {exam.code}
                        </p>
                      </div>

                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border ${
                          darkMode
                            ? 'border-white/[0.12] bg-white/[0.06] text-zinc-300'
                            : 'border-black/[0.07] bg-slate-100 text-slate-700'
                        }`}
                      >
                        <ChevronRight className="w-4 h-4" />
                      </span>
                    </div>

                    <div className="mt-5 grid grid-cols-3 gap-2">
                      <div
                        className={`rounded-xl border px-2.5 py-2 text-center ${
                          darkMode ? 'border-white/[0.08] bg-white/[0.03]' : 'border-black/[0.06] bg-slate-50'
                        }`}
                      >
                        <p className={`text-base font-bold ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                          {exam.totalQuestions}
                        </p>
                        <p className={`text-[10.5px] ${darkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
                          Questions
                        </p>
                      </div>

                      <div
                        className={`rounded-xl border px-2.5 py-2 text-center ${
                          darkMode ? 'border-white/[0.08] bg-white/[0.03]' : 'border-black/[0.06] bg-slate-50'
                        }`}
                      >
                        <p className="text-base font-bold text-sky-400">{exam.totalSubmissions}</p>
                        <p className={`text-[10.5px] ${darkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
                          Students
                        </p>
                      </div>

                      <div
                        className={`rounded-xl border px-2.5 py-2 text-center ${
                          darkMode ? 'border-white/[0.08] bg-white/[0.03]' : 'border-black/[0.06] bg-slate-50'
                        }`}
                      >
                        <p className="text-base font-bold text-emerald-400">{exam.avgScore}%</p>
                        <p className={`text-[10.5px] ${darkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
                          Avg Score
                        </p>
                      </div>
                    </div>

                    <div
                      className={`mt-4 flex items-center justify-between pt-3 border-t text-xs font-semibold ${
                        darkMode ? 'border-white/[0.08] text-sky-400' : 'border-black/[0.06] text-sky-600'
                      }`}
                    >
                      <span>View Student Results</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </div>
                  </SpotlightCard>
                )
              })}
            </div>
          )
        ) : selectedStudents.length === 0 ? (
          <div
            className={`rounded-[24px] border p-12 text-center backdrop-blur-2xl ${
              darkMode
                ? 'border-white/[0.11] bg-gradient-to-b from-[#17171b]/90 to-[#0c0c0f]/95'
                : 'border-black/[0.06] bg-white/85'
            }`}
          >
            <Users className={`w-10 h-10 mx-auto mb-3 ${darkMode ? 'text-zinc-500' : 'text-slate-400'}`} />
            <p className={`text-base font-semibold ${darkMode ? 'text-zinc-200' : 'text-slate-800'}`}>
              No student submissions yet for this exam
            </p>
            <p className={`text-xs mt-1 ${darkMode ? 'text-zinc-500' : 'text-slate-500'}`}>
              Share code <span className="font-mono font-semibold text-emerald-400">{selectedExam.code}</span> with your students.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {selectedStudents.map((student, idx) => {
              const pct = Math.round(Number(student.score ?? 0))
              const totalQ = Number(student.total_questions ?? selectedExam.totalQuestions ?? 0)
              const attemptedQ = Number(student.attempted_questions ?? totalQ)
              const correctQ = Number(student.correct_answers ?? 0)
              const passed = pct >= 60
              const initials = (student.student_name || 'S')
                .split(' ')
                .filter(Boolean)
                .map((n) => n[0])
                .join('')
                .toUpperCase()
                .slice(0, 2)

              return (
                <div
                  key={student.submission_id || `${student.student_id}-${idx}`}
                  className={`rounded-[24px] border p-5 backdrop-blur-2xl transition-all hover:-translate-y-0.5 ${
                    darkMode
                      ? 'border-white/[0.11] bg-gradient-to-b from-[#17171b]/92 to-[#0c0c0f]/96 shadow-[0_18px_42px_rgba(0,0,0,0.65),inset_0_1px_0_0_rgba(255,255,255,0.12)]'
                      : 'crystal-card-light'
                  }`}
                >
                  {/* Student identity */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-emerald-400 to-sky-500 text-xs font-bold text-slate-950">
                        {initials || 'ST'}
                      </div>
                      <div className="min-w-0">
                        <h3 className={`truncate text-sm font-bold ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                          {student.student_name || 'Unknown Student'}
                        </h3>
                        <p className={`truncate text-xs ${darkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
                          {student.student_email || '—'}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[10.5px] font-semibold ${
                        passed
                          ? darkMode
                            ? 'border-emerald-400/25 bg-emerald-500/15 text-emerald-300'
                            : 'border-emerald-200 bg-emerald-50 text-emerald-700'
                          : darkMode
                          ? 'border-rose-400/25 bg-rose-500/15 text-rose-300'
                          : 'border-rose-200 bg-rose-50 text-rose-700'
                      }`}
                    >
                      {passed ? 'Passed' : 'Needs Review'}
                    </span>
                  </div>

                  {/* Score progress bar */}
                  <div className="mt-4">
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className={darkMode ? 'text-zinc-400' : 'text-slate-500'}>Final Result</span>
                      <span className={`font-bold ${passed ? 'text-emerald-400' : 'text-rose-400'}`}>
                        {pct}% ({correctQ}/{totalQ} correct)
                      </span>
                    </div>
                    <div className={`h-2 w-full overflow-hidden rounded-full ${darkMode ? 'bg-white/[0.08]' : 'bg-slate-200'}`}>
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          passed ? 'bg-gradient-to-r from-emerald-400 to-sky-400' : 'bg-rose-400'
                        }`}
                        style={{ width: `${Math.min(100, Math.max(4, pct))}%` }}
                      />
                    </div>
                  </div>

                  {/* 3 Per-Student Metrics: Result | Attempted | Total Questions */}
                  <div className="mt-4 grid grid-cols-3 gap-2">
                    <div
                      className={`rounded-xl border px-2.5 py-2.5 text-center ${
                        darkMode ? 'border-white/[0.08] bg-white/[0.03]' : 'border-black/[0.06] bg-slate-50'
                      }`}
                    >
                      <p className={`text-base font-bold ${passed ? 'text-emerald-400' : 'text-rose-400'}`}>
                        {pct}%
                      </p>
                      <p className={`text-[10.5px] ${darkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
                        Result
                      </p>
                    </div>

                    <div
                      className={`rounded-xl border px-2.5 py-2.5 text-center ${
                        darkMode ? 'border-white/[0.08] bg-white/[0.03]' : 'border-black/[0.06] bg-slate-50'
                      }`}
                    >
                      <p className="text-base font-bold text-sky-400">{attemptedQ}</p>
                      <p className={`text-[10.5px] ${darkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
                        Attempted
                      </p>
                    </div>

                    <div
                      className={`rounded-xl border px-2.5 py-2.5 text-center ${
                        darkMode ? 'border-white/[0.08] bg-white/[0.03]' : 'border-black/[0.06] bg-slate-50'
                      }`}
                    >
                      <p className={`text-base font-bold ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                        {totalQ}
                      </p>
                      <p className={`text-[10.5px] ${darkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
                        Total Qs
                      </p>
                    </div>
                  </div>

                  {/* Submitted timestamp */}
                  <div
                    className={`mt-4 flex items-center justify-between pt-3 border-t text-[11px] ${
                      darkMode ? 'border-white/[0.08] text-zinc-400' : 'border-black/[0.06] text-slate-500'
                    }`}
                  >
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {formatSubmittedAt(student.submitted_at)}
                    </span>
                    <span>Score: {correctQ}/{totalQ}</span>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </TeacherLayout>
  )
}
