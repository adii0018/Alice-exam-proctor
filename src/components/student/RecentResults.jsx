import { useNavigate } from 'react-router-dom'
import { Award, ArrowRight, CheckCircle2, FileCheck2 } from 'lucide-react'
import { useTheme } from '../../contexts/ThemeContext'

const RecentResults = ({ results = [] }) => {
  const navigate = useNavigate()
  const { darkMode } = useTheme()

  const latest = Array.isArray(results) ? results.slice(0, 3) : []

  return (
    <section
      className={`rounded-[24px] border p-5 sm:p-6 backdrop-blur-2xl ${
        darkMode
          ? 'border-white/[0.12] bg-gradient-to-b from-[#17171b]/90 to-[#0a0a0c]/95 shadow-[0_18px_42px_rgba(0,0,0,0.68),inset_0_1px_0_0_rgba(255,255,255,0.13)]'
          : 'border-black/[0.06] bg-white/80 shadow-[0_12px_32px_rgba(15,23,42,0.05),inset_0_1px_0_0_rgba(255,255,255,0.9)]'
      }`}
    >
      <div className="mb-4 flex items-center justify-between gap-2">
        <div>
          <h3 className={`text-base font-bold tracking-tight ${darkMode ? 'text-white' : 'text-slate-900'}`}>
            Recent Results
          </h3>
          <p className={`text-xs ${darkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
            Your latest completed scores
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/student/exams')}
          className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold text-[#0a84ff] hover:bg-[#0a84ff]/10 transition-colors cursor-pointer"
        >
          <span>All Exams</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>

      {latest.length === 0 ? (
        <div
          className={`flex flex-col items-center justify-center rounded-[18px] border border-dashed px-4 py-8 text-center ${
            darkMode ? 'border-white/15 bg-white/[0.02]' : 'border-black/10 bg-black/[0.02]'
          }`}
        >
          <div
            className={`mb-2.5 flex h-11 w-11 items-center justify-center rounded-2xl border ${
              darkMode
                ? 'border-white/[0.14] bg-gradient-to-b from-white/[0.12] to-white/[0.03] text-[#34d399] shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]'
                : 'border-black/[0.07] bg-slate-900/[0.05] text-emerald-600'
            }`}
          >
            <FileCheck2 className="h-5 w-5" />
          </div>
          <p className={`text-xs font-semibold ${darkMode ? 'text-white' : 'text-slate-900'}`}>
            No completed exams yet
          </p>
          <p className={`mt-0.5 text-[11px] ${darkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
            Scores and breakdowns appear here right after submission.
          </p>
        </div>
      ) : (
        <div
          className={`overflow-hidden rounded-[18px] border divide-y ${
            darkMode
              ? 'border-white/[0.08] bg-white/[0.03] divide-white/[0.06]'
              : 'border-black/[0.05] bg-black/[0.02] divide-black/[0.05]'
          }`}
        >
          {latest.map((item, idx) => {
            const score = typeof item.score_percentage === 'number' ? item.score_percentage : null
            const passed = score !== null && score >= 60
            return (
              <button
                key={`${item.quiz_id}-${idx}`}
                type="button"
                onClick={() => navigate(`/student/exam/${item.quiz_id}/result`)}
                className={`flex w-full items-center gap-3 p-3.5 text-left transition-colors cursor-pointer ${
                  darkMode ? 'hover:bg-white/[0.05]' : 'hover:bg-white'
                }`}
              >
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-[11px] border ${
                    darkMode
                      ? 'border-white/[0.12] bg-gradient-to-b from-white/[0.1] to-white/[0.03] shadow-[inset_0_1px_0_rgba(255,255,255,0.14)]'
                      : 'border-black/[0.07] bg-slate-900/[0.05]'
                  } ${passed ? (darkMode ? 'text-[#34d399]' : 'text-emerald-600') : darkMode ? 'text-zinc-200' : 'text-slate-700'}`}
                >
                  {passed ? <CheckCircle2 className="h-4 w-4" /> : <Award className="h-4 w-4" />}
                </div>
                <div className="min-w-0 flex-1">
                  <p className={`truncate text-xs font-semibold ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                    {item.quiz_title || 'Completed Exam'}
                  </p>
                  <p className={`mt-0.5 text-[11px] ${darkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
                    {item.submitted_at
                      ? new Date(item.submitted_at).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                        })
                      : 'Submitted'}
                  </p>
                </div>
                <span
                  className={`shrink-0 text-sm font-bold tabular-nums ${
                    passed ? 'text-[#30d158]' : darkMode ? 'text-zinc-200' : 'text-slate-800'
                  }`}
                >
                  {score !== null ? `${score.toFixed(0)}%` : 'View'}
                </span>
              </button>
            )
          })}
        </div>
      )}
    </section>
  )
}

export default RecentResults
