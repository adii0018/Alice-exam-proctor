import { AlertTriangle, Camera, Eye, Maximize, Mic, Minimize, Shield } from 'lucide-react'
import { useTheme } from '../../contexts/ThemeContext'
import AudioRiskIndicator from './AudioRiskIndicator'

export default function ProctorPanel({
  videoRef,
  faceStatus,
  violationCount,
  tabSwitchCount,
  faceCount = 0,
  fullscreenStrikes = 0,
  isFullscreen = true,
  onRequestFullscreen,
  isAudioMonitoring = false,
  audioRiskScore = 0,
  audioRiskLevel = 'Safe',
}) {
  const { darkMode } = useTheme()

  const faceMeta =
    faceStatus === 'detected'
      ? {
          icon: Eye,
          text: `Face Verified (${faceCount})`,
          tone: darkMode
            ? 'border-emerald-400/25 bg-emerald-500/15 text-emerald-300'
            : 'border-emerald-200 bg-emerald-50 text-emerald-700',
        }
      : faceStatus === 'multiple'
      ? {
          icon: AlertTriangle,
          text: `Multiple Faces (${faceCount})`,
          tone: darkMode
            ? 'border-amber-400/30 bg-amber-500/15 text-amber-300'
            : 'border-amber-200 bg-amber-50 text-amber-700',
        }
      : {
          icon: AlertTriangle,
          text: faceStatus === 'none' ? 'No Face Detected' : 'Initializing Camera...',
          tone: darkMode
            ? 'border-rose-400/30 bg-rose-500/15 text-rose-300'
            : 'border-rose-200 bg-rose-50 text-rose-700',
        }

  const FaceIcon = faceMeta.icon

  return (
    <div
      className={`rounded-[24px] border p-5 backdrop-blur-2xl space-y-4 ${
        darkMode
          ? 'border-white/[0.12] bg-gradient-to-b from-[#17171d]/92 to-[#0e0e12]/96 shadow-[0_18px_44px_rgba(0,0,0,0.68),inset_0_1px_0_0_rgba(255,255,255,0.12)]'
          : 'crystal-card-light'
      }`}
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span
            className={`flex h-8 w-8 items-center justify-center rounded-xl border ${
              darkMode
                ? 'border-emerald-400/25 bg-emerald-500/15 text-emerald-300'
                : 'border-blue-200 bg-blue-50 text-blue-600'
            }`}
          >
            <Shield className="w-4 h-4" />
          </span>
          <div>
            <h2 className={`text-sm font-bold tracking-tight ${darkMode ? 'text-white' : 'text-slate-900'}`}>
              AI Proctoring
            </h2>
            <p className={`text-[11px] ${darkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
              Monitoring active
            </p>
          </div>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10.5px] font-semibold ${
            darkMode
              ? 'border-emerald-400/25 bg-emerald-500/15 text-emerald-300'
              : 'border-emerald-200 bg-emerald-50 text-emerald-700'
          }`}
        >
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
          Live
        </span>
      </div>

      {/* Camera Preview */}
      <div className="relative aspect-video overflow-hidden rounded-2xl border border-white/15 bg-black">
        <video ref={videoRef} autoPlay muted playsInline className="h-full w-full object-cover" />
        <div className="absolute top-2.5 left-2.5 inline-flex items-center gap-1.5 rounded-full bg-black/65 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-md">
          <Camera className="w-3 h-3 text-emerald-400" />
          <span>Webcam</span>
        </div>
      </div>

      {/* Status Pills */}
      <div className="space-y-2">
        <div className={`flex items-center gap-2.5 rounded-xl border px-3 py-2 text-xs font-semibold ${faceMeta.tone}`}>
          <FaceIcon className="w-4 h-4 shrink-0" />
          <span>{faceMeta.text}</span>
        </div>

        <div
          className={`flex items-center gap-2.5 rounded-xl border px-3 py-2 text-xs font-semibold ${
            isAudioMonitoring
              ? darkMode
                ? 'border-emerald-400/25 bg-emerald-500/15 text-emerald-300'
                : 'border-emerald-200 bg-emerald-50 text-emerald-700'
              : darkMode
              ? 'border-white/[0.1] bg-white/[0.04] text-zinc-400'
              : 'border-slate-200 bg-slate-100 text-slate-600'
          }`}
        >
          <Mic className="w-4 h-4 shrink-0" />
          <span>{isAudioMonitoring ? 'Microphone Guard Active' : 'Microphone Standby'}</span>
        </div>

        <div
          className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs font-semibold ${
            isFullscreen
              ? darkMode
                ? 'border-emerald-400/25 bg-emerald-500/15 text-emerald-300'
                : 'border-emerald-200 bg-emerald-50 text-emerald-700'
              : darkMode
              ? 'border-rose-400/30 bg-rose-500/15 text-rose-300'
              : 'border-rose-200 bg-rose-50 text-rose-700'
          }`}
        >
          <span className="inline-flex items-center gap-2">
            {isFullscreen ? <Maximize className="w-4 h-4" /> : <Minimize className="w-4 h-4" />}
            <span>{isFullscreen ? 'Fullscreen Locked' : 'Fullscreen Exited'}</span>
          </span>
          {!isFullscreen && onRequestFullscreen && (
            <button
              type="button"
              onClick={onRequestFullscreen}
              className="rounded-full bg-rose-500 px-2.5 py-0.5 text-[10px] font-bold text-white"
            >
              Lock
            </button>
          )}
        </div>
      </div>

      {/* Audio Risk Meter */}
      <AudioRiskIndicator
        isMonitoring={isAudioMonitoring}
        riskScore={audioRiskScore}
        riskLevel={audioRiskLevel}
      />

      {/* Telemetry Grid */}
      <div className="grid grid-cols-3 gap-2 text-center">
        {[
          { label: 'Warnings', value: violationCount, tone: violationCount > 0 ? 'text-amber-400' : '' },
          { label: 'Tab Shifts', value: tabSwitchCount, tone: tabSwitchCount > 0 ? 'text-amber-400' : '' },
          { label: 'FS Strikes', value: `${fullscreenStrikes}/3`, tone: fullscreenStrikes > 0 ? 'text-rose-400' : '' },
        ].map((item) => (
          <div
            key={item.label}
            className={`rounded-xl border px-2 py-2.5 ${
              darkMode ? 'border-white/[0.08] bg-white/[0.03]' : 'border-slate-200 bg-slate-50'
            }`}
          >
            <p className={`text-sm font-bold ${item.tone || (darkMode ? 'text-white' : 'text-slate-900')}`}>
              {item.value}
            </p>
            <p className={`text-[10px] ${darkMode ? 'text-zinc-400' : 'text-slate-500'}`}>{item.label}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
