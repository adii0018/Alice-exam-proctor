import { motion } from 'framer-motion'
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Info,
  Maximize2,
  Moon,
  Sun,
} from 'lucide-react'
import { useTheme } from '../../contexts/ThemeContext'

export default function ExamTopBar({
  examName,
  timeRemaining,
  violationCount,
  onSubmit,
  onShowRules,
  isFullscreen = true,
  examStarted = false,
  onReturnFullscreen,
  draftSaved = false,
}) {
  const { darkMode, toggleDarkMode } = useTheme()

  const formatTime = (seconds) => {
    const safe = Math.max(0, Number(seconds) || 0)
    const hours = Math.floor(safe / 3600)
    const minutes = Math.floor((safe % 3600) / 60)
    const secs = safe % 60
    if (hours > 0) {
      return `${hours}:${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
    }
    return `${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
  }

  const isCriticalTime = timeRemaining > 0 && timeRemaining < 60
  const isLowTime = timeRemaining > 0 && timeRemaining < 300
  const isHighViolations = violationCount >= 7

  return (
    <header className="sticky top-0 z-40">
      <div
        className={`border-b px-4 lg:px-6 py-3 backdrop-blur-2xl transition-colors ${
          darkMode
            ? 'border-white/[0.1] bg-[#0c0c10]/90 shadow-[0_10px_30px_rgba(0,0,0,0.6)]'
            : 'border-slate-200/90 bg-white/92 shadow-[0_6px_24px_-8px_rgba(15,23,42,0.08)]'
        }`}
      >
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-3">
          {/* Left: Exam Title + Saved Badge + Rules */}
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="min-w-0">
              <h1
                className={`truncate text-sm sm:text-base font-bold tracking-tight max-w-[160px] sm:max-w-[280px] lg:max-w-md ${
                  darkMode ? 'text-white' : 'text-slate-900'
                }`}
              >
                {examName}
              </h1>
              <div className="flex items-center gap-2 mt-0.5">
                <span
                  className={`inline-flex items-center gap-1 text-[11px] font-medium ${
                    darkMode ? 'text-emerald-400' : 'text-emerald-600'
                  }`}
                >
                  <CheckCircle2 className="w-3 h-3" />
                  {draftSaved ? 'Progress Saved' : 'Synced'}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={onShowRules}
              title="Exam rules & shortcuts"
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-colors ${
                darkMode
                  ? 'border-white/[0.1] bg-white/[0.05] text-zinc-300 hover:bg-white/[0.1]'
                  : 'border-slate-200 bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              <Info className="w-4 h-4" />
            </button>
          </div>

          {/* Center: Countdown Timer */}
          <motion.div
            animate={isCriticalTime ? { scale: [1, 1.04, 1] } : {}}
            transition={{ duration: 1, repeat: isCriticalTime ? Infinity : 0 }}
            className={`inline-flex items-center gap-2 rounded-full border px-4 py-1.5 font-mono text-base sm:text-xl font-bold tracking-tight ${
              isLowTime
                ? darkMode
                  ? 'border-rose-500/40 bg-rose-500/15 text-rose-300'
                  : 'border-rose-200 bg-rose-50 text-rose-700'
                : darkMode
                ? 'border-white/[0.12] bg-white/[0.05] text-white'
                : 'border-slate-200 bg-slate-100/90 text-slate-900'
            }`}
          >
            <Clock className={`w-4 h-4 ${isLowTime ? 'text-rose-400' : 'text-blue-500'}`} />
            <span>{formatTime(timeRemaining)}</span>
          </motion.div>

          {/* Right: Warnings + Theme + Submit */}
          <div className="flex items-center gap-2">
            <div
              className={`hidden sm:inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold ${
                isHighViolations
                  ? darkMode
                    ? 'border-rose-500/35 bg-rose-500/15 text-rose-300'
                    : 'border-rose-200 bg-rose-50 text-rose-700'
                  : violationCount > 0
                  ? darkMode
                    ? 'border-amber-500/35 bg-amber-500/15 text-amber-300'
                    : 'border-amber-200 bg-amber-50 text-amber-700'
                  : darkMode
                  ? 'border-white/[0.1] bg-white/[0.04] text-zinc-300'
                  : 'border-slate-200 bg-slate-100 text-slate-600'
              }`}
            >
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>{violationCount}/10</span>
            </div>

            <button
              type="button"
              onClick={toggleDarkMode}
              title={darkMode ? 'Switch to Crystal Light Mode' : 'Switch to Dark Mode'}
              className={`flex h-9 w-9 items-center justify-center rounded-full border transition-colors ${
                darkMode
                  ? 'border-white/[0.1] bg-white/[0.05] text-amber-300 hover:bg-white/[0.1]'
                  : 'border-slate-200 bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={onSubmit}
              className="rounded-full bg-gradient-to-b from-[#0a84ff] to-[#0066cc] px-4 sm:px-5 py-2 text-xs sm:text-sm font-semibold text-white shadow-[0_6px_18px_rgba(10,132,255,0.35),inset_0_1px_0_rgba(255,255,255,0.25)] hover:brightness-110 active:scale-[0.98] transition-all"
            >
              Submit Exam
            </button>
          </div>
        </div>
      </div>

      {/* Interactive Fullscreen Recovery Bar (only shown if exited mid-exam) */}
      {examStarted && !isFullscreen && (
        <div
          className={`border-b px-4 py-2 text-xs flex items-center justify-center gap-3 ${
            darkMode
              ? 'border-amber-500/30 bg-amber-500/15 text-amber-200'
              : 'border-amber-200 bg-amber-50 text-amber-900'
          }`}
        >
          <span className="font-medium">
            Fullscreen mode is recommended during the exam.
          </span>
          <button
            type="button"
            onClick={onReturnFullscreen}
            className="inline-flex items-center gap-1.5 rounded-full bg-amber-500 px-3 py-1 text-[11px] font-bold text-slate-950 hover:brightness-105 transition-all"
          >
            <Maximize2 className="w-3 h-3" />
            Return to Fullscreen
          </button>
        </div>
      )}
    </header>
  )
}
