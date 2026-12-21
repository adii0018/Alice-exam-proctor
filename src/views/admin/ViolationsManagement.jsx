import { useState, useEffect, useCallback, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  AlertTriangle,
  Download,
  Eye,
  Calendar,
  User,
  FileText,
  X,
  CheckCircle,
  XCircle,
  RefreshCw,
} from 'lucide-react'
import toast from 'react-hot-toast'
import AdminLayout from '../../components/admin/AdminLayout'
import { useTheme } from '../../contexts/ThemeContext'
import { adminAPI } from '../../utils/api'

const getSeverityBadge = (sev, dark) => {
  const styles = {
    low: dark ? 'bg-amber-500/15 text-amber-300 border-amber-500/30' : 'bg-amber-50 text-amber-700 border-amber-200',
    medium: dark ? 'bg-orange-500/15 text-orange-300 border-orange-500/30' : 'bg-orange-50 text-orange-700 border-orange-200',
    high: dark ? 'bg-red-500/15 text-red-400 border-red-500/30' : 'bg-red-50 text-red-700 border-red-200',
    critical: dark ? 'bg-red-600/25 text-red-300 border-red-500/40' : 'bg-red-100 text-red-800 border-red-300',
  }
  return `border ${styles[sev] || styles.medium}`
}

function inDateRange(ts, range) {
  if (range === 'all' || !ts) return true
  const d = new Date(ts)
  const now = new Date()
  if (range === 'today') return d.toDateString() === now.toDateString()
  if (range === 'week') {
    const w = new Date(now)
    w.setDate(now.getDate() - 7)
    return d >= w
  }
  if (range === 'month') {
    const m = new Date(now)
    m.setMonth(now.getMonth() - 1)
    return d >= m
  }
  return true
}

const ViolationDetailModal = ({ v, onClose, onAction, dark, updating }) => (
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
        className={`relative w-full max-w-md rounded-[24px] border p-6 backdrop-blur-2xl shadow-2xl ${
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

        <h3 className={`text-lg font-bold ${dark ? 'text-white' : 'text-slate-900'}`}>
          {v.violation_type?.replace(/[-_]/g, ' ').toUpperCase()}
        </h3>
        <div className="mt-2 flex items-center gap-2">
          <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${getSeverityBadge(v.severity, dark)}`}>
            {v.severity}
          </span>
          <span className={`text-xs font-semibold capitalize ${v.status === 'resolved' ? 'text-[#30d158]' : v.status === 'active' ? 'text-red-400' : 'text-zinc-400'}`}>
            ● {v.status}
          </span>
        </div>

        <div className="mt-5 space-y-2.5">
          {[
            { icon: User, label: 'Student', value: v.student_name || 'Unknown' },
            { icon: FileText, label: 'Exam', value: v.exam_title || 'Unknown' },
            { icon: Calendar, label: 'Time', value: v.timestamp ? new Date(v.timestamp).toLocaleString('en-IN') : 'N/A' },
          ].map(({ icon: Icon, label, value }) => (
            <div key={label} className={`flex items-center gap-3 rounded-2xl border px-3.5 py-2.5 ${dark ? 'border-white/[0.08] bg-white/[0.03]' : 'border-black/[0.06] bg-slate-50'}`}>
              <Icon className={`h-4 w-4 shrink-0 ${dark ? 'text-zinc-400' : 'text-slate-500'}`} />
              <span className={`w-16 text-xs ${dark ? 'text-zinc-400' : 'text-slate-500'}`}>{label}</span>
              <span className={`truncate text-xs sm:text-sm font-medium ${dark ? 'text-white' : 'text-slate-900'}`}>{value}</span>
            </div>
          ))}
        </div>

        {v.status === 'active' && (
          <div className="mt-5 flex gap-2.5">
            <button
              type="button"
              disabled={updating}
              onClick={() => onAction(v, 'resolve')}
              className="flex flex-1 items-center justify-center gap-2 rounded-full bg-emerald-500/20 py-2.5 text-xs font-semibold text-[#30d158] hover:bg-emerald-500/30 cursor-pointer"
            >
              <CheckCircle className="h-4 w-4" /> Mark Resolved
            </button>
            <button
              type="button"
              disabled={updating}
              onClick={() => onAction(v, 'dismiss')}
              className={`flex flex-1 items-center justify-center gap-2 rounded-full border py-2.5 text-xs font-semibold cursor-pointer ${
                dark ? 'border-white/10 bg-white/[0.05] text-zinc-300 hover:bg-white/[0.1]' : 'border-black/10 bg-slate-100 text-slate-700'
              }`}
            >
              <XCircle className="h-4 w-4" /> Dismiss
            </button>
          </div>
        )}
      </motion.div>
    </div>
  </AnimatePresence>
)

