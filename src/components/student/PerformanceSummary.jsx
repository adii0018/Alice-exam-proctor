import { useState, useEffect } from 'react'
import { TrendingUp, Award, Target, Clock } from 'lucide-react'
import { useTheme } from '../../contexts/ThemeContext'

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

const PerformanceSummary = ({ dashboardStats = null, activityScores = [] }) => {
  const { darkMode } = useTheme()

  const safeStats = dashboardStats || {}
  const totalAttempts = Number(safeStats.total_attempts || 0)
  const completionRate = Number(safeStats.completion_rate || 0)
  const averageScore = Number(safeStats.average_score || 0)
  const totalTimeHours = Number(safeStats.total_time_hours || 0)

  const activityHeightsRaw =
    Array.isArray(activityScores) && activityScores.length
      ? activityScores
      : safeStats.activity_scores_last_7_days
  const activityHeights = Array.from({ length: 7 }, (_, i) => Number(activityHeightsRaw?.[i] || 0))
  const maxActivity = Math.max(100, ...activityHeights)

  const [animatedValues, setAnimatedValues] = useState({
    exams: totalAttempts,
    completion: completionRate,
    score: averageScore,
    time: totalTimeHours,
  })

  useEffect(() => {
    const targets = {
      exams: totalAttempts,
      completion: completionRate,
      score: averageScore,
      time: totalTimeHours,
    }
    const steps = 22
    let step = 0
    const timer = setInterval(() => {
      step += 1
      const progress = Math.min(1, step / steps)
      setAnimatedValues({
        exams: Math.round(targets.exams * progress),
        completion: Math.round(targets.completion * progress),
        score: Math.round(targets.score * progress),
        time: Number((targets.time * progress).toFixed(1)),
      })
      if (step >= steps) clearInterval(timer)
    }, 18)
    return () => clearInterval(timer)
  }, [totalAttempts, completionRate, averageScore, totalTimeHours])

  const stats = [
    {
      icon: Target,
      label: 'Attempted',
      value: String(animatedValues.exams),
      sub: 'Completed',
      iconColor: darkMode ? 'text-zinc-100' : 'text-slate-800',
    },
    {
      icon: Award,
      label: 'Completion',
      value: `${animatedValues.completion}%`,
      sub: 'Exam rate',
      iconColor: darkMode ? 'text-zinc-300' : 'text-slate-700',
    },
    {
      icon: TrendingUp,
      label: 'Avg Score',
      value: `${animatedValues.score}%`,
      sub: 'Overall',
      iconColor: darkMode ? 'text-[#34d399]' : 'text-emerald-600',
    },
    {
      icon: Clock,
      label: 'Focus Time',
      value: `${animatedValues.time}h`,
      sub: 'Proctored',
      iconColor: darkMode ? 'text-zinc-200' : 'text-slate-700',
    },
  ]

  return (
    <section
      className={`rounded-[24px] border p-5 sm:p-6 backdrop-blur-2xl ${
        darkMode
          ? 'border-white/[0.12] bg-gradient-to-b from-[#17171b]/90 to-[#0a0a0c]/95 shadow-[0_18px_42px_rgba(0,0,0,0.68),inset_0_1px_0_0_rgba(255,255,255,0.13)]'
          : 'border-black/[0.06] bg-white/80 shadow-[0_12px_32px_rgba(15,23,42,0.05),inset_0_1px_0_0_rgba(255,255,255,0.9)]'
      }`}
    >
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h3 className={`text-base font-bold tracking-tight ${darkMode ? 'text-white' : 'text-slate-900'}`}>
            Performance Summary
          </h3>
          <p className={`text-xs ${darkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
            Apple Health-style weekly insights
          </p>
        </div>
      </div>

      {/* 4 iOS Widget Tiles */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon
          return (
            <div
              key={stat.label}
              className={`rounded-[18px] border p-3.5 transition-all hover:-translate-y-0.5 ${
                darkMode
                  ? 'border-white/[0.08] bg-white/[0.04] hover:border-white/20'
                  : 'border-black/[0.05] bg-black/[0.02] hover:bg-white hover:shadow-sm'
              }`}
            >
              <div
                className={`mb-3 flex h-8 w-8 items-center justify-center rounded-[10px] border ${
                  darkMode
                    ? 'border-white/[0.13] bg-gradient-to-b from-white/[0.11] to-white/[0.03] shadow-[inset_0_1px_0_rgba(255,255,255,0.14)]'
                    : 'border-black/[0.07] bg-slate-900/[0.05]'
                } ${stat.iconColor}`}
              >
                <Icon className="h-4 w-4" />
              </div>
              <p className={`text-xl font-bold tabular-nums tracking-tight ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                {stat.value}
              </p>
              <p className={`mt-0.5 text-xs font-semibold ${darkMode ? 'text-zinc-300' : 'text-slate-700'}`}>
                {stat.label}
              </p>
              <p className={`text-[10px] ${darkMode ? 'text-zinc-500' : 'text-slate-400'}`}>{stat.sub}</p>
            </div>
          )
        })}
      </div>

      {/* 7-Day Activity Bar Chart */}
      <div
        className={`mt-4 rounded-[18px] border p-4 ${
          darkMode ? 'border-white/[0.08] bg-white/[0.03]' : 'border-black/[0.05] bg-black/[0.02]'
        }`}
      >
        <div className="mb-3 flex items-center justify-between text-xs">
          <span className={`font-semibold ${darkMode ? 'text-zinc-200' : 'text-slate-800'}`}>
            7-Day Activity
          </span>
          <span className={`text-[11px] ${darkMode ? 'text-zinc-400' : 'text-slate-500'}`}>Score %</span>
        </div>

        <div className="grid h-24 grid-cols-7 items-end gap-2.5">
          {activityHeights.map((val, idx) => {
            const pct = Math.max(8, Math.min(100, (val / maxActivity) * 100))
            return (
              <div key={DAYS[idx]} className="flex h-full flex-col items-center justify-end gap-1.5">
                <div
                  className={`relative flex w-full flex-1 items-end overflow-hidden rounded-full ${
                    darkMode ? 'bg-white/[0.06]' : 'bg-slate-200/70'
                  }`}
                  title={`${DAYS[idx]}: ${val}%`}
                >
                  <div
                    className={`w-full rounded-full transition-all duration-500 ${
                      val > 0
                        ? 'bg-gradient-to-t from-[#0a84ff] to-[#30d158]'
                        : darkMode
                        ? 'bg-white/[0.12]'
                        : 'bg-slate-300'
                    }`}
                    style={{ height: `${pct}%` }}
                  />
                </div>
                <span className={`text-[10px] font-semibold ${darkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
                  {DAYS[idx]}
                </span>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

export default PerformanceSummary
