import { AlertTriangle, MicOff, Shield } from 'lucide-react'
import { useTheme } from '../../contexts/ThemeContext'

export default function AudioRiskIndicator({
  isMonitoring,
  riskScore = 0,
  riskLevel = 'Safe',
  className = '',
}) {
  const { darkMode } = useTheme()

  if (!isMonitoring) {
    return (
      <div
        className={`rounded-xl border p-3 ${
          darkMode ? 'border-white/[0.08] bg-white/[0.03]' : 'border-slate-200 bg-slate-50'
        } ${className}`}
      >
        <div className={`flex items-center gap-2 text-xs font-medium ${darkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
          <MicOff className="w-4 h-4" />
          <span>Audio Monitoring: Standby</span>
        </div>
      </div>
    )
  }

  const tone =
    riskScore <= 30
      ? {
          bar: 'bg-emerald-500',
          box: darkMode
            ? 'border-emerald-400/25 bg-emerald-500/12 text-emerald-300'
            : 'border-emerald-200 bg-emerald-50 text-emerald-700',
        }
      : riskScore <= 60
      ? {
          bar: 'bg-amber-500',
          box: darkMode
            ? 'border-amber-400/25 bg-amber-500/12 text-amber-300'
            : 'border-amber-200 bg-amber-50 text-amber-700',
        }
      : {
          bar: 'bg-rose-500',
          box: darkMode
            ? 'border-rose-400/25 bg-rose-500/12 text-rose-300'
            : 'border-rose-200 bg-rose-50 text-rose-700',
        }

  return (
    <div className={`rounded-xl border p-3 ${tone.box} ${className}`}>
      <div className="flex items-center justify-between text-xs font-semibold mb-2">
        <span className="inline-flex items-center gap-1.5">
          {riskScore <= 30 ? <Shield className="w-3.5 h-3.5" /> : <AlertTriangle className="w-3.5 h-3.5" />}
          Audio Risk: {riskLevel}
        </span>
        <span className="font-mono">{riskScore}/100</span>
      </div>

      <div className={`h-1.5 w-full rounded-full overflow-hidden ${darkMode ? 'bg-black/35' : 'bg-black/10'}`}>
        <div
          className={`h-full rounded-full transition-all duration-500 ${tone.bar}`}
          style={{ width: `${Math.min(100, Math.max(4, riskScore))}%` }}
        />
      </div>
    </div>
  )
}