const ViolationsManagement = () => {
  const { darkMode } = useTheme()
  const [violations, setViolations] = useState([])
  const [filters, setFilters] = useState({ type: 'all', severity: 'all', status: 'all', dateRange: 'all' })
  const [selectedV, setSelectedV] = useState(null)
  const [showDetail, setDetail] = useState(false)
  const [loading, setLoading] = useState(true)
  const [updating, setUpdating] = useState(false)
  const [error, setError] = useState('')

  const fetchViolations = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const res = await adminAPI.getViolations()
      setViolations(res.data?.violations || [])
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load violations from MongoDB')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchViolations()
  }, [fetchViolations])

  const filtered = useMemo(() => {
    return violations.filter((v) => {
      const vType = (v.violation_type || '').toLowerCase().replace(/_/g, '-')
      if (filters.type !== 'all' && vType !== filters.type) return false
      if (filters.severity !== 'all' && v.severity !== filters.severity) return false
      if (filters.status !== 'all' && v.status !== filters.status) return false
      if (filters.dateRange !== 'all' && !inDateRange(v.timestamp, filters.dateRange)) return false
      return true
    })
  }, [violations, filters])

  const handleAction = async (v, action) => {
    setUpdating(true)
    try {
      const res = await adminAPI.violationAction(v._id, action)
      const nextStatus = res.data?.status || (action === 'resolve' ? 'resolved' : 'dismissed')
      setViolations((prev) => prev.map((x) => (x._id === v._id ? { ...x, status: nextStatus } : x)))
      setDetail(false)
      toast.success(`Violation marked as ${nextStatus}`)
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to update violation')
    } finally {
      setUpdating(false)
    }
  }

  const exportViolations = () => {
    const rows = [
      ['Timestamp', 'Student', 'Exam', 'Type', 'Severity', 'Status'],
      ...filtered.map((v) => [
        v.timestamp ? new Date(v.timestamp).toLocaleString() : 'N/A',
        `"${(v.student_name || 'Unknown').replace(/"/g, '""')}"`,
        `"${(v.exam_title || 'Unknown').replace(/"/g, '""')}"`,
        v.violation_type,
        v.severity,
        v.status,
      ]),
    ]
    const csv = rows.map((r) => r.join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `alice-violations-${Date.now()}.csv`
    a.click()
    URL.revokeObjectURL(url)
    toast.success(`Exported ${filtered.length} violations`)
  }

  const setF = (key, val) => setFilters((prev) => ({ ...prev, [key]: val }))

  const cardSurface = darkMode
    ? 'border-white/[0.12] bg-gradient-to-b from-[#17171b]/90 to-[#0a0a0c]/95 shadow-[0_18px_42px_rgba(0,0,0,0.68),inset_0_1px_0_0_rgba(255,255,255,0.13)]'
    : 'border-black/[0.06] bg-white/80 shadow-[0_12px_32px_rgba(15,23,42,0.05),inset_0_1px_0_0_rgba(255,255,255,0.9)]'

  const controlCls = `rounded-xl border px-3.5 py-2 text-sm outline-none transition-colors ${
    darkMode
      ? 'border-white/[0.1] bg-white/[0.04] text-zinc-100 focus:border-[#0a84ff]'
      : 'border-black/[0.08] bg-white text-slate-900 focus:border-[#0a84ff]'
  }`

  return (
    <AdminLayout title="Violations">
      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className={`text-2xl sm:text-3xl font-bold tracking-tight ${darkMode ? 'text-white' : 'text-slate-900'}`}>
              Proctoring Violations
            </h1>
            <p className={`mt-1 text-sm ${darkMode ? 'text-zinc-400' : 'text-slate-600'}`}>
              Real alerts logged across exams — resolve or dismiss directly in MongoDB
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={fetchViolations}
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
              onClick={exportViolations}
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-b from-[#0a84ff] to-[#0066cc] px-4 py-2 text-xs sm:text-sm font-semibold text-white shadow-md hover:brightness-110 cursor-pointer"
            >
              <Download className="h-4 w-4" />
              <span>Export ({filtered.length})</span>
            </button>
          </div>
        </div>

        {error && (
          <div className={`flex items-center justify-between rounded-2xl border px-4 py-3 text-sm ${darkMode ? 'border-red-500/30 bg-red-500/10 text-red-300' : 'border-red-200 bg-red-50 text-red-700'}`}>
            <span>{error}</span>
            <button type="button" onClick={fetchViolations} className="text-xs font-semibold underline cursor-pointer">
              Retry
            </button>
          </div>
        )}

        {/* Severity summary */}
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {['low', 'medium', 'high', 'critical'].map((sev) => (
            <button
              key={sev}
              type="button"
              onClick={() => setF('severity', filters.severity === sev ? 'all' : sev)}
              className={`rounded-[22px] border p-4 text-center backdrop-blur-2xl transition-all cursor-pointer ${cardSurface} ${
                filters.severity === sev ? 'ring-2 ring-[#0a84ff]' : ''
              }`}
            >
              <div className={`text-2xl font-bold tabular-nums ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                {loading ? '—' : violations.filter((v) => v.severity === sev).length}
              </div>
              <div className={`mt-1 text-[11px] font-semibold uppercase tracking-wider ${darkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
                {sev}
              </div>
            </button>
          ))}
        </div>

        {/* Filters */}
        <div className={`rounded-[22px] border p-4 backdrop-blur-2xl ${cardSurface}`}>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-4">
            {[
              {
                key: 'type',
                opts: [
                  ['all', 'All Types'],
                  ['multiple-faces', 'Multiple Faces'],
                  ['no-face', 'No Face'],
                  ['looking-away', 'Looking Away'],
                  ['tab-switch', 'Tab Switch'],
                  ['fullscreen-exit', 'Fullscreen Exit'],
                ],
              },
              {
                key: 'severity',
                opts: [
                  ['all', 'All Severities'],
                  ['low', 'Low'],
                  ['medium', 'Medium'],
                  ['high', 'High'],
                  ['critical', 'Critical'],
                ],
              },
              {
                key: 'status',
                opts: [
                  ['all', 'All Status'],
                  ['active', 'Active'],
                  ['resolved', 'Resolved'],
                  ['dismissed', 'Dismissed'],
                ],
              },
              {
                key: 'dateRange',
                opts: [
                  ['all', 'All Time'],
                  ['today', 'Today'],
                  ['week', 'This Week'],
                  ['month', 'This Month'],
                ],
              },
            ].map(({ key, opts }) => (
              <select key={key} value={filters[key]} onChange={(e) => setF(key, e.target.value)} className={controlCls}>
                {opts.map(([val, label]) => (
                  <option key={val} value={val}>
                    {label}
                  </option>
                ))}
              </select>
            ))}
          </div>
        </div>

        {/* Violations List */}
        <div className="space-y-3">
          {loading ? (
            [...Array(4)].map((_, i) => <div key={i} className={`h-24 animate-pulse rounded-[22px] border ${cardSurface}`} />)
          ) : (
            filtered.map((v) => (
              <div key={v._id} className={`flex items-center justify-between gap-4 rounded-[22px] border p-4 sm:p-5 backdrop-blur-2xl ${cardSurface}`}>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className={`text-sm font-bold ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                      {v.violation_type?.replace(/[-_]/g, ' ').toUpperCase()}
                    </h3>
                    <span className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize ${getSeverityBadge(v.severity, darkMode)}`}>
                      {v.severity}
                    </span>
                    <span className={`text-xs font-semibold capitalize ${v.status === 'resolved' ? 'text-[#30d158]' : v.status === 'active' ? 'text-red-400' : 'text-zinc-400'}`}>
                      ● {v.status}
                    </span>
                  </div>
                  <div className={`mt-1.5 flex flex-wrap gap-4 text-xs ${darkMode ? 'text-zinc-400' : 'text-slate-600'}`}>
                    <span className="flex items-center gap-1"><User className="h-3.5 w-3.5" /> {v.student_name}</span>
                    <span className="flex items-center gap-1"><FileText className="h-3.5 w-3.5" /> {v.exam_title}</span>
                    <span className="flex items-center gap-1"><Calendar className="h-3.5 w-3.5" /> {v.timestamp ? new Date(v.timestamp).toLocaleString('en-IN') : 'N/A'}</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setSelectedV(v)
                    setDetail(true)
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold cursor-pointer ${
                    darkMode ? 'border-white/10 bg-white/[0.05] text-zinc-200 hover:bg-white/[0.1]' : 'border-black/10 bg-slate-100 text-slate-800'
                  }`}
                >
                  <Eye className="h-3.5 w-3.5" /> Inspect
                </button>
              </div>
            ))
          )}

          {!loading && filtered.length === 0 && (
            <div className={`rounded-[24px] border py-14 text-center backdrop-blur-2xl ${cardSurface}`}>
              <AlertTriangle className={`mx-auto mb-3 h-10 w-10 ${darkMode ? 'text-zinc-500' : 'text-slate-400'}`} />
              <p className={`text-sm font-semibold ${darkMode ? 'text-white' : 'text-slate-900'}`}>No violations found</p>
              <p className={`mt-1 text-xs ${darkMode ? 'text-zinc-400' : 'text-slate-500'}`}>Proctoring events will appear here when triggered.</p>
            </div>
          )}
        </div>
      </div>

      {showDetail && selectedV && (
        <ViolationDetailModal
          v={selectedV}
          dark={darkMode}
          updating={updating}
          onClose={() => setDetail(false)}
          onAction={handleAction}
        />
      )}
    </AdminLayout>
  )
}

export default ViolationsManagement
