import { useState, useEffect, useRef, useCallback } from 'react'
import { motion } from 'framer-motion'
import { useLocation } from 'react-router-dom'
import {
  Moon,
  Camera,
  Mic,
  Maximize2,
  Wifi,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Play,
  Square,
  ShieldCheck,
} from 'lucide-react'
import DashboardLayout from '../../components/student/DashboardLayout'
import SoundSettings from '../../components/common/SoundSettings'
import { useTheme } from '../../contexts/ThemeContext'
import api from '../../utils/api'
import toast from 'react-hot-toast'

const DEVICE_STORAGE_KEY = 'alice_preferred_devices'

function IOSToggle({ checked, onChange, darkMode }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={onChange}
      className={`relative h-[28px] w-[48px] shrink-0 rounded-full transition-colors duration-200 cursor-pointer ${
        checked ? 'bg-[#34c759]' : darkMode ? 'bg-white/15' : 'bg-slate-300'
      }`}
    >
      <motion.span
        animate={{ x: checked ? 22 : 2 }}
        transition={{ type: 'spring', stiffness: 520, damping: 32 }}
        className="absolute top-[2px] left-0 h-[24px] w-[24px] rounded-full bg-white shadow-[0_2px_6px_rgba(0,0,0,0.28)]"
      />
    </button>
  )
}

