import { motion } from 'framer-motion'
import { AlertCircle, Loader2, Send } from 'lucide-react'
import { useTheme } from '../../contexts/ThemeContext'

export default function ExitConfirmModal({
  onConfirm,
  onCancel,
  answeredCount,
  markedCount = 0,
  totalQuestions,
  isSubmitting = false,
}) {
  const { darkMode } = useTheme()
  const unansweredCount = Math.max(0, totalQuestions - answeredCount)

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/65 backdrop-blur-md">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className={`w-full max-w-md rounded-[26px] border p-6 backdrop-blur-2xl ${
          darkMode
            ? 'border-white/[0.14] bg-[#121217]/96 text-white shadow-[0_28px_72px_rgba(0,0,0,0.85),inset_0_1px_0_0_rgba(255,255,255,0.14)]'
            : 'border-slate-200 bg-white text-slate-900 shadow-2xl'
        }`}
      >
        <div className="flex justify-center mb-4">
          <div
            className={`flex h-12 w-12 items-center justify-center rounded-2xl border ${
              darkMode ? 'border-blue-400/25 bg-blue-500/15 text-blue-300' : 'border-blue-200 bg-blue-50 text-blue-600'
            }`}
          >
            <AlertCircle className="w-6 h-6" />
          </div>
        </div>

        <h2 className="text-xl font-bold text-center tracking-tight">Submit Exam?</h2>
        <p className={`mt-1.5 text-sm text-center ${darkMode ? 'text-zinc-400' : 'text-slate-600'}`}>
          Once submitted, your answers cannot be edited.
        </p>

        <div
          className={`mt-5 rounded-2xl border p-4 space-y-2.5 text-sm ${
            darkMode ? 'border-white/[0.08] bg-white/[0.03]' : 'border-slate-200 bg-slate-50'
          }`}
        >
          <div className="flex justify-between">
            <span className={darkMode ? 'text-zinc-400' : 'text-slate-600'}>Total Questions</span>
            <span className="font-bold">{totalQuestions}</span>
          </div>
          <div className="flex justify-between">
            <span className={darkMode ? 'text-zinc-400' : 'text-slate-600'}>Answered</span>
            <span className="font-bold text-emerald-500">{answeredCount}</span>
          </div>
          {markedCount > 0 && (
            <div className="flex justify-between">
              <span className={darkMode ? 'text-zinc-400' : 'text-slate-600'}>Marked for Review</span>
              <span className="font-bold text-amber-400">{markedCount}</span>
            </div>
          )}
          <div className="flex justify-between">
            <span className={darkMode ? 'text-zinc-400' : 'text-slate-600'}>Unanswered</span>
            <span className={`font-bold ${unansweredCount > 0 ? 'text-rose-400' : ''}`}>
              {unansweredCount}
            </span>
          </div>
        </div>

        {unansweredCount > 0 && (
          <div
            className={`mt-4 rounded-xl border px-3.5 py-2.5 text-xs text-center font-medium ${
              darkMode
                ? 'border-amber-400/25 bg-amber-500/12 text-amber-200'
                : 'border-amber-200 bg-amber-50 text-amber-800'
            }`}
          >
            You still have {unansweredCount} unanswered question{unansweredCount === 1 ? '' : 's'}.
          </div>
        )}

        <div className="mt-6 flex gap-3">
          <button
            type="button"
            disabled={isSubmitting}
            onClick={onCancel}
            className={`flex-1 rounded-full border py-2.5 text-xs sm:text-sm font-semibold transition-colors disabled:opacity-50 ${
              darkMode
                ? 'border-white/[0.12] bg-white/[0.06] text-zinc-200 hover:bg-white/[0.12]'
                : 'border-slate-200 bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            Review Again
          </button>
          <button
            type="button"
            disabled={isSubmitting}
            onClick={onConfirm}
            className="flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-b from-[#0a84ff] to-[#0066cc] py-2.5 text-xs sm:text-sm font-semibold text-white shadow-[0_6px_18px_rgba(10,132,255,0.35)] hover:brightness-110 disabled:opacity-60"
          >
            {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            <span>{isSubmitting ? 'Submitting...' : 'Confirm Submit'}</span>
          </button>
        </div>
      </motion.div>
    </div>
  )
}
