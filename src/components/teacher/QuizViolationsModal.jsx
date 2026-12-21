import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { motion } from 'framer-motion'
import {
  AlertCircle,
  AlertOctagon,
  AlertTriangle,
  Brain,
  ChevronDown,
  ChevronUp,
  Clock,
  Eye,
  EyeOff,
  Maximize,
  MonitorOff,
  Shield,
  Users,
  Volume2,
  X,
} from 'lucide-react'
import toast from 'react-hot-toast'
import { flagAPI } from '../../utils/api'
import { useTheme } from '../../contexts/ThemeContext'
import useViolationWebSocket from '../../hooks/useViolationWebSocket'

const V_INFO = {
  MULTIPLE_FACES: { label: 'Multiple Faces', icon: Users, tone: 'rose' },
  FACE_MISSING: { label: 'No Face Detected', icon: EyeOff, tone: 'amber' },
  NO_FACE: { label: 'No Face Detected', icon: EyeOff, tone: 'amber' },
  LOOKING_AWAY: { label: 'Looking Away', icon: Eye, tone: 'amber' },
  TAB_SWITCH: { label: 'Tab Switch', icon: MonitorOff, tone: 'sky' },
  WINDOW_BLUR: { label: 'Window Blur', icon: MonitorOff, tone: 'sky' },
  FULLSCREEN_EXIT: { label: 'Fullscreen Exit', icon: Maximize, tone: 'amber' },
  AUDIO_ANOMALY: { label: 'Audio Anomaly', icon: Volume2, tone: 'amber' },
  VOICE_DETECTED: { label: 'Voice Detected', icon: Volume2, tone: 'amber' },
  SUSPICIOUS_BEHAVIOR: { label: 'Suspicious Behavior', icon: Brain, tone: 'violet' },
}

const SEV_ORDER = { high: 3, medium: 2, low: 1 }

