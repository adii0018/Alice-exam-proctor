import { useMemo } from 'react'
import { BarChart3 } from 'lucide-react'
import { useTheme } from '../../contexts/ThemeContext'

export default function PerformanceChart({ quizzes = [], stats = {} }) {
  const { darkMode } = useTheme()

  const summary = useMemo(() => {
    const total = quizzes.length
    const active = quizzes.filter((q) => q.is_active !== false).length
    const totalSubmissions = quizzes.reduce((acc, q) => acc + (Number(q.submissions_count) || 0), 0)
    const bars = quizzes.slice(0, 5).map((q) => {
      const subs = Number(q.submissions_count) || 0
      const qCount = q.questions?.length || 0
      const ratio = totalSubmissions > 0 ? Math.max(12, Math.round((subs / totalSubmissions) * 100)) : Math.min(100, Math.max(15, qCount * 12))
      return {
        id: q.id,
        title: q.title,
        subs,
        qCount,
        ratio,
        active: q.is_active !== false,
      }
    })
    return {
      total,
      active,
      totalSubmissions,
      avgScore: stats.avgScore ?? 0,
      bars,
    }
  }, [quizzes, stats.avgScore])

  return (
    <div
      className={`rounded-[24px] border p-5 sm:p-6 backdrop-blur-2xl ${
        darkMode
          ? 'border-white/[0.11] bg-gradient-to-b from-[#17171b]/90 to-[#0c0c0f]/95 shadow-[0_18px_42px_rgba(0,0,0,0.65),inset_0_1px_0_0_rgba(255,255,255,0.12)]'
          : 'crystal-card-light'
      }`}
    >
      <div className="flex items-center justify-between gap-3 mb-5">
        <div className="flex items-center gap-3">
          <div
            className={`flex h-10 w-10 items-center justify-center rounded-2xl border ${
              darkMode
                ? 'border-sky-400/20 bg-sky-500/15 text-sky-300'
                : 'border-sky-200 bg-sky-50 text-sky-600'
            }`}
          >
            <BarChart3 className="w-5 h-5" />
          </div>
          <div>
            <h3 className={`text-base font-semibold tracking-tight ${darkMode ? 'text-white' : 'text-slate-900'}`}>
              Exam Engagement
            </h3>
            <p className={`text-xs ${darkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
              Submission breakdown across your top assessments
            </p>
          </div>
        </div>

        <span
          className={`rounded-full px-3 py-1 text-xs font-semibold ${
            darkMode ? 'bg-white/[0.07] text-zinc-200' : 'bg-slate-100 text-slate-700'
          }`}
        >
          Avg {summary.avgScore}%
        </span>
      </div>

      {summary.bars.length === 0 ? (
        <div
          className={`rounded-2xl border border-dashed py-8 px-4 text-center text-sm ${
            darkMode ? 'border-white/[0.1] text-zinc-500' : 'border-slate-200 text-slate-500'
          }`}
        >
          Create an exam to track submission engagement.
        </div>
      ) : (
        <div className="space-y-3.5">
          {summary.bars.map((item) => (
            <div key={item.id} className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className={`truncate font-medium pr-3 ${darkMode ? 'text-zinc-200' : 'text-slate-800'}`}>
                  {item.title}
                </span>
                <span className={`shrink-0 ${darkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
                  {item.subs} submission{item.subs === 1 ? '' : 's'} · {item.qCount} Qs
                </span>
              </div>
              <div className={`h-2 w-full overflow-hidden rounded-full ${darkMode ? 'bg-white/[0.08]' : 'bg-slate-100'}`}>
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    item.active
                      ? 'bg-gradient-to-r from-emerald-400 to-sky-400'
                      : darkMode
                      ? 'bg-zinc-600'
                      : 'bg-slate-400'
                  }`}
                  style={{ width: `${item.ratio}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      )}

      <div
        className={`mt-5 grid grid-cols-3 gap-2 border-t pt-4 text-center ${
          darkMode ? 'border-white/[0.08]' : 'border-black/[0.06]'
        }`}
      >
        <div>
          <p className={`text-lg font-bold ${darkMode ? 'text-white' : 'text-slate-900'}`}>{summary.total}</p>
          <p className={`text-[11px] ${darkMode ? 'text-zinc-400' : 'text-slate-500'}`}>Total Exams</p>
        </div>
        <div>
          <p className="text-lg font-bold text-emerald-400">{summary.active}</p>
          <p className={`text-[11px] ${darkMode ? 'text-zinc-400' : 'text-slate-500'}`}>Active Now</p>
        </div>
        <div>
          <p className="text-lg font-bold text-sky-400">{summary.totalSubmissions}</p>
          <p className={`text-[11px] ${darkMode ? 'text-zinc-400' : 'text-slate-500'}`}>Submissions</p>
        </div>
      </div>
    </div>
  )
}
