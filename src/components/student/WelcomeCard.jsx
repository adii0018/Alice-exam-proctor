import { Cpu, ArrowRight, FileText, ShieldCheck } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { useTheme } from '../../contexts/ThemeContext'

function ActivityRing({ radius, stroke, progress, color, trackColor }) {
  const normalizedRadius = radius - stroke / 2
  const circumference = normalizedRadius * 2 * Math.PI
  const clamped = Math.max(8, Math.min(100, progress || 0))
  const strokeDashoffset = circumference - (clamped / 100) * circumference

  return (
    <>
      <circle
        stroke={trackColor}
        fill="transparent"
        strokeWidth={stroke}
        r={normalizedRadius}
        cx={74}
        cy={74}
      />
      <circle
        stroke={color}
        fill="transparent"
        strokeWidth={stroke}
        strokeLinecap="round"
        strokeDasharray={`${circumference} ${circumference}`}
        style={{
          strokeDashoffset,
          transition: 'stroke-dashoffset 0.9s cubic-bezier(0.22, 1, 0.36, 1)',
        }}
        r={normalizedRadius}
        cx={74}
        cy={74}
      />
    </>
  )
}

const WelcomeCard = ({ stats = null, loading = false }) => {
  const { user } = useAuth()
  const { darkMode } = useTheme()
  const navigate = useNavigate()

  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'

  const safeStats = stats || {}
  const activeExams = Number(safeStats.available_exams_count || 0)
  const completed = Number(safeStats.total_attempts || 0)
  const successRate = Number(safeStats.pass_rate || 0)
  const completionRate = Number(safeStats.completion_rate || 0)

  return (
    <section
      className={`relative overflow-hidden rounded-[26px] border p-6 sm:p-7 backdrop-blur-2xl ${
        darkMode
          ? 'border-white/[0.13] bg-gradient-to-br from-[#19191e]/95 via-[#101013]/95 to-[#08080a]/95 text-white shadow-[0_22px_54px_rgba(0,0,0,0.75),inset_0_1px_0_0_rgba(255,255,255,0.15)]'
          : 'border-black/[0.06] bg-white/80 text-slate-900 shadow-[0_16px_44px_rgba(15,23,42,0.06),inset_0_1px_0_0_rgba(255,255,255,0.95)]'
      }`}
    >
      {/* Subtle Apple Metallic / Aurora Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 -right-16 h-72 w-72 rounded-full blur-3xl"
        style={{
          background: darkMode
            ? 'radial-gradient(circle, rgba(228,228,231,0.11) 0%, rgba(113,113,122,0.05) 52%, transparent 72%)'
            : 'radial-gradient(circle, rgba(10,132,255,0.16) 0%, rgba(52,199,89,0.08) 50%, transparent 72%)',
        }}
      />

      <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        {/* Left: Greeting & Apple-style Pills */}
        <div className="max-w-xl space-y-4">
          <div
            className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold ${
              darkMode
                ? 'border-[#30d158]/30 bg-[#30d158]/10 text-[#30d158]'
                : 'border-emerald-200 bg-emerald-50 text-emerald-700'
            }`}
          >
            <Cpu className="h-3.5 w-3.5" />
            <span>AI Proctoring Ready</span>
            <span className="h-1.5 w-1.5 rounded-full bg-[#30d158] animate-pulse" />
          </div>

          <div>
            <h1 className="text-2xl font-bold tracking-tight sm:text-[32px] leading-tight">
              <span className={darkMode ? 'text-zinc-300 font-semibold' : 'text-slate-600 font-semibold'}>
                {greeting},{' '}
              </span>
              <span className={darkMode ? 'text-[#34d399]' : 'text-[#059669]'}>
                {user?.name || 'Student'}
              </span>
            </h1>
            <p className={`mt-1.5 text-sm leading-relaxed ${darkMode ? 'text-zinc-400' : 'text-slate-600'}`}>
              Stay focused and exam-ready. Your workspace, live assessments, and integrity logs in one clean view.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => navigate('/student/join')}
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-b from-[#0a84ff] to-[#0066cc] px-5 py-2.5 text-xs sm:text-sm font-semibold text-white shadow-[0_6px_20px_rgba(10,132,255,0.35),inset_0_1px_0_rgba(255,255,255,0.25)] transition-all hover:brightness-110 active:scale-95 cursor-pointer"
            >
              <span>Join with Exam Code</span>
              <ArrowRight className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => navigate('/student/exams')}
              className={`inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-xs sm:text-sm font-semibold transition-all active:scale-95 cursor-pointer ${
                darkMode
                  ? 'border-white/[0.12] bg-white/[0.06] text-zinc-100 hover:bg-white/[0.12]'
                  : 'border-black/[0.08] bg-black/[0.04] text-slate-800 hover:bg-black/[0.08]'
              }`}
            >
              <FileText className="h-4 w-4" />
              <span>My Exams</span>
            </button>
          </div>
        </div>

        {/* Right: Apple Activity Ring + 3 iOS Glass Tiles */}
        <div className="flex flex-col sm:flex-row items-center gap-4">
          {/* Apple Activity Ring Card */}
          <div
            className={`flex items-center gap-4 rounded-[22px] border p-3.5 ${
              darkMode
                ? 'border-white/[0.09] bg-white/[0.04]'
                : 'border-black/[0.05] bg-black/[0.02]'
            }`}
          >
            <div className="relative h-[148px] w-[148px] shrink-0">
              <svg width={148} height={148} className="-rotate-90">
                <ActivityRing
                  radius={66}
                  stroke={9}
                  progress={successRate}
                  color="#30d158"
                  trackColor={darkMode ? 'rgba(48,209,88,0.16)' : 'rgba(52,199,89,0.18)'}
                />
                <ActivityRing
                  radius={54}
                  stroke={9}
                  progress={completionRate}
                  color="#0a84ff"
                  trackColor={darkMode ? 'rgba(10,132,255,0.16)' : 'rgba(10,132,255,0.16)'}
                />
                <ActivityRing
                  radius={42}
                  stroke={9}
                  progress={activeExams > 0 ? 100 : 35}
                  color="#bf5af2"
                  trackColor={darkMode ? 'rgba(191,90,242,0.16)' : 'rgba(175,82,222,0.16)'}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-base font-bold tabular-nums tracking-tight leading-none">
                  {loading ? '—' : `${successRate.toFixed(0)}%`}
                </span>
                <span className={`mt-1 text-[8px] font-bold uppercase tracking-widest ${darkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
                  Pass
                </span>
              </div>
            </div>

            <div className="space-y-2.5 pr-1">
              {[
                { label: 'Active', val: loading ? '—' : String(activeExams), dot: 'bg-[#bf5af2]' },
                { label: 'Completed', val: loading ? '—' : String(completed), dot: 'bg-[#0a84ff]' },
                { label: 'Success', val: loading ? '—' : `${successRate.toFixed(0)}%`, dot: 'bg-[#30d158]' },
              ].map((m) => (
                <div key={m.label} className="flex items-center justify-between gap-4 text-xs">
                  <span className="flex items-center gap-1.5 font-medium">
                    <span className={`h-2 w-2 rounded-full ${m.dot}`} />
                    <span className={darkMode ? 'text-zinc-300' : 'text-slate-600'}>{m.label}</span>
                  </span>
                  <span className="font-bold tabular-nums">{m.val}</span>
                </div>
              ))}
              <button
                type="button"
                onClick={() => navigate('/student/settings#system-check')}
                className={`pt-1.5 border-t flex w-full items-center gap-1.5 text-[10px] font-medium transition-colors cursor-pointer ${
                  darkMode
                    ? 'border-white/[0.08] text-zinc-400 hover:text-zinc-200'
                    : 'border-black/[0.06] text-slate-500 hover:text-slate-800'
                }`}
              >
                <ShieldCheck className="h-3.5 w-3.5 text-[#30d158] shrink-0" />
                <span>Run Camera &amp; Mic Check →</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default WelcomeCard
