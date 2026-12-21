import { memo } from 'react'
import { TrendingDown, TrendingUp } from 'lucide-react'
import { useTheme } from '../../contexts/ThemeContext'

const COLOR_STYLES = {
  blue: {
    dark: 'bg-sky-500/15 text-sky-300 border-sky-400/20',
    light: 'bg-sky-50 text-sky-600 border-sky-200',
  },
  emerald: {
    dark: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/20',
    light: 'bg-emerald-50 text-emerald-600 border-emerald-200',
  },
  amber: {
    dark: 'bg-amber-500/15 text-amber-300 border-amber-400/20',
    light: 'bg-amber-50 text-amber-600 border-amber-200',
  },
  rose: {
    dark: 'bg-rose-500/15 text-rose-300 border-rose-400/20',
    light: 'bg-rose-50 text-rose-600 border-rose-200',
  },
  violet: {
    dark: 'bg-violet-500/15 text-violet-300 border-violet-400/20',
    light: 'bg-violet-50 text-violet-600 border-violet-200',
  },
}

function StatCard({ icon: Icon, label, value, change, trend = 'neutral', color = 'emerald', loading = false }) {
  const { darkMode } = useTheme()
  const palette = COLOR_STYLES[color] || COLOR_STYLES.emerald

  return (
    <div
      className={`rounded-[22px] border p-5 backdrop-blur-2xl transition-all duration-200 hover:-translate-y-0.5 ${
        darkMode
          ? 'border-white/[0.11] bg-gradient-to-b from-[#17171b]/90 to-[#0c0c0f]/95 shadow-[0_16px_38px_rgba(0,0,0,0.6),inset_0_1px_0_0_rgba(255,255,255,0.12)] hover:border-white/[0.2]'
          : 'crystal-card-light hover:border-blue-300'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div
          className={`flex h-11 w-11 items-center justify-center rounded-2xl border ${
            darkMode ? palette.dark : palette.light
          }`}
        >
          {Icon && <Icon className="w-5 h-5" />}
        </div>

        {change && (
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
              trend === 'up'
                ? darkMode
                  ? 'bg-emerald-500/15 text-emerald-300'
                  : 'bg-emerald-50 text-emerald-700'
                : trend === 'down'
                ? darkMode
                  ? 'bg-rose-500/15 text-rose-300'
                  : 'bg-rose-50 text-rose-700'
                : darkMode
                ? 'bg-white/[0.07] text-zinc-300'
                : 'bg-slate-100 text-slate-600'
            }`}
          >
            {trend === 'up' && <TrendingUp className="w-3 h-3" />}
            {trend === 'down' && <TrendingDown className="w-3 h-3" />}
            {change}
          </span>
        )}
      </div>

      <div className="mt-4">
        <p className={`text-[12.5px] font-medium ${darkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
          {label}
        </p>
        {loading ? (
          <div className={`mt-2 h-8 w-20 animate-pulse rounded-lg ${darkMode ? 'bg-white/10' : 'bg-slate-200'}`} />
        ) : (
          <p className={`mt-1 text-2xl sm:text-[28px] font-bold tracking-tight ${darkMode ? 'text-white' : 'text-slate-900'}`}>
            {value}
          </p>
        )}
      </div>
    </div>
  )
}

export default memo(StatCard)
