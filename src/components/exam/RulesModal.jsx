import { motion } from 'framer-motion'
import { AlertTriangle, Eye, Monitor, Shield, X } from 'lucide-react'
import { useTheme } from '../../contexts/ThemeContext'

export default function RulesModal({ rules = [], onClose }) {
  const { darkMode } = useTheme()

  const defaultRules = [
    {
      icon: Eye,
      title: 'Face Visibility',
      description: 'Keep your face clearly visible to the webcam at all times. Multiple faces or leaving the camera triggers alerts.',
    },
    {
      icon: Monitor,
      title: 'Fullscreen Mode',
      description: 'Stay in fullscreen mode throughout the exam. Repeatedly exiting fullscreen records strikes.',
    },
    {
      icon: AlertTriangle,
      title: 'No Tab Switching',
      description: 'Do not switch tabs, open DevTools, or place overlay windows above the exam.',
    },
    {
      icon: Shield,
      title: 'Keyboard Shortcuts',
      description: 'Press 1–4 to pick options A–D quickly, and ← / → to move between questions.',
    },
  ]

  const displayRules = rules.length > 0 ? rules : defaultRules

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/65 backdrop-blur-md">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className={`w-full max-w-2xl max-h-[88vh] flex flex-col overflow-hidden rounded-[26px] border backdrop-blur-2xl ${
          darkMode
            ? 'border-white/[0.14] bg-[#121217]/96 text-white shadow-[0_28px_72px_rgba(0,0,0,0.85)]'
            : 'border-slate-200 bg-white text-slate-900 shadow-2xl'
        }`}
      >
        <div
          className={`flex items-center justify-between px-6 py-4 border-b ${
            darkMode ? 'border-white/[0.08]' : 'border-slate-200'
          }`}
        >
          <div className="flex items-center gap-3">
            <span
              className={`flex h-9 w-9 items-center justify-center rounded-xl border ${
                darkMode ? 'border-blue-400/25 bg-blue-500/15 text-blue-300' : 'border-blue-200 bg-blue-50 text-blue-600'
              }`}
            >
              <Shield className="w-4 h-4" />
            </span>
            <h2 className="text-lg font-bold tracking-tight">Exam Rules &amp; Guidelines</h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className={`p-1.5 rounded-full transition-colors ${
              darkMode ? 'text-zinc-400 hover:bg-white/[0.08] hover:text-white' : 'text-slate-500 hover:bg-slate-100'
            }`}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="overflow-y-auto p-6 space-y-3.5">
          {displayRules.map((rule, index) => {
            const Icon = rule.icon || Shield
            return (
              <div
                key={index}
                className={`flex gap-3.5 rounded-2xl border p-4 ${
                  darkMode ? 'border-white/[0.08] bg-white/[0.03]' : 'border-slate-200 bg-slate-50'
                }`}
              >
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${
                    darkMode ? 'border-white/[0.1] bg-white/[0.05] text-emerald-300' : 'border-slate-200 bg-white text-blue-600'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </span>
                <div>
                  <h3 className="text-sm font-semibold">{rule.title}</h3>
                  <p className={`mt-1 text-xs leading-relaxed ${darkMode ? 'text-zinc-400' : 'text-slate-600'}`}>
                    {rule.description}
                  </p>
                </div>
              </div>
            )
          })}
        </div>

        <div
          className={`px-6 py-4 border-t flex justify-end ${
            darkMode ? 'border-white/[0.08]' : 'border-slate-200'
          }`}
        >
          <button
            type="button"
            onClick={onClose}
            className="rounded-full bg-gradient-to-b from-[#0a84ff] to-[#0066cc] px-6 py-2 text-xs font-semibold text-white"
          >
            Got It
          </button>
        </div>
      </motion.div>
    </div>
  )
}
