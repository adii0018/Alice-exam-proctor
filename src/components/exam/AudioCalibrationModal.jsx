import { useEffect, useRef } from 'react'
import {
  AlertTriangle,
  Camera,
  CameraOff,
  CheckCircle2,
  Loader2,
  Mic,
  MicOff,
  Play,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react'
import { useTheme } from '../../contexts/ThemeContext'

export default function AudioCalibrationModal({
  isOpen,
  isCalibrating,
  calibrationProgress,
  isCalibrated,
  onStartCalibration,
  onStartExam,
  examTitle = '',
  durationMinutes = 30,
  questionCount = 0,
  cameraReady = false,
  micReady = false,
  isCheckingHardware = false,
  hardwareError = '',
  micLevel = 0,
  previewStream = null,
  onEnableHardware,
}) {
  const { darkMode } = useTheme()
  const previewVideoRef = useRef(null)

  useEffect(() => {
    const videoEl = previewVideoRef.current
    if (!videoEl) return
    if (previewStream && cameraReady) {
      videoEl.srcObject = previewStream
      videoEl.play?.().catch(() => {})
    } else {
      videoEl.srcObject = null
    }
  }, [cameraReady, isOpen, previewStream])

  if (!isOpen) return null

  const hardwareReady = Boolean(cameraReady && micReady)

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
      <div
        className={`w-full max-w-lg rounded-[28px] border p-6 backdrop-blur-2xl ${
          darkMode
            ? 'border-white/[0.14] bg-[#121217]/96 text-white shadow-[0_28px_72px_rgba(0,0,0,0.85),inset_0_1px_0_0_rgba(255,255,255,0.14)]'
            : 'border-slate-200 bg-white text-slate-900 shadow-2xl'
        }`}
      >
        {/* Header */}
        <div className="text-center space-y-2 mb-5">
          <div className="flex justify-center">
            <span
              className={`flex h-12 w-12 items-center justify-center rounded-2xl border ${
                hardwareReady
                  ? darkMode
                    ? 'border-emerald-400/35 bg-emerald-500/15 text-emerald-300'
                    : 'border-emerald-200 bg-emerald-50 text-emerald-600'
                  : darkMode
                  ? 'border-amber-400/30 bg-amber-500/15 text-amber-300'
                  : 'border-amber-200 bg-amber-50 text-amber-600'
              }`}
            >
              {hardwareReady ? <ShieldCheck className="w-6 h-6" /> : <Camera className="w-6 h-6" />}
            </span>
          </div>

          <p className={`text-[11px] font-semibold uppercase tracking-wider ${darkMode ? 'text-emerald-400' : 'text-blue-600'}`}>
            Proctored System Check {examTitle ? `· ${examTitle}` : ''}
          </p>
          <h2 className="text-xl font-bold tracking-tight">
            {hardwareReady ? 'Camera & Microphone Ready' : 'Enable Camera & Microphone'}
          </h2>
          <p className={`text-xs leading-relaxed ${darkMode ? 'text-zinc-400' : 'text-slate-600'}`}>
            {hardwareReady
              ? 'Both camera and microphone are active. You can start the exam immediately or calibrate ambient room noise.'
              : 'Camera and microphone access are mandatory for proctored exams. Turn both on below to unlock the Start Exam button.'}
          </p>
        </div>

        {/* Exam Metadata */}
        {(questionCount > 0 || durationMinutes > 0) && (
          <div
            className={`mb-4 grid grid-cols-2 gap-2.5 rounded-2xl border p-3 text-center text-xs ${
              darkMode ? 'border-white/[0.08] bg-white/[0.03]' : 'border-slate-200 bg-slate-50'
            }`}
          >
            <div>
              <p className="text-base font-bold">{questionCount}</p>
              <p className={darkMode ? 'text-zinc-400' : 'text-slate-500'}>Questions</p>
            </div>
            <div>
              <p className="text-base font-bold">{durationMinutes} min</p>
              <p className={darkMode ? 'text-zinc-400' : 'text-slate-500'}>Duration</p>
            </div>
          </div>
        )}

        {/* Live Camera Preview & Hardware Cards */}
        <div className="mb-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
          {/* Camera Check Card */}
          <div
            className={`rounded-2xl border p-3 transition-colors ${
              cameraReady
                ? darkMode
                  ? 'border-emerald-400/30 bg-emerald-500/10'
                  : 'border-emerald-200 bg-emerald-50/70'
                : darkMode
                ? 'border-rose-400/25 bg-rose-500/10'
                : 'border-rose-200 bg-rose-50/70'
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold">
                {cameraReady ? (
                  <Camera className="w-4 h-4 text-emerald-500" />
                ) : (
                  <CameraOff className="w-4 h-4 text-rose-500" />
                )}
                Camera
              </span>
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                  cameraReady
                    ? darkMode
                      ? 'bg-emerald-500/20 text-emerald-300'
                      : 'bg-emerald-100 text-emerald-700'
                    : darkMode
                    ? 'bg-rose-500/20 text-rose-300'
                    : 'bg-rose-100 text-rose-700'
                }`}
              >
                {cameraReady ? 'ON' : 'OFF'}
              </span>
            </div>

            <div className="relative h-24 w-full overflow-hidden rounded-xl bg-black/80 flex items-center justify-center">
              {cameraReady && previewStream ? (
                <video
                  ref={previewVideoRef}
                  autoPlay
                  playsInline
                  muted
                  className="h-full w-full object-cover -scale-x-100"
                />
              ) : (
                <div className="flex flex-col items-center gap-1 text-[11px] text-zinc-400">
                  <CameraOff className="w-5 h-5 text-rose-400" />
                  <span>Camera required</span>
                </div>
              )}
            </div>
          </div>

          {/* Microphone Check Card */}
          <div
            className={`rounded-2xl border p-3 flex flex-col justify-between transition-colors ${
              micReady
                ? darkMode
                  ? 'border-emerald-400/30 bg-emerald-500/10'
                  : 'border-emerald-200 bg-emerald-50/70'
                : darkMode
                ? 'border-rose-400/25 bg-rose-500/10'
                : 'border-rose-200 bg-rose-50/70'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold">
                {micReady ? (
                  <Mic className="w-4 h-4 text-emerald-500" />
                ) : (
                  <MicOff className="w-4 h-4 text-rose-500" />
                )}
                Microphone
              </span>
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                  micReady
                    ? darkMode
                      ? 'bg-emerald-500/20 text-emerald-300'
                      : 'bg-emerald-100 text-emerald-700'
                    : darkMode
                    ? 'bg-rose-500/20 text-rose-300'
                    : 'bg-rose-100 text-rose-700'
                }`}
              >
                {micReady ? 'ON' : 'OFF'}
              </span>
            </div>

            <div className="my-3 space-y-2">
              <div className="flex items-center justify-between text-[11px]">
                <span className={darkMode ? 'text-zinc-300' : 'text-slate-600'}>
                  {micReady ? 'Audio input live' : 'Mic permission needed'}
                </span>
                {micReady && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />}
              </div>
              <div className={`h-2.5 w-full overflow-hidden rounded-full ${darkMode ? 'bg-white/[0.08]' : 'bg-slate-200'}`}>
                <div
                  className={`h-full rounded-full transition-all duration-100 ${
                    micReady ? 'bg-gradient-to-r from-emerald-500 to-teal-400' : 'bg-rose-500/40'
                  }`}
                  style={{ width: `${micReady ? Math.max(12, Math.min(100, micLevel)) : 0}%` }}
                />
              </div>
            </div>

            <p className={`text-[10px] leading-snug ${darkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
              {isCalibrated
                ? 'Room baseline calibrated.'
                : micReady
                ? 'Auto-calibrates smoothly when exam starts.'
                : 'Audio guard detects background voices.'}
            </p>
          </div>
        </div>

        {/* Calibration progress bar when calibrating */}
        {isCalibrating && (
          <div className="mb-4 space-y-1.5">
            <div className="flex justify-between text-xs font-semibold">
              <span>Calibrating room noise baseline...</span>
              <span>{Math.round(calibrationProgress)}%</span>
            </div>
            <div className={`h-2 w-full rounded-full overflow-hidden ${darkMode ? 'bg-white/[0.08]' : 'bg-slate-200'}`}>
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#0a84ff] to-[#34d399] transition-all duration-300"
                style={{ width: `${calibrationProgress}%` }}
              />
            </div>
          </div>
        )}

        {/* Error Alert if Hardware Blocked / Missing */}
        {hardwareError && !hardwareReady && (
          <div
            className={`mb-4 flex items-start gap-2.5 rounded-2xl border px-3.5 py-3 text-xs leading-relaxed ${
              darkMode
                ? 'border-rose-400/35 bg-rose-500/12 text-rose-200'
                : 'border-rose-200 bg-rose-50 text-rose-800'
            }`}
          >
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-rose-500" />
            <span>{hardwareError}</span>
          </div>
        )}

        {/* Action Buttons — NO SKIP OPTION */}
        <div className="flex flex-col gap-2.5">
          {!hardwareReady ? (
            <button
              type="button"
              disabled={isCheckingHardware}
              onClick={onEnableHardware}
              className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-b from-[#0a84ff] to-[#0066cc] py-3 text-sm font-semibold text-white shadow-[0_8px_22px_rgba(10,132,255,0.35)] hover:brightness-110 disabled:opacity-60"
            >
              {isCheckingHardware ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Checking Camera &amp; Microphone...</span>
                </>
              ) : hardwareError ? (
                <>
                  <RefreshCw className="w-4 h-4" />
                  <span>Retry Camera &amp; Microphone</span>
                </>
              ) : (
                <>
                  <Camera className="w-4 h-4" />
                  <span>Turn On Camera &amp; Microphone</span>
                </>
              )}
            </button>
          ) : isCalibrating ? (
            <button
              type="button"
              disabled
              className={`w-full rounded-full py-3 text-sm font-semibold opacity-60 cursor-not-allowed ${
                darkMode ? 'bg-white/[0.08] text-zinc-300' : 'bg-slate-200 text-slate-600'
              }`}
            >
              Calibrating... Please stay silent
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={onStartExam}
                className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-b from-emerald-500 to-emerald-600 py-3 text-sm font-semibold text-white shadow-[0_8px_22px_rgba(16,185,129,0.35)] hover:brightness-110"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Start Exam Now</span>
              </button>
              {!isCalibrated && (
                <button
                  type="button"
                  onClick={onStartCalibration}
                  className={`w-full inline-flex items-center justify-center gap-1.5 rounded-full border py-2 text-xs font-semibold transition-colors ${
                    darkMode
                      ? 'border-white/[0.1] bg-white/[0.04] text-zinc-300 hover:bg-white/[0.08]'
                      : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <Mic className="w-3.5 h-3.5" />
                  <span>Optional: Calibrate Room Noise (3s)</span>
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
