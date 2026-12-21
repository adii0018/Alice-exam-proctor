import { useState } from 'react'
import {
  ArrowUpRight,
  Award,
  Check,
  Clock,
  Copy,
  Edit3,
  FileText,
  Power,
  Trash2,
  Users,
} from 'lucide-react'
import toast from 'react-hot-toast'
import { useTheme } from '../../contexts/ThemeContext'
import ConfirmModal from '../admin/ConfirmModal'

export default function ExamTable({
  exams = [],
  loading = false,
  onAction,
  headerLinkLabel,
  onHeaderLinkClick,
}) {
  const { darkMode } = useTheme()
  const [copiedId, setCopiedId] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)

  const handleCopyCode = (exam) => {
    navigator.clipboard.writeText(exam.code || '')
    setCopiedId(exam.id)
    toast.success(`Copied code ${exam.code}`)
    setTimeout(() => setCopiedId(null), 1600)
  }

  const formatDate = (exam) => {
    const raw = exam.created_at || exam.createdAt
    if (!raw) return 'Recently'
    const date = new Date(raw)
    if (Number.isNaN(date.getTime())) return 'Recently'
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  }

  return (
    <>
      <div
        className={`rounded-[24px] border p-5 sm:p-6 backdrop-blur-2xl ${
          darkMode
            ? 'border-white/[0.11] bg-gradient-to-b from-[#17171b]/90 to-[#0c0c0f]/95 shadow-[0_18px_42px_rgba(0,0,0,0.65),inset_0_1px_0_0_rgba(255,255,255,0.12)]'
            : 'crystal-card-light'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div className="flex items-center gap-3">
            <div
              className={`flex h-10 w-10 items-center justify-center rounded-2xl border ${
                darkMode
                  ? 'border-emerald-400/20 bg-emerald-500/15 text-emerald-300'
                  : 'border-emerald-200 bg-emerald-50 text-emerald-600'
              }`}
            >
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h3 className={`text-base font-semibold tracking-tight ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                Your Assessments
              </h3>
              <p className={`text-xs ${darkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
                {exams.length} exam{exams.length === 1 ? '' : 's'} configured
              </p>
            </div>
          </div>

          {headerLinkLabel && onHeaderLinkClick && (
            <button
              type="button"
              onClick={onHeaderLinkClick}
              className={`inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
                darkMode
                  ? 'border-white/[0.12] bg-white/[0.06] text-zinc-200 hover:bg-white/[0.12]'
                  : 'border-black/[0.08] bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              <span>{headerLinkLabel}</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((row) => (
              <div
                key={row}
                className={`h-20 animate-pulse rounded-2xl ${darkMode ? 'bg-white/[0.05]' : 'bg-slate-100'}`}
              />
            ))}
          </div>
        ) : exams.length === 0 ? (
          <div
            className={`rounded-2xl border border-dashed py-12 px-4 text-center ${
              darkMode ? 'border-white/[0.1] bg-white/[0.02]' : 'border-slate-200 bg-slate-50/70'
            }`}
          >
            <FileText className={`w-9 h-9 mx-auto mb-2.5 ${darkMode ? 'text-zinc-500' : 'text-slate-400'}`} />
            <p className={`text-sm font-semibold ${darkMode ? 'text-zinc-200' : 'text-slate-700'}`}>
              No exams match right now
            </p>
            <p className={`text-xs mt-1 ${darkMode ? 'text-zinc-500' : 'text-slate-500'}`}>
              Use Create Exam to publish an assessment and generate its student access code.
            </p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {exams.map((exam) => {
              const isActive = exam.is_active !== false
              return (
                <div
                  key={exam.id}
                  className={`flex flex-col gap-3 rounded-2xl border p-4 sm:flex-row sm:items-center sm:justify-between transition-colors ${
                    darkMode
                      ? 'border-white/[0.08] bg-white/[0.03] hover:bg-white/[0.06]'
                      : 'border-black/[0.05] bg-slate-50/80 hover:bg-slate-100/80'
                  }`}
                >
                  <div className="min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className={`truncate text-sm font-semibold ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                        {exam.title}
                      </h4>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10.5px] font-semibold ${
                          isActive
                            ? darkMode
                              ? 'border-emerald-400/25 bg-emerald-500/15 text-emerald-300'
                              : 'border-emerald-200 bg-emerald-50 text-emerald-700'
                            : darkMode
                            ? 'border-white/10 bg-white/[0.06] text-zinc-400'
                            : 'border-slate-200 bg-slate-100 text-slate-500'
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            isActive ? 'bg-emerald-400' : exam.deactivated_reason === 'auto_expired' ? 'bg-amber-400' : 'bg-zinc-400'
                          }`}
                        />
                        {isActive
                          ? 'Active (24h auto-pause)'
                          : exam.deactivated_reason === 'auto_expired'
                          ? 'Auto-paused (24h)'
                          : 'Inactive'}
                      </span>
                    </div>

                    <div className={`flex flex-wrap items-center gap-x-4 gap-y-1 text-xs ${darkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
                      <button
                        type="button"
                        onClick={() => handleCopyCode(exam)}
                        className={`inline-flex items-center gap-1 rounded-lg px-2 py-0.5 font-mono text-[11px] font-semibold transition-colors ${
                          darkMode
                            ? 'bg-white/[0.07] text-emerald-300 hover:bg-white/[0.12]'
                            : 'bg-white text-emerald-700 border border-black/[0.06] hover:bg-slate-100'
                        }`}
                        title="Copy exam code"
                      >
                        {copiedId === exam.id ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                        {exam.code}
                      </button>

                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        {exam.duration || 30} min
                      </span>

                      <span>{exam.questions?.length || 0} questions</span>

                      <span className="inline-flex items-center gap-1">
                        <Users className="w-3.5 h-3.5" />
                        {exam.submissions_count || 0} submitted
                      </span>

                      <span className="hidden md:inline">{formatDate(exam)}</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => onAction?.('toggle', exam)}
                      title={isActive ? 'Pause exam' : 'Activate exam'}
                      className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                        isActive
                          ? darkMode
                            ? 'border-amber-400/20 bg-amber-500/10 text-amber-300 hover:bg-amber-500/20'
                            : 'border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-100'
                          : darkMode
                          ? 'border-emerald-400/20 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20'
                          : 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                      }`}
                    >
                      <Power className="w-3.5 h-3.5" />
                      <span>{isActive ? 'Pause' : 'Activate'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onAction?.('results', exam)}
                      title="View results"
                      className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                        darkMode
                          ? 'border-white/[0.1] bg-white/[0.05] text-zinc-200 hover:bg-white/[0.1]'
                          : 'border-black/[0.07] bg-white text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <Award className="w-3.5 h-3.5 text-sky-400" />
                      <span className="hidden lg:inline">Results</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onAction?.('edit', exam)}
                      title="Edit exam"
                      className={`flex h-8 w-8 items-center justify-center rounded-xl border transition-colors ${
                        darkMode
                          ? 'border-white/[0.1] bg-white/[0.05] text-zinc-300 hover:bg-white/[0.1]'
                          : 'border-black/[0.07] bg-white text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => setDeleteTarget(exam)}
                      title="Delete exam"
                      className={`flex h-8 w-8 items-center justify-center rounded-xl border transition-colors ${
                        darkMode
                          ? 'border-rose-500/20 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20'
                          : 'border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100'
                      }`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {deleteTarget && (
        <ConfirmModal
          onCancel={() => setDeleteTarget(null)}
          onConfirm={() => {
            const target = deleteTarget
            setDeleteTarget(null)
            if (target) onAction?.('delete', target)
          }}
          title="Delete Exam"
          message={`Are you sure you want to delete "${deleteTarget?.title || 'this exam'}"? All related submissions may no longer appear.`}
          confirmText="Delete Exam"
          type="danger"
        />
      )}
    </>
  )
}
