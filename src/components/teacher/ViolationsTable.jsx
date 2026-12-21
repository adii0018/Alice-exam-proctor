import { useNavigate } from 'react-router-dom'
import { AlertCircle, CheckCircle2, Clock, ShieldAlert } from 'lucide-react'
import { useTheme } from '../../contexts/ThemeContext'

export default function ViolationsTable({ violations = [] }) {
  const { darkMode } = useTheme()
  const navigate = useNavigate()

  return (
    <div
      className={`rounded-[24px] border p-5 sm:p-6 backdrop-blur-2xl ${
        darkMode
          ? 'border-white/[0.11] bg-gradient-to-b from-[#17171b]/90 to-[#0c0c0f]/95 shadow-[0_18px_42px_rgba(0,0,0,0.65),inset_0_1px_0_0_rgba(255,255,255,0.12)]'
          : 'crystal-card-light'
      }`}
    >
      <div className="flex items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-3">
          <div
            className={`flex h-10 w-10 items-center justify-center rounded-2xl border ${
              darkMode
                ? 'border-rose-400/20 bg-rose-500/15 text-rose-300'
                : 'border-rose-200 bg-rose-50 text-rose-600'
            }`}
          >
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div>
            <h3 className={`text-base font-semibold tracking-tight ${darkMode ? 'text-white' : 'text-slate-900'}`}>
              Recent Proctoring Flags
            </h3>
            <p className={`text-xs ${darkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
              Latest integrity alerts detected across your exams
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => navigate('/teacher/violations')}
          className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
            darkMode
              ? 'border-white/[0.12] bg-white/[0.06] text-zinc-200 hover:bg-white/[0.12]'
              : 'border-black/[0.08] bg-slate-100 text-slate-700 hover:bg-slate-200'
          }`}
        >
          View All
        </button>
      </div>

      {violations.length === 0 ? (
        <div
          className={`rounded-2xl border border-dashed py-8 px-4 text-center ${
            darkMode ? 'border-white/[0.1] bg-white/[0.02]' : 'border-slate-200 bg-slate-50/70'
          }`}
        >
          <CheckCircle2 className="w-7 h-7 mx-auto mb-2 text-emerald-400" />
          <p className={`text-sm font-medium ${darkMode ? 'text-zinc-200' : 'text-slate-700'}`}>
            No violations detected
          </p>
          <p className={`text-xs mt-1 ${darkMode ? 'text-zinc-500' : 'text-slate-500'}`}>
            All monitored sessions look clean.
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {violations.slice(0, 5).map((flag, idx) => {
            const severity = (flag.severity || 'medium').toLowerCase()
            const badgeStyle =
              severity === 'high'
                ? darkMode
                  ? 'bg-rose-500/20 text-rose-300 border-rose-400/25'
                  : 'bg-rose-50 text-rose-700 border-rose-200'
                : severity === 'medium'
                ? darkMode
                  ? 'bg-amber-500/20 text-amber-300 border-amber-400/25'
                  : 'bg-amber-50 text-amber-700 border-amber-200'
                : darkMode
                ? 'bg-sky-500/20 text-sky-300 border-sky-400/25'
                : 'bg-sky-50 text-sky-700 border-sky-200'

            return (
              <div
                key={flag._id || flag.id || `${flag.student_id}-${idx}`}
                onClick={() => navigate('/teacher/violations')}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && navigate('/teacher/violations')}
                className={`flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 cursor-pointer transition-colors ${
                  darkMode
                    ? 'border-white/[0.08] bg-white/[0.03] hover:bg-white/[0.07]'
                    : 'border-black/[0.05] bg-slate-50/80 hover:bg-slate-100/80'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <AlertCircle
                    className={`w-4 h-4 shrink-0 ${
                      severity === 'high'
                        ? 'text-rose-400'
                        : severity === 'medium'
                        ? 'text-amber-400'
                        : 'text-sky-400'
                    }`}
                  />
                  <div className="min-w-0">
                    <p className={`truncate text-sm font-medium ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                      {flag.student_name || flag.student_email || 'Student'}
                    </p>
                    <p className={`truncate text-xs ${darkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
                      {flag.type || flag.reason || 'Suspicious activity'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold capitalize ${badgeStyle}`}>
                    {severity}
                  </span>
                  <span className={`hidden sm:inline-flex items-center gap-1 text-[11px] ${darkMode ? 'text-zinc-500' : 'text-slate-400'}`}>
                    <Clock className="w-3 h-3" />
                    {flag.resolved ? 'Resolved' : 'Open'}
                  </span>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