function SettingsRow({ icon: Icon, label, description, checked, onChange, darkMode }) {
  return (
    <div className="flex items-center justify-between gap-4 px-4 py-3.5">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <span
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-[9px] border ${
            darkMode
              ? 'border-white/[0.13] bg-gradient-to-b from-white/[0.1] to-white/[0.03] text-zinc-100 shadow-[inset_0_1px_0_rgba(255,255,255,0.14)]'
              : 'border-black/[0.07] bg-slate-900/[0.05] text-slate-700'
          }`}
        >
          <Icon className="h-4 w-4" />
        </span>
        <div className="min-w-0">
          <p className={`text-sm font-medium ${darkMode ? 'text-white' : 'text-slate-900'}`}>{label}</p>
          <p className={`truncate text-xs ${darkMode ? 'text-zinc-400' : 'text-slate-500'}`}>{description}</p>
        </div>
      </div>
      <IOSToggle checked={checked} onChange={onChange} darkMode={darkMode} />
    </div>
  )
}

function GroupSection({ id, label, darkMode, children }) {
  return (
    <div id={id}>
      <p className={`mb-2 px-3 text-xs font-bold uppercase tracking-wider ${darkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
        {label}
      </p>
      <div
        className={`overflow-hidden rounded-[22px] border divide-y backdrop-blur-2xl ${
          darkMode
            ? 'border-white/[0.12] bg-gradient-to-b from-[#17171b]/90 to-[#0a0a0c]/95 divide-white/[0.07] shadow-[0_18px_42px_rgba(0,0,0,0.68),inset_0_1px_0_0_rgba(255,255,255,0.13)]'
            : 'border-black/[0.06] bg-white/80 divide-black/[0.05] shadow-sm'
        }`}
      >
        {children}
      </div>
    </div>
  )
}

const Settings = () => {
  const { darkMode, toggleDarkMode } = useTheme()
  const location = useLocation()

  const [preferredDevices, setPreferredDevices] = useState(() => {
    try {
      const saved = localStorage.getItem(DEVICE_STORAGE_KEY)
      return saved ? JSON.parse(saved) : { videoId: '', audioId: '' }
    } catch {
      return { videoId: '', audioId: '' }
    }
  })

  const [devices, setDevices] = useState({ cameras: [], mics: [] })
  const [checking, setChecking] = useState(false)
  const [testingActive, setTestingActive] = useState(false)
  const [micLevel, setMicLevel] = useState(0)
  const [checks, setChecks] = useState({
    camera: { status: 'idle', detail: 'Not tested yet' },
    mic: { status: 'idle', detail: 'Not tested yet' },
    fullscreen: {
      status: typeof document !== 'undefined' && document.fullscreenEnabled ? 'pass' : 'fail',
      detail:
        typeof document !== 'undefined' && document.fullscreenEnabled
          ? 'Fullscreen lock supported'
          : 'Fullscreen blocked by browser',
    },
    network: { status: 'idle', detail: 'Run check to measure latency' },
  })

  const videoRef = useRef(null)
  const streamRef = useRef(null)
  const audioCtxRef = useRef(null)
  const rafRef = useRef(0)

  const refreshDevices = useCallback(async () => {
    if (!navigator.mediaDevices?.enumerateDevices) return
    try {
      const list = await navigator.mediaDevices.enumerateDevices()
      setDevices({
        cameras: list.filter((d) => d.kind === 'videoinput'),
        mics: list.filter((d) => d.kind === 'audioinput'),
      })
    } catch {
      /* ignore enumeration failure before permission */
    }
  }, [])

  const stopHardwareTest = useCallback(() => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current)
      rafRef.current = 0
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {})
      audioCtxRef.current = null
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop())
      streamRef.current = null
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null
    }
    setMicLevel(0)
    setTestingActive(false)
  }, [])

  useEffect(() => {
    refreshDevices()
    navigator.mediaDevices?.addEventListener?.('devicechange', refreshDevices)
    return () => {
      navigator.mediaDevices?.removeEventListener?.('devicechange', refreshDevices)
      stopHardwareTest()
    }
  }, [refreshDevices, stopHardwareTest])

  useEffect(() => {
    if (location.hash === '#system-check') {
      const el = document.getElementById('system-check')
      el?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }, [location.hash])

  useEffect(() => {
    try {
      localStorage.setItem(DEVICE_STORAGE_KEY, JSON.stringify(preferredDevices))
    } catch {
      /* ignore storage errors */
    }
  }, [preferredDevices])

  const measureServerLatency = async () => {
    const start = performance.now()
    try {
      await api.get('/auth/me/')
      const ms = Math.max(1, Math.round(performance.now() - start))
      return { status: 'pass', detail: `Connected • ${ms} ms` }
    } catch {
      return { status: 'fail', detail: 'Backend unreachable' }
    }
  }

  const runSystemCheck = async () => {
    if (testingActive) {
      stopHardwareTest()
      return
    }

    setChecking(true)
    const nextChecks = {
      camera: { status: 'checking', detail: 'Checking camera...' },
      mic: { status: 'checking', detail: 'Checking microphone...' },
      fullscreen: {
        status: document.fullscreenEnabled ? 'pass' : 'fail',
        detail: document.fullscreenEnabled ? 'Fullscreen lock supported' : 'Fullscreen blocked by browser',
      },
      network: { status: 'checking', detail: 'Measuring server latency...' },
    }
    setChecks(nextChecks)

    const networkResult = await measureServerLatency()

    let cameraResult = { status: 'fail', detail: 'No camera detected' }
    let micResult = { status: 'fail', detail: 'No microphone detected' }

    if (!navigator.mediaDevices?.getUserMedia) {
      cameraResult = { status: 'fail', detail: 'Media API unavailable' }
      micResult = { status: 'fail', detail: 'Media API unavailable' }
    } else {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: preferredDevices.videoId ? { deviceId: { exact: preferredDevices.videoId } } : true,
          audio: preferredDevices.audioId ? { deviceId: { exact: preferredDevices.audioId } } : true,
        })
        streamRef.current = stream
        const videoTrack = stream.getVideoTracks()[0]
        const audioTrack = stream.getAudioTracks()[0]

        if (videoTrack) {
          cameraResult = { status: 'pass', detail: videoTrack.label || 'Camera active' }
          if (videoRef.current) {
            videoRef.current.srcObject = stream
            videoRef.current.play().catch(() => {})
          }
        }
        if (audioTrack) {
          micResult = { status: 'pass', detail: audioTrack.label || 'Microphone active' }
          try {
            const AudioCtx = window.AudioContext || window.webkitAudioContext
            if (AudioCtx) {
              const ctx = new AudioCtx()
              audioCtxRef.current = ctx
              const source = ctx.createMediaStreamSource(stream)
              const analyser = ctx.createAnalyser()
              analyser.fftSize = 256
              source.connect(analyser)
              const data = new Uint8Array(analyser.frequencyBinCount)
              const tick = () => {
                if (!streamRef.current) return
                analyser.getByteFrequencyData(data)
                const avg = data.reduce((sum, v) => sum + v, 0) / data.length
                setMicLevel(Math.min(100, Math.round((avg / 90) * 100)))
                rafRef.current = requestAnimationFrame(tick)
              }
              rafRef.current = requestAnimationFrame(tick)
            }
          } catch {
            /* ignore audio meter fallback */
          }
        }

        setTestingActive(true)
        await refreshDevices()
      } catch (err) {
        const denied = err?.name === 'NotAllowedError' || err?.name === 'PermissionDeniedError'
        const detail = denied ? 'Permission denied in browser' : 'Device unavailable or busy'
        cameraResult = { status: 'fail', detail }
        micResult = { status: 'fail', detail }
      }
    }

    setChecks((prev) => ({
      ...prev,
      camera: cameraResult,
      mic: micResult,
      network: networkResult,
    }))
    setChecking(false)

    if (cameraResult.status === 'pass' && micResult.status === 'pass' && networkResult.status === 'pass') {
      toast.success('All systems exam-ready', { id: 'settings-toast' })
    } else if (networkResult.status === 'pass') {
      toast.error(cameraResult.detail, { id: 'settings-toast' })
    }
  }

  const allReady =
    checks.camera.status === 'pass' &&
    checks.mic.status === 'pass' &&
    checks.fullscreen.status === 'pass' &&
    checks.network.status === 'pass'

  const selectClass = `w-full rounded-xl border px-3 py-2 text-xs font-semibold outline-none cursor-pointer ${
    darkMode
      ? 'border-white/[0.12] bg-[#141418] text-white'
      : 'border-black/[0.08] bg-black/[0.03] text-slate-900'
  }`

  const statusItems = [
    { key: 'camera', icon: Camera, label: 'Webcam', state: checks.camera },
    { key: 'mic', icon: Mic, label: 'Microphone', state: checks.mic },
    { key: 'fullscreen', icon: Maximize2, label: 'Fullscreen', state: checks.fullscreen },
    { key: 'network', icon: Wifi, label: 'Server Link', state: checks.network },
  ]

  return (
    <DashboardLayout title="Settings">
      <div className="mx-auto max-w-4xl space-y-6">
        <GroupSection label="Appearance" darkMode={darkMode}>
          <SettingsRow
            darkMode={darkMode}
            icon={Moon}
            label="Dark Mode"
            description="Toggle between iOS dark glass and crisp light theme"
            checked={darkMode}
            onChange={(e) => {
              const next = !darkMode
              toggleDarkMode(e)
              toast.success(next ? 'Switched to Dark mode' : 'Switched to Light mode', { id: 'settings-toast' })
            }}
          />
        </GroupSection>

        <SoundSettings />

        {/* Pre-Exam Hardware & System Readiness Check */}
        <div id="system-check">
          <p className={`mb-2 px-3 text-xs font-bold uppercase tracking-wider ${darkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
            Pre-Exam System Check
          </p>

          <div
            className={`rounded-[22px] border p-5 backdrop-blur-2xl ${
              darkMode
                ? 'border-white/[0.12] bg-gradient-to-b from-[#17171b]/90 to-[#0a0a0c]/95 text-zinc-100 shadow-[0_18px_42px_rgba(0,0,0,0.68),inset_0_1px_0_0_rgba(255,255,255,0.13)]'
                : 'border-black/[0.06] bg-white/80 text-slate-900 shadow-sm'
            }`}
          >
            {/* Header + Action */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-black/[0.06] dark:border-white/[0.07]">
              <div className="flex items-center gap-3">
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border ${
                    darkMode
                      ? 'border-white/[0.13] bg-gradient-to-b from-white/[0.12] to-white/[0.03] text-[#34d399] shadow-[inset_0_1px_0_rgba(255,255,255,0.14)]'
                      : 'border-black/[0.07] bg-slate-900/[0.05] text-emerald-600'
                  }`}
                >
                  <ShieldCheck className="h-4 w-4" />
                </span>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className={`text-sm font-semibold ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                      Camera, Mic &amp; Browser Readiness
                    </h3>
                    {allReady && (
                      <span className="rounded-full bg-[#30d158]/15 px-2 py-0.5 text-[10px] font-bold text-[#30d158]">
                        Exam Ready
                      </span>
                    )}
                  </div>
                  <p className={`text-xs ${darkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
                    Verify your webcam, microphone levels, and connection before entering an exam
                  </p>
                </div>
              </div>

              <button
                type="button"
                disabled={checking}
                onClick={runSystemCheck}
                className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold text-white transition-all active:scale-95 cursor-pointer disabled:opacity-60 ${
                  testingActive
                    ? 'bg-gradient-to-b from-[#ff453a] to-[#d93025] shadow-[0_4px_14px_rgba(255,69,58,0.35)]'
                    : 'bg-gradient-to-b from-[#0a84ff] to-[#0066cc] shadow-[0_4px_14px_rgba(10,132,255,0.35)]'
                }`}
              >
                {checking ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    <span>Checking...</span>
                  </>
                ) : testingActive ? (
                  <>
                    <Square className="h-3 w-3 fill-current" />
                    <span>Stop Test</span>
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5 fill-current" />
                    <span>Run System Check</span>
                  </>
                )}
              </button>
            </div>

            {/* Preferred Device Selectors */}
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className={`mb-1.5 block text-[11px] font-semibold uppercase tracking-wider ${darkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
                  Preferred Camera
                </label>
                <select
                  value={preferredDevices.videoId}
                  onChange={(e) => {
                    setPreferredDevices((prev) => ({ ...prev, videoId: e.target.value }))
                    toast.success('Preferred camera saved', { id: 'settings-toast' })
                  }}
                  className={selectClass}
                >
                  <option value="">System Default Camera</option>
                  {devices.cameras.map((cam, idx) => (
                    <option key={cam.deviceId || idx} value={cam.deviceId}>
                      {cam.label || `Camera ${idx + 1}`}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={`mb-1.5 block text-[11px] font-semibold uppercase tracking-wider ${darkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
                  Preferred Microphone
                </label>
                <select
                  value={preferredDevices.audioId}
                  onChange={(e) => {
                    setPreferredDevices((prev) => ({ ...prev, audioId: e.target.value }))
                    toast.success('Preferred microphone saved', { id: 'settings-toast' })
                  }}
                  className={selectClass}
                >
                  <option value="">System Default Microphone</option>
                  {devices.mics.map((mic, idx) => (
                    <option key={mic.deviceId || idx} value={mic.deviceId}>
                      {mic.label || `Microphone ${idx + 1}`}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Live Preview + Diagnostics Grid */}
            <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-12">
              {/* Live Camera Preview */}
              <div
                className={`relative overflow-hidden rounded-2xl border md:col-span-5 aspect-video flex items-center justify-center ${
                  darkMode ? 'border-white/[0.08] bg-black/45' : 'border-black/[0.06] bg-slate-100'
                }`}
              >
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className={`h-full w-full object-cover -scale-x-100 ${testingActive ? 'block' : 'hidden'}`}
                />
                {!testingActive && (
                  <div className="px-4 text-center">
                    <Camera className={`mx-auto mb-1.5 h-6 w-6 ${darkMode ? 'text-zinc-500' : 'text-slate-400'}`} />
                    <p className={`text-xs font-medium ${darkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
                      Camera preview stays off until you run a test
                    </p>
                  </div>
                )}
                {testingActive && (
                  <span className="absolute top-2.5 left-2.5 inline-flex items-center gap-1.5 rounded-full bg-black/65 px-2.5 py-0.5 text-[10px] font-semibold text-white backdrop-blur-md">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#30d158] animate-pulse" />
                    Live Preview
                  </span>
                )}
              </div>

              {/* 4 Diagnostic Rows + Mic Level Bar */}
              <div className="space-y-2.5 md:col-span-7">
                {statusItems.map(({ key, icon: Icon, label, state }) => {
                  const isPass = state.status === 'pass'
                  const isFail = state.status === 'fail'
                  return (
                    <div
                      key={key}
                      className={`flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 ${
                        darkMode ? 'border-white/[0.07] bg-white/[0.03]' : 'border-black/[0.05] bg-black/[0.02]'
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <Icon
                          className={`h-4 w-4 shrink-0 ${
                            isPass
                              ? 'text-[#30d158]'
                              : isFail
                              ? 'text-[#ff453a]'
                              : darkMode
                              ? 'text-zinc-400'
                              : 'text-slate-500'
                          }`}
                        />
                        <div className="min-w-0">
                          <p className={`text-xs font-semibold ${darkMode ? 'text-white' : 'text-slate-900'}`}>{label}</p>
                          <p className={`truncate text-[11px] ${darkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
                            {state.detail}
                          </p>
                        </div>
                      </div>

                      {state.status === 'checking' ? (
                        <Loader2 className="h-4 w-4 shrink-0 animate-spin text-[#0a84ff]" />
                      ) : isPass ? (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-[#30d158]" />
                      ) : isFail ? (
                        <AlertCircle className="h-4 w-4 shrink-0 text-[#ff453a]" />
                      ) : (
                        <span className={`text-[10px] font-semibold uppercase ${darkMode ? 'text-zinc-500' : 'text-slate-400'}`}>
                          Idle
                        </span>
                      )}
                    </div>
                  )
                })}

                {/* Live Mic Input Level Meter */}
                <div
                  className={`rounded-xl border px-3.5 py-2.5 ${
                    darkMode ? 'border-white/[0.07] bg-white/[0.03]' : 'border-black/[0.05] bg-black/[0.02]'
                  }`}
                >
                  <div className="mb-1.5 flex items-center justify-between text-[11px]">
                    <span className={`font-medium ${darkMode ? 'text-zinc-300' : 'text-slate-700'}`}>
                      Microphone Input Level
                    </span>
                    <span className="font-bold tabular-nums">{micLevel}%</span>
                  </div>
                  <div className={`h-2 w-full overflow-hidden rounded-full ${darkMode ? 'bg-white/10' : 'bg-slate-200'}`}>
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#30d158] to-[#0a84ff] transition-[width] duration-75"
                      style={{ width: `${micLevel}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}

export default Settings
