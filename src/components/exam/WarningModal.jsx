import { motion } from 'framer-motion'
import { AlertTriangle, X } from 'lucide-react'
import { useTheme } from '../../contexts/ThemeContext'

export default function WarningModal({ message, onClose }) {
  const { darkMode } = useTheme()

  return (
    <motion.div
      initial={{ opacity: 0, y: -16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -16 }}
      className="fixed top-20 left-1/2 -translate-x-1/2 z-[90] w-full max-w-md px-4"
    >
      <div
        className={`rounded-2xl border p-4 backdrop-blur-2xl shadow-xl flex items-start gap-3 ${
          darkMode
            ? 'border-amber-400/35 bg-[#1a150b]/95 text-amber-100'
            : 'border-amber-300 bg-amber-50/98 text-amber-950'
        }`}
      >
        <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
        <div className="flex-1 min-w-0">
          <p className="text-xs font-bold uppercase tracking-wider text-amber-400">Proctoring Notice</p>
          <p className="mt-0.5 text-sm font-medium">{message}</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="p-1 rounded-full opacity-70 hover:opacity-100"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </motion.div>
  )
}
