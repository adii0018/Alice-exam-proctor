import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  ArrowLeft,
  CheckCircle2,
  KeyRound,
  Play,
  Camera,
  Mic,
  UserCheck,
  Loader2,
  ShieldCheck,
  X,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import DashboardLayout from '../../components/student/DashboardLayout'
import QuizInterface from '../../components/student/QuizInterface'
import { useTheme } from '../../contexts/ThemeContext'
import { quizAPI } from '../../utils/api'
import toast from 'react-hot-toast'

const CHECKLIST = [
  'Allow camera and microphone access before entering the exam room.',
  'Sit in a well-lit, quiet space with your face centered in frame.',
  'Close extra browser tabs and messaging apps before starting.',
  'Ensure a stable internet connection for uninterrupted submission.',
]

const JoinExam = () => {
  const navigate = useNavigate()
  const { darkMode } = useTheme()
  const [activeQuiz, setActiveQuiz] = useState(null)

  const [code, setCode] = useState('')
  const [codeError, setCodeError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const [checkingDevices, setCheckingDevices] = useState(false)
  const [checks, setChecks] = useState({ camera: false, microphone: false, face: false })
  const [checkError, setCheckError] = useState('')

  const handleRunSystemCheck = async () => {
    setCheckingDevices(true)
    setCheckError('')
    setChecks({ camera: false, microphone: false, face: false })
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true })
      const hasCam = stream.getVideoTracks().length > 0
      const hasMic = stream.getAudioTracks().length > 0
      stream.getTracks().forEach((t) => t.stop())

      setChecks({ camera: hasCam, microphone: hasMic, face: hasCam })
      if (hasCam && hasMic) {
        toast.success('Camera & microphone ready!')
      } else {
        setCheckError('Missing camera or microphone track.')
      }
    } catch (err) {
      const msg =
        err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError'
          ? 'Camera/microphone permission denied. Allow access in browser settings.'
          : err.name === 'NotFoundError'
          ? 'No camera or microphone device found.'
          : 'Could not verify camera and microphone.'
      setCheckError(msg)
      toast.error(msg)
    } finally {
      setCheckingDevices(false)
    }
  }

  const handleSubmitCode = async (e) => {
    e.preventDefault()
    const clean = code.trim().toUpperCase()
    setCodeError('')
    if (!clean) {
      setCodeError('Please enter your 6-character exam code')
      toast.error('Please enter your exam code', { id: 'join-exam-toast' })
      return
    }
    setSubmitting(true)
    try {
      const response = await quizAPI.getByCode(clean)
      if (!response.data || !response.data.id) {
        throw new Error('Invalid quiz data received')
      }
      toast.success('Quiz found! Launching exam...', { id: 'join-exam-toast' })
      navigate(`/student/exam/${response.data.id}`)
    } catch (error) {
      const msg =
        error.response?.data?.error ||
        error.response?.data?.message ||
        error.message ||
        'Quiz not found'
      setCodeError(msg)
      toast.error(msg, { id: 'join-exam-toast' })
    } finally {
      setSubmitting(false)
    }
  }

  if (activeQuiz) {
    return <QuizInterface quiz={activeQuiz} onExit={() => setActiveQuiz(null)} />
  }

  const allReady = checks.camera && checks.microphone && checks.face

  return (
    <DashboardLayout title="Join Exam">
      <div className="mx-auto max-w-4xl space-y-6">
        <button
          type="button"
          onClick={() => navigate('/student')}
          className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold backdrop-blur-xl transition-all active:scale-95 cursor-pointer ${
            darkMode
              ? 'border-white/[0.1] bg-white/[0.05] text-zinc-200 hover:bg-white/[0.1]'
              : 'border-black/[0.06] bg-white/80 text-slate-800 hover:bg-white'
          }`}
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Dashboard</span>
        </button>

        {/* Unified Single-Screen Join & Pre-Check Grid */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left: 6-Character Exam Code Entry */}
          <motion.section
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className={`lg:col-span-7 rounded-[26px] border p-6 sm:p-7 backdrop-blur-2xl ${
              darkMode
                ? 'border-white/[0.12] bg-gradient-to-b from-[#17171b]/92 to-[#0a0a0c]/95 text-white shadow-[0_22px_54px_rgba(0,0,0,0.72),inset_0_1px_0_0_rgba(255,255,255,0.14)]'
                : 'border-black/[0.06] bg-white/85 text-slate-900 shadow-sm'
            }`}
          >
            <div className="mb-5 flex items-center gap-3">
              <div
                className={`flex h-11 w-11 items-center justify-center rounded-[14px] border ${
                  darkMode
                    ? 'border-white/[0.13] bg-gradient-to-b from-white/[0.12] to-white/[0.03] text-[#34d399] shadow-[inset_0_1px_0_rgba(255,255,255,0.15)]'
                    : 'border-black/[0.07] bg-slate-900/[0.05] text-emerald-600'
                }`}
              >
                <KeyRound className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold tracking-tight">Enter Exam Code</h2>
                <p className={`text-xs ${darkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
                  Enter the 6-character code from your instructor
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmitCode} noValidate className="space-y-5">
              <div className="relative">
                <div className="grid grid-cols-6 gap-2" aria-hidden="true">
                  {Array.from({ length: 6 }).map((_, idx) => {
                    const ch = code[idx] || ''
                    const active = idx === code.length && code.length < 6
                    return (
                      <div
                        key={idx}
                        className={`flex h-14 items-center justify-center rounded-2xl border text-xl font-bold transition-all ${
                          ch
                            ? darkMode
                              ? 'border-[#0a84ff]/60 bg-[#0a84ff]/15 text-white'
                              : 'border-[#0a84ff] bg-sky-50 text-slate-900'
                            : active
                            ? darkMode
                              ? 'border-white/35 bg-white/[0.06]'
                              : 'border-slate-400 bg-white'
                            : darkMode
                            ? 'border-white/[0.09] bg-black/35 text-zinc-600'
                            : 'border-black/[0.08] bg-black/[0.03] text-slate-400'
                        }`}
                      >
                        {ch || '•'}
                      </div>
                    )
                  })}
                </div>
                <input
                  type="text"
                  value={code}
                  onChange={(e) => {
                    setCode(e.target.value.replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, 6))
                    if (codeError) setCodeError('')
                  }}
                  aria-label="Exam access code"
                  maxLength={6}
                  className="absolute inset-0 h-full w-full cursor-text opacity-0"
                />
              </div>

              {codeError && (
                <p className="text-center text-xs font-medium text-[#ff6961]">{codeError}</p>
              )}

              <button
                type="submit"
                disabled={submitting || code.trim().length === 0}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-b from-[#0a84ff] to-[#0066cc] py-3 text-sm font-semibold text-white shadow-[0_6px_20px_rgba(10,132,255,0.35)] transition-all hover:brightness-110 active:scale-[0.98] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Starting Exam...</span>
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4" />
                    <span>Join Exam Now</span>
                  </>
                )}
              </button>

              <p className={`flex items-center justify-center gap-1.5 text-xs ${darkMode ? 'text-zinc-500' : 'text-slate-500'}`}>
                <ShieldCheck className="h-3.5 w-3.5 text-[#30d158]" />
                <span>AI proctoring activates only after you enter the exam</span>
              </p>
            </form>
          </motion.section>

          {/* Right: 1-Click Hardware Readiness Check */}
          <motion.section
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.06 }}
            className={`lg:col-span-5 flex flex-col justify-between rounded-[26px] border p-6 backdrop-blur-2xl ${
              darkMode
                ? 'border-white/[0.12] bg-gradient-to-b from-[#17171b]/92 to-[#0a0a0c]/95 text-white shadow-[0_22px_54px_rgba(0,0,0,0.72),inset_0_1px_0_0_rgba(255,255,255,0.14)]'
                : 'border-black/[0.06] bg-white/85 text-slate-900 shadow-sm'
            }`}
          >
            <div>
              <h3 className="text-base font-bold tracking-tight">System Check</h3>
              <p className={`mt-0.5 text-xs ${darkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
                Optional quick test before launching
              </p>

              <div
                className={`mt-4 overflow-hidden rounded-[18px] border divide-y ${
                  darkMode
                    ? 'border-white/[0.08] bg-white/[0.03] divide-white/[0.06]'
                    : 'border-black/[0.05] bg-black/[0.02] divide-black/[0.05]'
                }`}
              >
                {[
                  { icon: Camera, label: 'Camera', ok: checks.camera },
                  { icon: Mic, label: 'Microphone', ok: checks.microphone },
                  { icon: UserCheck, label: 'Face Framing', ok: checks.face },
                ].map(({ icon: Icon, label, ok }) => (
                  <div key={label} className="flex items-center justify-between px-3.5 py-2.5 text-xs">
                    <span className="flex items-center gap-2.5 font-medium">
                      <Icon className={`h-4 w-4 ${ok ? 'text-[#30d158]' : darkMode ? 'text-zinc-400' : 'text-slate-500'}`} />
                      <span>{label}</span>
                    </span>
                    {checkingDevices ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin text-[#0a84ff]" />
                    ) : ok ? (
                      <CheckCircle2 className="h-4 w-4 text-[#30d158]" />
                    ) : checkError ? (
                      <X className="h-4 w-4 text-[#ff453a]" />
                    ) : (
                      <span className={`text-[11px] ${darkMode ? 'text-zinc-500' : 'text-slate-400'}`}>Not checked</span>
                    )}
                  </div>
                ))}
              </div>

              {checkError && <p className="mt-2.5 text-[11px] text-[#ff6961]">{checkError}</p>}
            </div>

            <button
              type="button"
              onClick={handleRunSystemCheck}
              disabled={checkingDevices}
              className={`mt-5 flex w-full items-center justify-center gap-2 rounded-full border py-2.5 text-xs font-semibold transition-all active:scale-[0.98] cursor-pointer ${
                allReady
                  ? darkMode
                    ? 'border-[#30d158]/40 bg-[#30d158]/15 text-[#30d158]'
                    : 'border-emerald-300 bg-emerald-50 text-emerald-700'
                  : darkMode
                  ? 'border-white/[0.12] bg-white/[0.06] text-white hover:bg-white/[0.12]'
                  : 'border-black/[0.08] bg-black/[0.04] text-slate-800 hover:bg-black/[0.08]'
              }`}
            >
              {checkingDevices ? 'Checking Devices...' : allReady ? 'All Devices Ready ✓' : 'Test Camera & Mic'}
            </button>
          </motion.section>
        </div>

        {/* Checklist */}
        <section>
          <p className={`mb-2 px-3 text-xs font-bold uppercase tracking-wider ${darkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
            Before You Start
          </p>
          <div
            className={`overflow-hidden rounded-[22px] border divide-y backdrop-blur-2xl ${
              darkMode
                ? 'border-white/[0.12] bg-gradient-to-b from-[#17171b]/90 to-[#0a0a0c]/95 divide-white/[0.07]'
                : 'border-black/[0.06] bg-white/80 divide-black/[0.05]'
            }`}
          >
            {CHECKLIST.map((item) => (
              <div key={item} className="flex items-center gap-3 px-4 py-3 text-xs sm:text-sm">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#30d158]" />
                <span className={darkMode ? 'text-zinc-200' : 'text-slate-700'}>{item}</span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </DashboardLayout>
  )
}

export default JoinExam
