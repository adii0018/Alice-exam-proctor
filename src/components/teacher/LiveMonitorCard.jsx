import { useNavigate } from 'react-router-dom'
import { AlertTriangle, ArrowUpRight, Award, Radio, Users } from 'lucide-react'
import { useTheme } from '../../contexts/ThemeContext'

export default function LiveMonitorCard({ activeExams = [], flaggedCount = 0 }) {
  const { darkMode } = useTheme()
  const navigate = useNavigate()

  const liveList = activeExams.filter((q) => q.is_active !== false)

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
                ? 'border-emerald-400/20 bg-emerald-500/15 text-emerald-300'
                : 'border-emerald-200 bg-emerald-50 text-emerald-600'
            }`}
          >
            <Radio className="w-5 h-5" />
          </div>
          <div>
            <h3 className={`text-base font-semibold tracking-tight ${darkMode ? 'text-white' : 'text-slate-900'}`}>
              Active Assessments
            </h3>
            <p className={`text-xs ${darkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
              {liveList.length} active · {flaggedCount} open alert{flaggedCount === 1 ? '' : 's'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => navigate('/teacher/exams')}
          className={`inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
            darkMode
              ? 'border-white/[0.12] bg-white/[0.06] text-zinc-200 hover:bg-white/[0.12]'
              : 'border-black/[0.08] bg-slate-100 text-slate-700 hover:bg-slate-200'
          }`}
        >
          <span>Manage</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {liveList.length === 0 ? (
        <div
          className={`rounded-2xl border border-dashed py-8 px-4 text-center ${
            darkMode ? 'border-white/[0.1] bg-white/[0.02]' : 'border-slate-200 bg-slate-50/70'
          }`}
        >
          <Radio className={`w-7 h-7 mx-auto mb-2 ${darkMode ? 'text-zinc-500' : 'text-slate-400'}`} />
          <p className={`text-sm font-medium ${darkMode ? 'text-zinc-300' : 'text-slate-700'}`}>
            No exams currently active
          </p>
          <p className={`text-xs mt-1 ${darkMode ? 'text-zinc-500' : 'text-slate-500'}`}>
            Activate an exam from Manage Exams to allow students to join.
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {liveList.slice(0, 4).map((exam) => (
            <div
              key={exam.id}
              className={`flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 transition-colors ${
                darkMode
                  ? 'border-white/[0.08] bg-white/[0.03] hover:bg-white/[0.06]'
                  : 'border-black/[0.05] bg-slate-50/80 hover:bg-slate-100/80'
              }`}
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
                  <p className={`truncate text-sm font-semibold ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                    {exam.title}
                  </p>
                </div>
                <div className={`mt-1 flex items-center gap-3 text-xs ${darkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
                  <span className="inline-flex items-center gap-1">
                    <Users className="w-3.5 h-3.5" />
                    {exam.submissions_count || 0} submitted
                  </span>
                  <span>Code: {exam.code}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => navigate(`/teacher/results?exam=${exam.id}`)}
                className="shrink-0 inline-flex items-center gap-1 rounded-full bg-sky-500/15 px-3 py-1.5 text-xs font-semibold text-sky-400 border border-sky-400/25 hover:bg-sky-500/25 transition-colors"
              >
                <Award className="w-3.5 h-3.5" />
                Results
              </button>
            </div>
          ))}
        </div>
      )}

      {flaggedCount > 0 && (
        <button
          type="button"
          onClick={() => navigate('/teacher/violations')}
          className={`mt-3 flex w-full items-center justify-between rounded-2xl border px-4 py-2.5 text-xs font-semibold transition-colors ${
            darkMode
              ? 'border-rose-500/25 bg-rose-500/10 text-rose-300 hover:bg-rose-500/18'
              : 'border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100'
          }`}
        >
          <span className="inline-flex items-center gap-2">
            <AlertTriangle className="w-4 h-4" />
            {flaggedCount} unresolved proctoring flag{flaggedCount === 1 ? '' : 's'}
          </span>
          <span>Review →</span>
        </button>
      )}
    </div>
  )
}
