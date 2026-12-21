import { createPortal } from 'react-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { AlertTriangle, X, Loader2 } from 'lucide-react'
import { useTheme } from '../../contexts/ThemeContext'

const ConfirmModal = ({
  title,
  message,
  onConfirm,
  onCancel,
  type = 'danger',
  confirmText = 'Confirm',
  loading = false,
}) => {
  const { darkMode } = useTheme()

  const buttonClasses =
    type === 'danger'
      ? 'bg-gradient-to-b from-red-500 to-red-600 text-white shadow-[0_6px_18px_rgba(239,68,68,0.35)] hover:brightness-110'
      : 'bg-gradient-to-b from-[#0a84ff] to-[#0066cc] text-white shadow-[0_6px_18px_rgba(10,132,255,0.35)] hover:brightness-110'

  const modalTree = (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={loading ? undefined : onCancel}
          className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        />

        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 16 }}
          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
          className={`relative w-full max-w-md rounded-[24px] border p-6 backdrop-blur-2xl shadow-2xl ${
            darkMode
              ? 'border-white/[0.14] bg-[#131317]/95 text-zinc-100 shadow-[0_28px_70px_rgba(0,0,0,0.85),inset_0_1px_0_0_rgba(255,255,255,0.12)]'
              : 'border-black/[0.08] bg-white/95 text-slate-900'
          }`}
        >
          <button
            type="button"
            disabled={loading}
            onClick={onCancel}
            aria-label="Close modal"
            className={`absolute top-4 right-4 flex h-8 w-8 items-center justify-center rounded-full transition-colors cursor-pointer ${
              darkMode ? 'bg-white/[0.06] text-zinc-400 hover:text-white' : 'bg-black/[0.05] text-slate-500 hover:text-slate-900'
            }`}
          >
            <X className="h-4 w-4" />
          </button>

          <div
            className={`mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border ${
              type === 'danger'
                ? darkMode
                  ? 'border-red-500/30 bg-red-500/15 text-red-400'
                  : 'border-red-200 bg-red-50 text-red-600'
                : type === 'warning'
                ? darkMode
                  ? 'border-amber-500/30 bg-amber-500/15 text-amber-400'
                  : 'border-amber-200 bg-amber-50 text-amber-600'
                : darkMode
                ? 'border-blue-500/30 bg-blue-500/15 text-blue-400'
                : 'border-blue-200 bg-blue-50 text-blue-600'
            }`}
          >
            <AlertTriangle className="h-6 w-6" />
          </div>

          <h3 className={`text-lg font-bold tracking-tight ${darkMode ? 'text-white' : 'text-slate-900'}`}>
            {title}
          </h3>
          <p className={`mt-1.5 text-sm leading-relaxed ${darkMode ? 'text-zinc-400' : 'text-slate-600'}`}>
            {message}
          </p>

          <div className="mt-6 flex items-center gap-3">
            <button
              type="button"
              disabled={loading}
              onClick={onCancel}
              className={`flex-1 rounded-full border py-2.5 text-xs sm:text-sm font-semibold transition-all cursor-pointer disabled:opacity-50 ${
                darkMode
                  ? 'border-white/[0.12] bg-white/[0.05] text-zinc-200 hover:bg-white/[0.1]'
                  : 'border-black/[0.08] bg-black/[0.04] text-slate-700 hover:bg-black/[0.08]'
              }`}
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={onConfirm}
              className={`flex flex-1 items-center justify-center gap-2 rounded-full py-2.5 text-xs sm:text-sm font-semibold transition-all active:scale-95 cursor-pointer disabled:opacity-60 ${buttonClasses}`}
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>{confirmText}</span>
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )

  return typeof document !== 'undefined' ? createPortal(modalTree, document.body) : modalTree
}

export default ConfirmModal
