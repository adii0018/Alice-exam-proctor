import { useState, useEffect, useCallback, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  FileText,
  Search,
  StopCircle,
  Lock,
  Eye,
  Download,
  Clock,
  User,
  X,
  Calendar,
  Play,
  Trash2,
  RefreshCw,
  ArrowLeft,
  ArrowRight,
  GraduationCap,
  Users,
} from 'lucide-react'
import toast from 'react-hot-toast'
import AdminLayout from '../../components/admin/AdminLayout'
import ConfirmModal from '../../components/admin/ConfirmModal'
import UserAvatar from '../../components/common/UserAvatar'
import SpotlightCard from '../../components/reactbits/official/SpotlightCard'
import { useTheme } from '../../contexts/ThemeContext'
import { adminAPI } from '../../utils/api'

const getStatusBadge = (status, dark) => {
  const styles = {
    live: dark ? 'bg-[#30d158]/15 text-[#30d158] border-[#30d158]/30' : 'bg-emerald-50 text-emerald-700 border-emerald-200',
    completed: dark ? 'bg-[#0a84ff]/15 text-[#64a8ff] border-[#0a84ff]/30' : 'bg-blue-50 text-blue-700 border-blue-200',
    scheduled: dark ? 'bg-purple-500/15 text-purple-300 border-purple-500/30' : 'bg-purple-50 text-purple-700 border-purple-200',
    stopped: dark ? 'bg-red-500/15 text-red-400 border-red-500/30' : 'bg-red-50 text-red-700 border-red-200',
  }
  return `border ${styles[status] || styles.scheduled}`
}

const STATUS_LABELS = {
  live: 'Live',
  completed: 'Locked / Completed',
  scheduled: 'Draft',
  stopped: 'Stopped',
}