function formatTimestamp(raw) {
  if (!raw) return '—'
  const d = new Date(raw)
  if (Number.isNaN(d.getTime())) return String(raw)
  return d.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function summarizeStudent(student) {
  const byType = {}
  let highestSev = 'low'
  let latestTimestamp = null

  for (const v of student.violations || []) {
    const type = v.type || v.violation_type || 'UNKNOWN'
    const sev = String(v.severity || 'medium').toLowerCase()
    if ((SEV_ORDER[sev] || 0) > (SEV_ORDER[highestSev] || 0)) {
      highestSev = sev
    }
    if (v.timestamp && (!latestTimestamp || String(v.timestamp) > String(latestTimestamp))) {
      latestTimestamp = v.timestamp
    }
    if (!byType[type]) {
      byType[type] = { type, count: 0, severity: sev, latestTimestamp: v.timestamp }
    }
    byType[type].count += 1
    if ((SEV_ORDER[sev] || 0) > (SEV_ORDER[byType[type].severity] || 0)) {
      byType[type].severity = sev
    }
  }

  const breakdown = Object.values(byType).sort(
    (a, b) => b.count - a.count || (SEV_ORDER[b.severity] || 0) - (SEV_ORDER[a.severity] || 0)
  )

  return {
    ...student,
    totalCount: (student.violations || []).length,
    highestSev,
    latestTimestamp,
    breakdown,
  }
}

export default function QuizViolationsModal({ quiz, onClose }) {
  const { darkMode } = useTheme()
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [sevFilter, setSevFilter] = useState('all')
  const [expandedStudentId, setExpandedStudentId] = useState(null)
  const [retentionMeta, setRetentionMeta] = useState({
    expired: false,
    expiresAt: null,
    retentionDays: 7,
  })
  const knownKeysRef = useRef(new Set())

  const quizId = useMemo(() => String(quiz.id || quiz._id || ''), [quiz.id, quiz._id])
  const buildKey = (sid, v) => `${sid}|${v.type || v.violation_type || 'UNKNOWN'}|${v.timestamp || ''}`

  useEffect(() => {
    if (!quizId) {
      setData([])
      setLoading(false)
      return
    }
    knownKeysRef.current = new Set()
    flagAPI
      .getByQuizStudents(quizId)
      .then((res) => {
        const students = res.data.students || []
        students.forEach((s) =>
          (s.violations || []).forEach((v) => knownKeysRef.current.add(buildKey(s.student_id, v)))
        )
        setData(students)
        setRetentionMeta({
          expired: Boolean(res.data?.violations_expired),
          expiresAt: res.data?.violations_expires_at || null,
          retentionDays: res.data?.retention_days || 7,
        })
      })
      .catch(() => toast.error('Failed to load violation details'))
      .finally(() => setLoading(false))
  }, [quizId])

  useViolationWebSocket({
    enabled: Boolean(quizId),
    onViolation: (violation) => {
      if (String(violation.quiz_id || '') !== quizId) return
      const sid = String(violation.student_id || '')
      const vRec = {
        type: violation.violation_type || violation.type || 'UNKNOWN',
        severity: String(violation.severity || 'medium').toLowerCase(),
        face_count: violation.face_count ?? null,
        metadata: violation.metadata || {},
        timestamp: violation.timestamp || new Date().toISOString(),
      }
      const key = buildKey(sid, vRec)
      if (knownKeysRef.current.has(key)) return
      knownKeysRef.current.add(key)
      setData((prev) => {
        const next = [...prev]
        const idx = next.findIndex((s) => String(s.student_id) === sid)
        if (idx >= 0) {
          next[idx] = { ...next[idx], violations: [vRec, ...(next[idx].violations || [])] }
        } else {
          next.unshift({
            student_id: sid,
            student_name: violation.student_name || 'Unknown Student',
            student_email: '',
            violations: [vRec],
          })
        }
        return next
      })
    },
  })

  const studentCards = useMemo(() => {
    const summarized = data.map(summarizeStudent)
    if (sevFilter === 'all') return summarized
    return summarized
      .map((student) => {
        const filteredViolations = (student.violations || []).filter(
          (v) => String(v.severity || 'medium').toLowerCase() === sevFilter
        )
        return filteredViolations.length ? summarizeStudent({ ...student, violations: filteredViolations }) : null
      })
      .filter(Boolean)
  }, [data, sevFilter])

  const allSummarized = useMemo(() => data.map(summarizeStudent), [data])
  const totalViolations = data.reduce((sum, st) => sum + (st.violations || []).length, 0)
  const highTotal = data.reduce(
    (sum, st) => sum + (st.violations || []).filter((v) => String(v.severity).toLowerCase() === 'high').length,
    0
  )

  const sevPillClass = (sev) => {
    if (sev === 'high') {
      return darkMode
        ? 'border-rose-400/30 bg-rose-500/18 text-rose-300'
        : 'border-rose-200 bg-rose-50 text-rose-700'
    }
    if (sev === 'medium') {
      return darkMode
        ? 'border-amber-400/30 bg-amber-500/18 text-amber-300'
        : 'border-amber-200 bg-amber-50 text-amber-700'
    }
    return darkMode
      ? 'border-sky-400/30 bg-sky-500/18 text-sky-300'
      : 'border-sky-200 bg-sky-50 text-sky-700'
  }

  const modalTree = (
    <div
      onClick={(e) => e.target === e.currentTarget && onClose()}
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/70 backdrop-blur-md"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 16 }}
        transition={{ type: 'spring', stiffness: 320, damping: 28 }}
        className={`flex flex-col w-full max-w-4xl max-h-[88vh] overflow-hidden rounded-[26px] border backdrop-blur-2xl ${
          darkMode
            ? 'border-white/[0.14] bg-[#101014]/96 text-zinc-100 shadow-[0_28px_72px_rgba(0,0,0,0.85),inset_0_1px_0_0_rgba(255,255,255,0.14)]'
            : 'border-black/[0.08] bg-white/96 text-slate-900 shadow-[0_24px_60px_rgba(15,23,42,0.2)]'
        }`}
      >
        {/* Header */}
        <div
          className={`flex items-start justify-between gap-4 px-6 py-5 border-b ${
            darkMode ? 'border-white/[0.08] bg-white/[0.02]' : 'border-black/[0.06] bg-slate-50/80'
          }`}
        >
          <div className="min-w-0 space-y-2">
            <div className="flex items-center gap-3">
              <span
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border ${
                  darkMode
                    ? 'border-rose-400/25 bg-rose-500/15 text-rose-300'
                    : 'border-rose-200 bg-rose-50 text-rose-600'
                }`}
              >
                <AlertTriangle className="w-5 h-5" />
              </span>
              <div className="min-w-0">
                <h2 className="text-lg font-bold tracking-tight truncate">Violation Report</h2>
                <p className={`text-xs truncate ${darkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
                  {quiz.name}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                  darkMode ? 'border-sky-400/25 bg-sky-500/15 text-sky-300' : 'border-sky-200 bg-sky-50 text-sky-700'
                }`}
              >
                {data.length} student{data.length === 1 ? '' : 's'}
              </span>
              <span
                className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                  darkMode
                    ? 'border-amber-400/25 bg-amber-500/15 text-amber-300'
                    : 'border-amber-200 bg-amber-50 text-amber-700'
                }`}
              >
                {totalViolations} total violation{totalViolations === 1 ? '' : 's'}
              </span>
              {highTotal > 0 && (
                <span
                  className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${sevPillClass('high')}`}
                >
                  {highTotal} high severity
                </span>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-colors ${
              darkMode
                ? 'border-white/[0.1] bg-white/[0.06] text-zinc-400 hover:text-white'
                : 'border-black/[0.08] bg-white text-slate-500 hover:text-slate-900'
            }`}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Severity Filter Bar */}
        {!loading && data.length > 0 && (
          <div
            className={`flex flex-wrap items-center gap-2 px-6 py-3 border-b ${
              darkMode ? 'border-white/[0.07] bg-white/[0.015]' : 'border-black/[0.05] bg-slate-50/50'
            }`}
          >
            <span className={`text-xs font-medium mr-1 ${darkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
              Severity:
            </span>
            {['all', 'high', 'medium', 'low'].map((level) => {
              const active = sevFilter === level
              const count =
                level === 'all'
                  ? allSummarized.length
                  : allSummarized.filter((s) =>
                      (s.violations || []).some((v) => String(v.severity).toLowerCase() === level)
                    ).length

              return (
                <button
                  key={level}
                  type="button"
                  onClick={() => setSevFilter(level)}
                  className={`rounded-full px-3.5 py-1 text-xs font-semibold capitalize transition-all ${
                    active
                      ? 'bg-rose-500 text-white shadow-sm'
                      : darkMode
                      ? 'bg-white/[0.06] text-zinc-400 hover:text-white'
                      : 'bg-slate-200/70 text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {level} ({count})
                </button>
              )
            })}
          </div>
        )}

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6">
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[1, 2].map((i) => (
                <div
                  key={i}
                  className={`h-44 animate-pulse rounded-[22px] ${darkMode ? 'bg-white/[0.05]' : 'bg-slate-100'}`}
                />
              ))}
            </div>
          ) : studentCards.length === 0 ? (
            <div className="py-12 px-4 text-center max-w-md mx-auto">
              <Shield
                className={`w-12 h-12 mx-auto mb-3 ${
                  retentionMeta.expired ? 'text-amber-400' : 'text-emerald-400'
                }`}
              />
              {retentionMeta.expired ? (
                <>
                  <h3 className={`text-base font-bold ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                    Violation Logs Automatically Removed ({retentionMeta.retentionDays}-Day Policy)
                  </h3>
                  <p className={`mt-2 text-xs leading-relaxed ${darkMode ? 'text-zinc-400' : 'text-slate-600'}`}>
                    Student violation records for this exam expired after {retentionMeta.retentionDays} days from exam creation
                    {retentionMeta.expiresAt
                      ? ` (${new Date(retentionMeta.expiresAt).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })})`
                      : ''}{' '}
                    and were automatically deleted to save database space. The exam and student results remain saved.
                  </p>
                </>
              ) : (
                <>
                  <h3 className={`text-base font-bold ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                    {sevFilter !== 'all' ? `No ${sevFilter} severity violations` : 'No violations for this exam'}
                  </h3>
                  <p className={`mt-1 text-xs ${darkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
                    {sevFilter !== 'all'
                      ? 'Try switching to All severities.'
                      : 'All student sessions were clean.'}
                  </p>
                </>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {studentCards.map((student) => {
                const isExpanded = expandedStudentId === student.student_id
                const initials = (student.student_name || 'ST')
                  .split(' ')
                  .filter(Boolean)
                  .map((n) => n[0])
                  .join('')
                  .toUpperCase()
                  .slice(0, 2)
                const SevIcon =
                  student.highestSev === 'high'
                    ? AlertOctagon
                    : student.highestSev === 'medium'
                    ? AlertTriangle
                    : AlertCircle

                return (
                  <div
                    key={student.student_id}
                    className={`rounded-[22px] border p-5 transition-all ${
                      darkMode
                        ? 'border-white/[0.1] bg-gradient-to-b from-[#17171d]/90 to-[#0e0e12]/95'
                        : 'border-black/[0.07] bg-slate-50/90'
                    }`}
                  >
                    {/* Student Header */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-rose-400 to-amber-500 text-xs font-bold text-slate-950">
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
                        className={`inline-flex items-center gap-1 shrink-0 rounded-full border px-2.5 py-0.5 text-[10.5px] font-semibold uppercase ${sevPillClass(
                          student.highestSev
                        )}`}
                      >
                        <SevIcon className="w-3 h-3" />
                        {student.highestSev}
                      </span>
                    </div>

                    {/* Violation Summary Row */}
                    <div className="mt-4 grid grid-cols-2 gap-2">
                      <div
                        className={`rounded-xl border px-3 py-2 ${
                          darkMode ? 'border-white/[0.08] bg-white/[0.03]' : 'border-black/[0.06] bg-white'
                        }`}
                      >
                        <p className="text-base font-bold text-rose-400">{student.totalCount}</p>
                        <p className={`text-[10.5px] ${darkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
                          Total Violations
                        </p>
                      </div>

                      <div
                        className={`rounded-xl border px-3 py-2 ${
                          darkMode ? 'border-white/[0.08] bg-white/[0.03]' : 'border-black/[0.06] bg-white'
                        }`}
                      >
                        <p className={`text-base font-bold ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                          {student.breakdown.length}
                        </p>
                        <p className={`text-[10.5px] ${darkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
                          Alert Types
                        </p>
                      </div>
                    </div>

                    {/* Per-type breakdown chips */}
                    <div className="mt-3.5 space-y-2">
                      {student.breakdown.map((item) => {
                        const info = V_INFO[item.type] || { label: item.type, icon: AlertTriangle }
                        const VIcon = info.icon
                        return (
                          <div
                            key={item.type}
                            className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs ${
                              darkMode
                                ? 'border-white/[0.07] bg-white/[0.025]'
                                : 'border-black/[0.05] bg-white'
                            }`}
                          >
                            <span className="inline-flex items-center gap-2 min-w-0 font-medium">
                              <VIcon className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                              <span className="truncate">{info.label}</span>
                            </span>
                            <div className="flex items-center gap-2 shrink-0">
                              <span
                                className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase ${sevPillClass(
                                  item.severity
                                )}`}
                              >
                                {item.severity}
                              </span>
                              <span
                                className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                                  darkMode ? 'bg-white/[0.1] text-white' : 'bg-slate-200 text-slate-800'
                                }`}
                              >
                                ×{item.count}
                              </span>
                            </div>
                          </div>
                        )
                      })}
                    </div>

                    {/* Footer + expandable recent event log */}
                    <div
                      className={`mt-4 pt-3 border-t flex items-center justify-between text-[11px] ${
                        darkMode ? 'border-white/[0.08] text-zinc-400' : 'border-black/[0.06] text-slate-500'
                      }`}
                    >
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        Last: {formatTimestamp(student.latestTimestamp)}
                      </span>

                      <button
                        type="button"
                        onClick={() =>
                          setExpandedStudentId(isExpanded ? null : student.student_id)
                        }
                        className={`inline-flex items-center gap-1 font-semibold ${
                          darkMode ? 'text-sky-400 hover:text-sky-300' : 'text-sky-600'
                        }`}
                      >
                        <span>{isExpanded ? 'Hide Timeline' : 'Timeline'}</span>
                        {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                      </button>
                    </div>

                    {isExpanded && (
                      <div
                        className={`mt-3 rounded-xl border p-3 space-y-1.5 max-h-40 overflow-y-auto text-[11px] ${
                          darkMode
                            ? 'border-white/[0.08] bg-black/30 text-zinc-300'
                            : 'border-black/[0.06] bg-white text-slate-700'
                        }`}
                      >
                        {(student.violations || []).map((v, vIdx) => {
                          const info = V_INFO[v.type] || { label: v.type }
                          return (
                            <div key={vIdx} className="flex items-center justify-between gap-2">
                              <span className="truncate">{info.label}</span>
                              <span className="opacity-70 shrink-0">{formatTimestamp(v.timestamp)}</span>
                            </div>
                          )
                        })}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </motion.div>
    </div>
  )

  return typeof document !== 'undefined' ? createPortal(modalTree, document.body) : modalTree
}