const ExamDetailModal = ({ exam, onClose, dark }) => (
  <AnimatePresence>
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 16 }}
        className={`relative w-full max-w-lg rounded-[24px] border p-6 backdrop-blur-2xl shadow-2xl ${
          dark ? 'border-white/[0.14] bg-[#131317]/95 text-zinc-100' : 'border-black/[0.08] bg-white/95 text-slate-900'
        }`}
      >
        <button
          type="button"
          onClick={onClose}
          className={`absolute top-4 right-4 flex h-8 w-8 items-center justify-center rounded-full cursor-pointer ${
            dark ? 'bg-white/[0.06] text-zinc-400 hover:text-white' : 'bg-black/[0.05] text-slate-500'
          }`}
        >
          <X className="h-4 w-4" />
        </button>

        <div className="mb-5">
          <div className="flex items-start gap-3">
            <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border ${dark ? 'border-white/10 bg-white/[0.05]' : 'border-black/10 bg-slate-100'}`}>
              <FileText className="h-5 w-5 text-[#0a84ff]" />
            </div>
            <div className="min-w-0">
              <h3 className={`text-lg font-bold ${dark ? 'text-white' : 'text-slate-900'}`}>{exam.title}</h3>
              <code className={`mt-1 inline-block rounded-lg border px-2 py-0.5 text-xs ${dark ? 'border-white/10 bg-black/30 text-zinc-300' : 'border-black/10 bg-slate-100 text-slate-700'}`}>
                {exam.code}
              </code>
            </div>
          </div>
          {exam.description && (
            <p className={`mt-3 rounded-2xl border p-3 text-xs leading-relaxed ${dark ? 'border-white/[0.08] bg-white/[0.03] text-zinc-300' : 'border-black/[0.06] bg-slate-50 text-slate-600'}`}>
              {exam.description}
            </p>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {[
            { icon: User, label: 'Teacher', value: exam.teacher_name || 'Unknown' },
            { icon: Clock, label: 'Duration', value: `${exam.duration} min` },
            { icon: FileText, label: 'Questions', value: exam.questions_count ?? 0 },
            { icon: Calendar, label: 'Submissions', value: exam.submissions_count ?? 0 },
          ].map(({ icon: Icon, label, value }) => (
            <div key={label} className={`flex items-center gap-2.5 rounded-2xl border p-3 ${dark ? 'border-white/[0.08] bg-white/[0.03]' : 'border-black/[0.06] bg-slate-50'}`}>
              <Icon className={`h-4 w-4 shrink-0 ${dark ? 'text-zinc-400' : 'text-slate-500'}`} />
              <div className="min-w-0">
                <p className={`text-[10px] uppercase tracking-wider ${dark ? 'text-zinc-400' : 'text-slate-500'}`}>{label}</p>
                <p className={`truncate text-xs sm:text-sm font-semibold ${dark ? 'text-white' : 'text-slate-900'}`}>{String(value)}</p>
              </div>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  </AnimatePresence>
)

const ExamsManagement = () => {
  const { darkMode } = useTheme()
  const [exams, setExams] = useState([])
  const [teachers, setTeachers] = useState([])
  const [selectedTeacherId, setSelectedTeacherId] = useState(null)

  const [teacherSearch, setTeacherSearch] = useState('')
  const [examSearch, setExamSearch] = useState('')
  const [statusFilter, setStatus] = useState('all')

  const [selectedExam, setSelectedExam] = useState(null)
  const [confirmState, setConfirmState] = useState(null)
  const [showDetail, setDetail] = useState(false)
  const [loading, setLoading] = useState(true)
  const [mutating, setMutating] = useState(false)
  const [error, setError] = useState('')

  const fetchExams = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const res = await adminAPI.getExams()
      setExams(res.data?.exams || [])
      setTeachers(res.data?.teachers || [])
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load teachers & exams from MongoDB')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchExams()
  }, [fetchExams])

  // Keep live counts synchronized when exams are activated/stopped/locked/deleted
  const enrichedTeachers = useMemo(() => {
    const byTeacher = new Map()
    for (const ex of exams) {
      const tid = String(ex.teacher_id || '')
      if (!byTeacher.has(tid)) {
        byTeacher.set(tid, { total: 0, live: 0, draft: 0, stopped: 0, subs: 0 })
      }
      const bucket = byTeacher.get(tid)
      bucket.total += 1
      bucket.subs += Number(ex.submissions_count || 0)
      if (ex.status === 'live') bucket.live += 1
      else if (ex.status === 'scheduled') bucket.draft += 1
      else bucket.stopped += 1
    }

    return teachers.map((t) => {
      const counts = byTeacher.get(String(t._id)) || { total: 0, live: 0, draft: 0, stopped: 0, subs: 0 }
      return {
        ...t,
        total_exams: counts.total,
        live_exams: counts.live,
        draft_exams: counts.draft,
        stopped_exams: counts.stopped,
        total_submissions: counts.subs,
      }
    })
  }, [teachers, exams])

  const selectedTeacher = useMemo(
    () => enrichedTeachers.find((t) => String(t._id) === String(selectedTeacherId)) || null,
    [enrichedTeachers, selectedTeacherId]
  )

  const filteredTeachers = useMemo(() => {
    const q = teacherSearch.trim().toLowerCase()
    if (!q) return enrichedTeachers
    return enrichedTeachers.filter(
      (t) =>
        t.name?.toLowerCase().includes(q) ||
        t.email?.toLowerCase().includes(q) ||
        t.department?.toLowerCase().includes(q)
    )
  }, [enrichedTeachers, teacherSearch])

  const teacherExams = useMemo(() => {
    if (!selectedTeacherId) return []
    const q = examSearch.trim().toLowerCase()
    return exams.filter((e) => {
      if (String(e.teacher_id) !== String(selectedTeacherId)) return false
      if (q && !e.title?.toLowerCase().includes(q) && !e.code?.toLowerCase().includes(q)) return false
      if (statusFilter !== 'all' && e.status !== statusFilter) return false
      return true
    })
  }, [exams, selectedTeacherId, examSearch, statusFilter])

  const handleConfirm = async () => {
    if (!confirmState) return
    const { exam, action } = confirmState
    setMutating(true)
    try {
      const res = await adminAPI.examAction(exam._id, action)
      if (action === 'delete') {
        setExams((prev) => prev.filter((e) => e._id !== exam._id))
        toast.success(`"${exam.title}" deleted from database`)
      } else {
        const nextStatus = res.data?.status
        setExams((prev) =>
          prev.map((e) =>
            e._id === exam._id
              ? { ...e, status: nextStatus, is_active: nextStatus === 'live' }
              : e
          )
        )
        toast.success(`"${exam.title}" updated to ${STATUS_LABELS[nextStatus] || nextStatus}`)
      }
      setConfirmState(null)
    } catch (err) {
      toast.error(err.response?.data?.error || 'Exam action failed')
    } finally {
      setMutating(false)
    }
  }

  const exportExams = () => {
    const list = selectedTeacher ? teacherExams : exams
    const rows = [
      ['Title', 'Code', 'Teacher', 'Status', 'Duration', 'Questions', 'Submissions'],
      ...list.map((e) => [
        `"${(e.title || '').replace(/"/g, '""')}"`,
        e.code,
        `"${(e.teacher_name || '').replace(/"/g, '""')}"`,
        e.status,
        `${e.duration} min`,
        e.questions_count || 0,
        e.submissions_count || 0,
      ]),
    ]
    const csv = rows.map((r) => r.join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `alice-exams-${Date.now()}.csv`
    a.click()
    URL.revokeObjectURL(url)
    toast.success(`Exported ${list.length} exams`)
  }

  const cardSurface = darkMode
    ? 'border-white/[0.12] bg-gradient-to-b from-[#17171b]/90 to-[#0a0a0c]/95 shadow-[0_18px_42px_rgba(0,0,0,0.68),inset_0_1px_0_0_rgba(255,255,255,0.13)]'
    : 'border-black/[0.06] bg-white/80 shadow-[0_12px_32px_rgba(15,23,42,0.05),inset_0_1px_0_0_rgba(255,255,255,0.9)]'

  const controlCls = `rounded-xl border px-3.5 py-2 text-sm outline-none transition-colors ${
    darkMode
      ? 'border-white/[0.1] bg-white/[0.04] text-zinc-100 placeholder:text-zinc-500 focus:border-[#0a84ff]'
      : 'border-black/[0.08] bg-white text-slate-900 placeholder:text-slate-400 focus:border-[#0a84ff]'
  }`

  const totalLiveExams = exams.filter((e) => e.status === 'live').length
  const totalSubmissions = exams.reduce((acc, e) => acc + Number(e.submissions_count || 0), 0)

  return (
    <AdminLayout title="Exams">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className={`text-2xl sm:text-3xl font-bold tracking-tight ${darkMode ? 'text-white' : 'text-slate-900'}`}>
              {selectedTeacher ? `${selectedTeacher.name}'s Exams` : 'Exams by Teacher'}
            </h1>
            <p className={`mt-1 text-sm ${darkMode ? 'text-zinc-400' : 'text-slate-600'}`}>
              {selectedTeacher
                ? 'Manage, activate, stop, lock, or delete exams created by this instructor'
                : 'Select any teacher card to view and control all exams they created'}
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            {selectedTeacher && (
              <button
                type="button"
                onClick={() => {
                  setSelectedTeacherId(null)
                  setExamSearch('')
                  setStatus('all')
                }}
                className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs sm:text-sm font-semibold cursor-pointer transition-colors ${
                  darkMode
                    ? 'border-white/[0.14] bg-white/[0.06] text-white hover:bg-white/[0.12]'
                    : 'border-black/[0.1] bg-white text-slate-800 hover:bg-slate-50'
                }`}
              >
                <ArrowLeft className="h-4 w-4" />
                <span>All Teachers</span>
              </button>
            )}
            <button
              type="button"
              onClick={fetchExams}
              disabled={loading}
              className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs sm:text-sm font-semibold cursor-pointer ${
                darkMode
                  ? 'border-white/[0.12] bg-white/[0.05] text-zinc-200 hover:bg-white/[0.1]'
                  : 'border-black/[0.08] bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
            <button
              type="button"
              onClick={exportExams}
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-b from-[#0a84ff] to-[#0066cc] px-4 py-2 text-xs sm:text-sm font-semibold text-white shadow-md hover:brightness-110 cursor-pointer"
            >
              <Download className="h-4 w-4" />
              <span>Export ({selectedTeacher ? teacherExams.length : exams.length})</span>
            </button>
          </div>
        </div>

        {error && (
          <div className={`flex items-center justify-between rounded-2xl border px-4 py-3 text-sm ${darkMode ? 'border-red-500/30 bg-red-500/10 text-red-300' : 'border-red-200 bg-red-50 text-red-700'}`}>
            <span>{error}</span>
            <button type="button" onClick={fetchExams} className="text-xs font-semibold underline cursor-pointer">
              Retry
            </button>
          </div>
        )}

        <AnimatePresence mode="wait">
          {!selectedTeacher ? (
            <motion.div
              key="teachers-view"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18 }}
              className="space-y-6"
            >
              {/* Summary Strip */}
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                {[
                  { label: 'Teachers', value: enrichedTeachers.length, color: '#a855f7' },
                  { label: 'Total Exams', value: exams.length, color: darkMode ? '#ffffff' : '#0f172a' },
                  { label: 'Live Now', value: totalLiveExams, color: '#30d158' },
                  { label: 'Submissions', value: totalSubmissions, color: '#0a84ff' },
                ].map((s) => (
                  <div key={s.label} className={`rounded-[22px] border p-4 text-center backdrop-blur-2xl ${cardSurface}`}>
                    <div className="text-2xl font-bold tabular-nums" style={{ color: s.color }}>
                      {loading ? '—' : s.value}
                    </div>
                    <div className={`mt-1 text-[11px] font-semibold uppercase tracking-wider ${darkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
                      {s.label}
                    </div>
                  </div>
                ))}
              </div>

              {/* Search Teachers */}
              <div className={`rounded-[22px] border p-4 backdrop-blur-2xl ${cardSurface}`}>
                <div className="relative">
                  <Search className={`pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 ${darkMode ? 'text-zinc-400' : 'text-slate-400'}`} />
                  <input
                    type="text"
                    placeholder="Search teacher by name, email, or department..."
                    value={teacherSearch}
                    onChange={(e) => setTeacherSearch(e.target.value)}
                    className={`${controlCls} w-full pl-10`}
                  />
                </div>
              </div>

              {/* React Bits SpotlightCard Teacher Grid */}
              {loading ? (
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                  {[...Array(6)].map((_, i) => (
                    <div key={i} className={`h-52 animate-pulse rounded-3xl border ${cardSurface}`} />
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                  {filteredTeachers.map((teacher, idx) => (
                    <motion.div
                      key={teacher._id}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.25, delay: Math.min(idx * 0.03, 0.2) }}
                      className="h-full"
                    >
                      <SpotlightCard
                        theme={darkMode ? 'dark' : 'light'}
                        spotlightColor={darkMode ? '#ffffff' : '#18181b'}
                        intensity={0.15}
                        spotlightSize={240}
                        softness={0.7}
                        shape="circle"
                        borderGlow={0.6}
                        proximity={80}
                        smoothing={0.3}
                        grain={0}
                        ambient={false}
                        flare
                        className="flex h-full flex-col justify-between gap-6 !p-6 cursor-pointer"
                        onClick={() => setSelectedTeacherId(teacher._id)}
                      >
                        {/* Top Row: Avatar + Live Indicator */}
                        <div className="flex items-start justify-between gap-3">
                          <UserAvatar
                            user={teacher}
                            size={48}
                            showBorder
                            borderColor={darkMode ? 'rgba(255,255,255,0.14)' : 'rgba(15,23,42,0.1)'}
                            fallbackGradient="linear-gradient(135deg, #0ea5e9, #10b981)"
                          />

                          {teacher.live_exams > 0 ? (
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#30d158]/30 bg-[#30d158]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#30d158]">
                              <span className="h-1.5 w-1.5 rounded-full bg-[#30d158] animate-pulse" />
                              {teacher.live_exams} Live
                            </span>
                          ) : (
                            <span
                              className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                                darkMode ? 'bg-white/[0.06] text-zinc-400' : 'bg-zinc-100 text-zinc-600'
                              }`}
                            >
                              {teacher.total_exams} {teacher.total_exams === 1 ? 'Exam' : 'Exams'}
                            </span>
                          )}
                        </div>

                        {/* Middle: Clean Editorial Identity */}
                        <div className="min-w-0">
                          <h3 className={`truncate text-lg font-semibold tracking-tight ${darkMode ? 'text-white' : 'text-zinc-900'}`}>
                            {teacher.name}
                          </h3>
                          <p className={`mt-0.5 truncate text-xs ${darkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>
                            {teacher.department
                              ? `${teacher.department} · ${teacher.email}`
                              : teacher.email || 'Instructor'}
                          </p>

                          <div className={`mt-4 flex items-center gap-4 text-xs font-medium ${darkMode ? 'text-zinc-400' : 'text-zinc-600'}`}>
                            <span>
                              <strong className={darkMode ? 'text-zinc-100' : 'text-zinc-900'}>{teacher.total_exams}</strong> Exams
                            </span>
                            <span>·</span>
                            <span>
                              <strong className="text-[#30d158]">{teacher.live_exams}</strong> Live
                            </span>
                            <span>·</span>
                            <span>
                              <strong className={darkMode ? 'text-zinc-100' : 'text-zinc-900'}>{teacher.total_submissions}</strong> Attempts
                            </span>
                          </div>
                        </div>

                        {/* Bottom CTA Button */}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation()
                            setSelectedTeacherId(teacher._id)
                          }}
                          className={`inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition-all active:scale-[0.98] cursor-pointer ${
                            darkMode
                              ? 'bg-white text-zinc-950 hover:bg-zinc-200'
                              : 'bg-zinc-900 text-white hover:bg-zinc-800'
                          }`}
                        >
                          <span>
                            {teacher.total_exams === 0
                              ? 'View Profile & Exams'
                              : `View ${teacher.total_exams} Exam${teacher.total_exams === 1 ? '' : 's'}`}
                          </span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      </SpotlightCard>
                    </motion.div>
                  ))}
                </div>
              )}

              {!loading && filteredTeachers.length === 0 && (
                <div className={`rounded-[24px] border py-14 text-center backdrop-blur-2xl ${cardSurface}`}>
                  <Users className={`mx-auto mb-3 h-10 w-10 ${darkMode ? 'text-zinc-500' : 'text-slate-400'}`} />
                  <p className={`text-sm font-semibold ${darkMode ? 'text-white' : 'text-slate-900'}`}>No teachers found</p>
                  <p className={`mt-1 text-xs ${darkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
                    Teacher accounts registered on the platform will appear here.
                  </p>
                </div>
              )}
            </motion.div>
          ) : (
            <motion.div
              key={`teacher-exams-${selectedTeacher._id}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18 }}
              className="space-y-6"
            >
              {/* Selected Teacher Banner */}
              <div className={`flex flex-col gap-4 rounded-[24px] border p-5 backdrop-blur-2xl sm:flex-row sm:items-center sm:justify-between ${cardSurface}`}>
                <div className="flex items-center gap-3.5 min-w-0">
                  <UserAvatar
                    user={selectedTeacher}
                    size={50}
                    showBorder
                    borderColor={darkMode ? 'rgba(52,211,153,0.4)' : 'rgba(10,132,255,0.3)'}
                    fallbackGradient="linear-gradient(135deg, #0ea5e9, #10b981)"
                  />
                  <div className="min-w-0">
                    <h2 className={`truncate text-lg font-bold ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                      {selectedTeacher.name}
                    </h2>
                    <p className={`truncate text-xs ${darkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
                      {selectedTeacher.email || 'Instructor'} {selectedTeacher.department ? `· ${selectedTeacher.department}` : ''}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 text-xs font-semibold">
                  <span className={`rounded-full border px-3 py-1 ${darkMode ? 'border-white/10 bg-white/[0.04] text-zinc-200' : 'border-black/10 bg-slate-100 text-slate-700'}`}>
                    {selectedTeacher.total_exams} Total
                  </span>
                  <span className="rounded-full border border-[#30d158]/30 bg-[#30d158]/15 px-3 py-1 text-[#30d158]">
                    {selectedTeacher.live_exams} Live
                  </span>
                  <span className="rounded-full border border-[#0a84ff]/30 bg-[#0a84ff]/15 px-3 py-1 text-[#64a8ff]">
                    {selectedTeacher.total_submissions} Submissions
                  </span>
                </div>
              </div>

              {/* Exam Filters */}
              <div className={`rounded-[22px] border p-4 backdrop-blur-2xl ${cardSurface}`}>
                <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                  <div className="relative md:col-span-2">
                    <Search className={`pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 ${darkMode ? 'text-zinc-400' : 'text-slate-400'}`} />
                    <input
                      type="text"
                      placeholder="Search this teacher's exams by title or code..."
                      value={examSearch}
                      onChange={(e) => setExamSearch(e.target.value)}
                      className={`${controlCls} w-full pl-10`}
                    />
                  </div>
                  <select value={statusFilter} onChange={(e) => setStatus(e.target.value)} className={controlCls}>
                    <option value="all">All Status</option>
                    <option value="live">Live</option>
                    <option value="scheduled">Draft</option>
                    <option value="completed">Locked / Completed</option>
                    <option value="stopped">Stopped</option>
                  </select>
                </div>
              </div>

              {/* Exams Grid */}
              {teacherExams.length === 0 ? (
                <div className={`rounded-[24px] border py-14 text-center backdrop-blur-2xl ${cardSurface}`}>
                  <FileText className={`mx-auto mb-3 h-10 w-10 ${darkMode ? 'text-zinc-500' : 'text-slate-400'}`} />
                  <p className={`text-sm font-semibold ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                    {selectedTeacher.total_exams === 0 ? 'No exams created by this teacher yet' : 'No matching exams'}
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                  {teacherExams.map((exam) => (
                    <SpotlightCard
                      key={exam._id}
                      theme={darkMode ? 'dark' : 'light'}
                      spotlightColor={darkMode ? '#ffffff' : '#18181b'}
                      intensity={0.15}
                      spotlightSize={240}
                      softness={0.7}
                      shape="circle"
                      borderGlow={0.6}
                      proximity={80}
                      smoothing={0.3}
                      grain={0}
                      ambient={false}
                      flare
                      className="!p-5 flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <h3 className={`truncate text-base font-bold ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                              {exam.title}
                            </h3>
                            <div className="mt-1.5 flex flex-wrap items-center gap-2">
                              <code className={`rounded-lg border px-2 py-0.5 text-xs ${darkMode ? 'border-white/10 bg-black/30 text-zinc-300' : 'border-black/10 bg-slate-100 text-slate-700'}`}>
                                {exam.code}
                              </code>
                              <span className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${getStatusBadge(exam.status, darkMode)}`}>
                                {STATUS_LABELS[exam.status] || exam.status}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className={`mt-4 grid grid-cols-3 gap-2 text-xs ${darkMode ? 'text-zinc-400' : 'text-slate-600'}`}>
                          <span className="flex items-center gap-1.5"><Clock className="h-3.5 w-3.5 shrink-0" /> {exam.duration} min</span>
                          <span className="flex items-center gap-1.5"><FileText className="h-3.5 w-3.5 shrink-0" /> {exam.questions_count} Qs</span>
                          <span className="flex items-center gap-1.5"><GraduationCap className="h-3.5 w-3.5 shrink-0" /> {exam.submissions_count} sub</span>
                        </div>
                      </div>

                      <div className={`mt-4 flex flex-wrap items-center gap-2 border-t pt-4 ${darkMode ? 'border-white/[0.08]' : 'border-black/[0.06]'}`}>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedExam(exam)
                            setDetail(true)
                          }}
                          className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border py-2 text-xs font-semibold cursor-pointer ${
                            darkMode ? 'border-white/10 bg-white/[0.05] text-zinc-200 hover:bg-white/[0.1]' : 'border-black/10 bg-slate-100 text-slate-800 hover:bg-slate-200'
                          }`}
                        >
                          <Eye className="h-3.5 w-3.5" /> View
                        </button>

                        {exam.status !== 'live' ? (
                          <button
                            type="button"
                            onClick={() => setConfirmState({ exam, action: 'activate' })}
                            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-500/15 px-3 py-2 text-xs font-semibold text-[#30d158] hover:bg-emerald-500/25 cursor-pointer"
                          >
                            <Play className="h-3.5 w-3.5" /> Activate
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmState({ exam, action: 'force-stop' })}
                            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-amber-500/15 px-3 py-2 text-xs font-semibold text-amber-400 hover:bg-amber-500/25 cursor-pointer"
                          >
                            <StopCircle className="h-3.5 w-3.5" /> Stop
                          </button>
                        )}

                        {exam.status !== 'completed' && (
                          <button
                            type="button"
                            onClick={() => setConfirmState({ exam, action: 'lock' })}
                            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#0a84ff]/15 px-3 py-2 text-xs font-semibold text-[#64a8ff] hover:bg-[#0a84ff]/25 cursor-pointer"
                          >
                            <Lock className="h-3.5 w-3.5" /> Lock
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => setConfirmState({ exam, action: 'delete' })}
                          title="Delete exam"
                          className="inline-flex items-center justify-center rounded-xl bg-red-500/15 p-2 text-red-400 hover:bg-red-500/25 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </SpotlightCard>
                  ))}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {showDetail && selectedExam && (
        <ExamDetailModal exam={selectedExam} dark={darkMode} onClose={() => setDetail(false)} />
      )}

      {confirmState && (
        <ConfirmModal
          title={
            confirmState.action === 'delete'
              ? 'Delete Exam'
              : confirmState.action === 'force-stop'
              ? 'Force Stop Exam'
              : confirmState.action === 'activate'
              ? 'Activate Exam'
              : 'Lock Exam'
          }
          message={
            confirmState.action === 'delete'
              ? `Permanently delete "${confirmState.exam.title}" and all its submissions/violations?`
              : `Are you sure you want to ${confirmState.action.replace('-', ' ')} "${confirmState.exam.title}"?`
          }
          type={confirmState.action === 'activate' ? 'primary' : 'danger'}
          loading={mutating}
          onConfirm={handleConfirm}
          onCancel={() => setConfirmState(null)}
        />
      )}
    </AdminLayout>
  )
}

export default ExamsManagement
