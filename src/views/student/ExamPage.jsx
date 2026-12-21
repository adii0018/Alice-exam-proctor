import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import { AlertTriangle, Camera, Eye, Loader2, Maximize2, Mic } from 'lucide-react'
import ExamTopBar from '../../components/exam/ExamTopBar'
import QuestionPanel from '../../components/exam/QuestionPanel'
import ProctorPanel from '../../components/exam/ProctorPanel'
import WarningModal from '../../components/exam/WarningModal'
import ExitConfirmModal from '../../components/exam/ExitConfirmModal'
import RulesModal from '../../components/exam/RulesModal'
import MultiFaceWarning from '../../components/exam/MultiFaceWarning'
import GazeWarning from '../../components/exam/GazeWarning'
import AudioWarning from '../../components/exam/AudioWarning'
import AudioCalibrationModal from '../../components/exam/AudioCalibrationModal'
import useProctoring, { Decision } from '../../hooks/useProctoring'
import { useSmartAudioDetection } from '../../hooks/useSmartAudioDetection'
import { useAuth } from '../../contexts/AuthContext'
import { useTheme } from '../../contexts/ThemeContext'
import soundManager from '../../utils/soundEffects'
import { flagAPI } from '../../utils/api'
import { FullscreenGuard } from '../../utils/proctoring/FullscreenGuard'

export default function ExamPage() {
  const { examId } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { darkMode } = useTheme()

  const draftKey = `exam_draft_${examId}_${
    user?._id ||
    user?.id ||
    (() => {
      try {
        const u = JSON.parse(localStorage.getItem('user') || '{}')
        return u._id || u.id || 'student'
      } catch {
        return 'student'
      }
    })()
  }`
  const draftKeyRef = useRef(draftKey)
  draftKeyRef.current = draftKey

  const [exam, setExam] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [examStarted, setExamStarted] = useState(false)
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [answers, setAnswers] = useState({})
  const [markedForReview, setMarkedForReview] = useState(() => new Set())
  const [timeRemaining, setTimeRemaining] = useState(3600)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [draftSaved, setDraftSaved] = useState(false)

  const [isFullscreen, setIsFullscreen] = useState(() => Boolean(document.fullscreenElement))
  const [showMultiFaceWarning, setShowMultiFaceWarning] = useState(false)
  const [showGazeWarning, setShowGazeWarning] = useState(false)
  const [showWarning, setShowWarning] = useState(false)
  const [showExitConfirm, setShowExitConfirm] = useState(false)
  const [showRules, setShowRules] = useState(false)
  const [warningMessage, setWarningMessage] = useState('')

  // Calibration & mandatory hardware gate state
  const [showCalibrationModal, setShowCalibrationModal] = useState(false)
  const [audioCalibrationDone, setAudioCalibrationDone] = useState(false)
  const [audioViolations, setAudioViolations] = useState([])
  const [cameraReady, setCameraReady] = useState(false)
  const [micReady, setMicReady] = useState(false)
  const [isCheckingHardware, setIsCheckingHardware] = useState(false)
  const [hardwareError, setHardwareError] = useState('')
  const [micLevel, setMicLevel] = useState(0)
  const [previewStream, setPreviewStream] = useState(null)

  const preCheckAudioStreamRef = useRef(null)
  const preCheckAudioCtxRef = useRef(null)
  const preCheckRafRef = useRef(null)
  const hardwareCheckInFlightRef = useRef(false)

  // Audio warning banner
  const [showAudioWarning, setShowAudioWarning] = useState(false)
  const [audioWarningSeverity, setAudioWarningSeverity] = useState('medium')
  const [audioWarningMessage, setAudioWarningMessage] = useState('')

  const videoRef = useRef(null)
  const wsRef = useRef(null)
  const fullscreenGuardRef = useRef(null)
  const warningTimerRef = useRef(null)
  const audioWarningTimerRef = useRef(null)
  const [fullscreenStrikes, setFullscreenStrikes] = useState(0)

  // Always-fresh refs to eliminate stale closures inside timer & fullscreen auto-submit
  const examRef = useRef(null)
  const answersRef = useRef({})
  const timeRemainingRef = useRef(3600)
  const violationsRef = useRef([])
  const audioViolationsRef = useRef([])
  const isSubmittingRef = useRef(false)
  const scoreRef = useRef(0)
  const decisionRef = useRef(Decision.CLEAN)
  const getReportRef = useRef(() => ({}))

  examRef.current = exam
  answersRef.current = answers
  timeRemainingRef.current = timeRemaining
  audioViolationsRef.current = audioViolations

  const showWarningToast = useCallback((msg) => {
    setWarningMessage(msg)
    setShowWarning(true)
    if (warningTimerRef.current) clearTimeout(warningTimerRef.current)
    warningTimerRef.current = setTimeout(() => setShowWarning(false), 4000)
  }, [])

  const triggerAudioWarning = useCallback((severity, message) => {
    setAudioWarningSeverity(severity)
    setAudioWarningMessage(message)
    setShowAudioWarning(true)
    if (audioWarningTimerRef.current) clearTimeout(audioWarningTimerRef.current)
    audioWarningTimerRef.current = setTimeout(() => setShowAudioWarning(false), 4500)
  }, [])

  const emitRealtimeViolation = useCallback((type, severity, metadata) => {
    if (wsRef.current?.readyState !== WebSocket.OPEN) return
    try {
      const currentUser = JSON.parse(localStorage.getItem('user') || '{}')
      wsRef.current.send(
        JSON.stringify({
          type: 'violation_alert',
          student_id: currentUser._id || currentUser.id,
          violation_type: type,
          severity,
          metadata,
        })
      )
    } catch {
      // ignore ws send errors
    }
  }, [])

  // Proctoring pipeline activates only once examStarted is true
  const {
    faceCount,
    isLookingAway,
    gazeDirection,
    score,
    decision,
    tabSwitchCount,
    violations,
    getReport,
    calibrateGaze,
    gazePattern,
  } = useProctoring({
    videoRef,
    enabled: Boolean(exam && examStarted),
    onGazePattern: () => {
      soundManager.playViolationAlert()
    },
    onViolation: async (entry) => {
      soundManager.playViolationAlert()
      try {
        await flagAPI.create({
          quiz_id: examId,
          type: entry.type,
          severity: entry.severity,
          timestamp: entry.timestamp,
          metadata: entry,
        })
      } catch {
        // non-blocking
      }
      emitRealtimeViolation(entry.type, entry.severity, entry)
    },
  })

  violationsRef.current = violations
  scoreRef.current = score
  decisionRef.current = decision
  getReportRef.current = getReport

  // Smart audio monitoring
  const {
    isCalibrating,
    calibrationProgress,
    isCalibrated,
    isMonitoring,
    decayedRiskScore,
    riskLevel: audioRiskLevel,
    startCalibration,
    startMonitoring: startAudioMonitoring,
    stopMonitoring: stopAudioMonitoring,
    resetRiskScore,
  } = useSmartAudioDetection({
    enabled: Boolean(exam),
    autoStart: false,
    onViolation: async (violation, throttled) => {
      if (violation._isSystemEvent || !examStarted) return
      const sev = String(violation.severity || 'medium').toLowerCase()
      setAudioViolations((prev) =>
        [{ ...violation, type: 'AUDIO_ANOMALY', severity: sev }, ...prev].slice(0, 200)
      )
      soundManager.playViolationAlert()

      if (!throttled) {
        if (sev === 'high') {
          showWarningToast('Loud voice detected! Session flagged for review.')
        } else {
          triggerAudioWarning(
            sev,
            sev === 'medium'
              ? 'Background speaking detected. Please stay silent.'
              : 'Voice detected. Please remain silent during the exam.'
          )
        }
      }

      try {
        await flagAPI.create({
          quiz_id: examId,
          type: 'AUDIO_ANOMALY',
          severity: violation.severity,
          timestamp: violation.timestamp,
          metadata: violation,
        })
      } catch {
        // non-blocking
      }
      emitRealtimeViolation('AUDIO_ANOMALY', violation.severity, violation)
    },
  })

  const stopPreCheckAudioMeter = useCallback(() => {
    if (preCheckRafRef.current) {
      cancelAnimationFrame(preCheckRafRef.current)
      preCheckRafRef.current = null
    }
    if (preCheckAudioCtxRef.current) {
      preCheckAudioCtxRef.current.close?.().catch?.(() => {})
      preCheckAudioCtxRef.current = null
    }
    if (preCheckAudioStreamRef.current) {
      preCheckAudioStreamRef.current.getTracks().forEach((t) => t.stop())
      preCheckAudioStreamRef.current = null
    }
    setMicLevel(0)
  }, [])

  const cleanup = useCallback(() => {
    if (warningTimerRef.current) clearTimeout(warningTimerRef.current)
    if (audioWarningTimerRef.current) clearTimeout(audioWarningTimerRef.current)
    stopPreCheckAudioMeter()
    stopAudioMonitoring()
    fullscreenGuardRef.current?.stop()
    wsRef.current?.close()
    wsRef.current = null
    if (videoRef.current?.srcObject) {
      videoRef.current.srcObject.getTracks().forEach((t) => t.stop())
      videoRef.current.srcObject = null
    }
    setPreviewStream(null)
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {})
    }
  }, [stopAudioMonitoring, stopPreCheckAudioMeter])

  const cleanupRef = useRef(cleanup)
  cleanupRef.current = cleanup

  const handleConfirmSubmit = useCallback(async () => {
    if (isSubmittingRef.current || !examRef.current) return
    isSubmittingRef.current = true
    setIsSubmitting(true)

    try {
      soundManager.playExamEnd()
      const currentExam = examRef.current
      const latestAnswers = answersRef.current
      const token = localStorage.getItem('token')

      let correctCount = 0
      let wrongCount = 0
      const transformedAnswers = {}

      Object.keys(latestAnswers).forEach((qId) => {
        const question = currentExam.questions.find((q) => String(q.id) === String(qId))
        if (!question) return
        const val = latestAnswers[qId]
        if (val === undefined || val === null) return

        const selectedOptionId = Number(val)
        transformedAnswers[qId] = selectedOptionId

        const correctOptionId = Number(question.correctAnswer)
        if (
          Number.isFinite(correctOptionId) &&
          correctOptionId >= 0 &&
          String(question.correctAnswer).trim() !== ''
        ) {
          if (selectedOptionId === correctOptionId) correctCount++
          else wrongCount++
          return
        }

        const selectedText = question.options[selectedOptionId]?.text
        if (selectedText !== undefined && selectedText === question.correctAnswer) correctCount++
        else wrongCount++
      })

      const totalQuestions = currentExam.questions.length
      const timeSpentSeconds = Math.max(0, currentExam.duration * 60 - timeRemainingRef.current)
      const timeTaken = `${Math.floor(timeSpentSeconds / 60)}:${String(timeSpentSeconds % 60).padStart(2, '0')}`
      const fallbackPercentage = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0
      const proctoringReport = getReportRef.current?.() || {}

      const res = await fetch(
        `${import.meta.env.VITE_API_URL || 'http://localhost:8000/api'}/quizzes/${examId}/submit/`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            answers: transformedAnswers,
            proctoringReport,
            timeSpent: timeSpentSeconds,
          }),
        }
      )

      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error(err.error || err.message || 'Failed to submit exam')
      }

      const submitData = await res.json().catch(() => ({}))
      const backendCorrect =
        submitData.correct ?? submitData.correct_answers ?? submitData.correctAnswers
      const backendWrong =
        submitData.wrong ?? submitData.wrong_answers ?? submitData.wrongAnswers
      const backendTotal =
        submitData.total ?? submitData.total_questions ?? submitData.totalQuestions ?? totalQuestions
      const backendPercentage =
        submitData.score ?? submitData.percentage ?? submitData.marks

      const finalCorrect = Number.isFinite(Number(backendCorrect))
        ? Number(backendCorrect)
        : correctCount
      const finalWrong = Number.isFinite(Number(backendWrong))
        ? Number(backendWrong)
        : wrongCount
      const finalTotal = Number.isFinite(Number(backendTotal))
        ? Number(backendTotal)
        : totalQuestions
      const finalPercentage = Number.isFinite(Number(backendPercentage))
        ? Math.round(Number(backendPercentage))
        : fallbackPercentage

      const resultData = {
        score: finalCorrect,
        totalQuestions: finalTotal,
        correctAnswers: finalCorrect,
        wrongAnswers: finalWrong,
        timeTaken,
        percentage: finalPercentage,
        violations: [...audioViolationsRef.current, ...violationsRef.current].map((v) => ({
          type: v.type,
          timestamp: new Date(v.timestamp || Date.now()).toLocaleTimeString(),
          severity: String(v.severity || '').toLowerCase(),
        })),
        proctoringScore: scoreRef.current,
        proctoringDecision: decisionRef.current,
        quizTitle: currentExam.title,
        submittedAt: new Date().toISOString(),
      }

      localStorage.setItem(`exam_result_${examId}`, JSON.stringify(resultData))
      localStorage.removeItem(draftKey)
      cleanup()
      navigate(`/student/exam/${examId}/result`)
    } catch (err) {
      isSubmittingRef.current = false
      setIsSubmitting(false)
      showWarningToast(`Failed to submit exam: ${err.message || 'Please try again.'}`)
    }
  }, [cleanup, draftKey, examId, navigate, showWarningToast])

  // Load exam & restore draft if student refreshed mid-exam
  useEffect(() => {
    let active = true
    localStorage.removeItem(`exam_result_${examId}`)

    const loadExam = async () => {
      try {
        setLoading(true)
        const token = localStorage.getItem('token')
        const response = await fetch(
          `${import.meta.env.VITE_API_URL || 'http://localhost:8000/api'}/quizzes/${examId}/`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
              'Content-Type': 'application/json',
            },
          }
        )
        if (!response.ok) {
          const err = await response.json().catch(() => ({}))
          throw new Error(err.error || 'Failed to fetch exam')
        }
        const data = await response.json()
        if (!data.questions?.length) throw new Error('No questions found in this exam')

        const transformedQuestions = data.questions.map((q, i) => ({
          id: String(q._id || q.id || i),
          text: q.text || q.question || q.prompt || q.title || '',
          correctAnswer: q.correctAnswer,
          options: (q.options || []).map((opt, j) => ({
            id: j,
            text: typeof opt === 'string' ? opt : opt?.text ?? String(opt),
          })),
        }))

        if (!active) return
        const fullSeconds = (Number(data.duration) || 30) * 60
        let restoredRemaining = fullSeconds

        try {
          const rawDraft = localStorage.getItem(draftKeyRef.current)
          if (rawDraft) {
            const parsed = JSON.parse(rawDraft)
            if (parsed.answers && typeof parsed.answers === 'object') setAnswers(parsed.answers)
            if (Array.isArray(parsed.markedForReview)) {
              setMarkedForReview(new Set(parsed.markedForReview))
            }
            if (
              Number.isInteger(parsed.currentQuestion) &&
              parsed.currentQuestion >= 0 &&
              parsed.currentQuestion < transformedQuestions.length
            ) {
              setCurrentQuestion(parsed.currentQuestion)
            }
            if (typeof parsed.timeRemaining === 'number' && parsed.timeRemaining > 0) {
              const elapsedOffline = parsed.updatedAt
                ? Math.max(0, Math.floor((Date.now() - parsed.updatedAt) / 1000))
                : 0
              restoredRemaining = Math.max(30, Math.min(fullSeconds, parsed.timeRemaining - elapsedOffline))
            }
          }
        } catch {
          // ignore malformed draft
        }

        setExam({ ...data, questions: transformedQuestions })
        setTimeRemaining(restoredRemaining)
        setLoading(false)
      } catch (err) {
        if (!active) return
        setError(err.message)
        setLoading(false)
      }
    }

    loadExam()
    return () => {
      active = false
      cleanupRef.current?.()
    }
  }, [examId])

  // Auto-save draft whenever answers, markedForReview, or currentQuestion change
  useEffect(() => {
    if (!exam || !examStarted) return
    try {
      localStorage.setItem(
        draftKey,
        JSON.stringify({
          answers,
          markedForReview: Array.from(markedForReview),
          currentQuestion,
          timeRemaining: timeRemainingRef.current,
          updatedAt: Date.now(),
        })
      )
      setDraftSaved(true)
    } catch {
      // ignore storage quota errors
    }
  }, [answers, currentQuestion, draftKey, exam, examStarted, markedForReview])

  const acquireHardware = useCallback(
    async ({ promptUser = false } = {}) => {
      if (hardwareCheckInFlightRef.current) return false
      if (!navigator.mediaDevices?.getUserMedia) {
        setHardwareError('This browser does not support camera & microphone access. Please use Chrome, Edge, or Firefox.')
        return false
      }

      if (!promptUser && navigator.permissions?.query) {
        try {
          const [camPerm, micPerm] = await Promise.all([
            navigator.permissions.query({ name: 'camera' }),
            navigator.permissions.query({ name: 'microphone' }),
          ])
          if (camPerm.state !== 'granted' || micPerm.state !== 'granted') {
            return false
          }
        } catch {
          // Permissions API unavailable for one or both names; wait for explicit user click
          return false
        }
      } else if (!promptUser) {
        return false
      }

      hardwareCheckInFlightRef.current = true
      setIsCheckingHardware(true)
      setHardwareError('')

      try {
        stopPreCheckAudioMeter()
        if (videoRef.current?.srcObject) {
          videoRef.current.srcObject.getTracks().forEach((t) => t.stop())
        }

        const combined = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
          audio: { echoCancellation: true, noiseSuppression: true },
        })

        const vTracks = combined.getVideoTracks()
        const aTracks = combined.getAudioTracks()
        const hasLiveCam = vTracks.some((t) => t.readyState === 'live')
        const hasLiveMic = aTracks.some((t) => t.readyState === 'live')

        if (!hasLiveCam || !hasLiveMic) {
          combined.getTracks().forEach((t) => t.stop())
          setCameraReady(hasLiveCam)
          setMicReady(hasLiveMic)
          setHardwareError('Both a working camera and microphone are required to take this exam.')
          return false
        }

        const videoOnlyStream = new MediaStream(vTracks)
        vTracks.forEach((track) => {
          track.onended = () => {
            setCameraReady(false)
            setPreviewStream(null)
            showWarningToast('Camera disconnected! Turn your camera back on to continue.')
          }
        })
        if (videoRef.current) videoRef.current.srcObject = videoOnlyStream
        setPreviewStream(videoOnlyStream)
        setCameraReady(true)

        const audioOnlyStream = new MediaStream(aTracks)
        preCheckAudioStreamRef.current = audioOnlyStream
        aTracks.forEach((track) => {
          track.onended = () => {
            setMicReady(false)
            showWarningToast('Microphone disconnected! Turn your microphone back on to continue.')
          }
        })
        setMicReady(true)

        try {
          const AudioCtx = window.AudioContext || window.webkitAudioContext
          if (AudioCtx) {
            const ctx = new AudioCtx()
            preCheckAudioCtxRef.current = ctx
            const source = ctx.createMediaStreamSource(audioOnlyStream)
            const analyser = ctx.createAnalyser()
            analyser.fftSize = 256
            source.connect(analyser)
            const data = new Uint8Array(analyser.frequencyBinCount)

            const sampleLevel = () => {
              if (!preCheckAudioCtxRef.current) return
              analyser.getByteFrequencyData(data)
              let sum = 0
              for (let i = 0; i < data.length; i++) sum += data[i]
              const avg = data.length ? sum / data.length : 0
              setMicLevel(Math.min(100, Math.round((avg / 64) * 100)))
              preCheckRafRef.current = requestAnimationFrame(sampleLevel)
            }
            preCheckRafRef.current = requestAnimationFrame(sampleLevel)
          }
        } catch {
          // Meter visual is optional; live mic track already verified
        }

        return true
      } catch (err) {
        setCameraReady(false)
        setMicReady(false)
        setPreviewStream(null)
        if (err?.name === 'NotAllowedError' || err?.name === 'PermissionDeniedError') {
          setHardwareError(
            'Permission blocked. Click the lock/camera icon in your browser address bar, allow Camera & Microphone, then click Retry.'
          )
        } else if (err?.name === 'NotFoundError' || err?.name === 'DevicesNotFoundError') {
          setHardwareError(
            'No active camera or microphone detected. Connect both devices and click Retry.'
          )
        } else {
          setHardwareError(err?.message || 'Unable to access camera and microphone. Please check device settings.')
        }
        return false
      } finally {
        hardwareCheckInFlightRef.current = false
        setIsCheckingHardware(false)
      }
    },
    [showWarningToast, stopPreCheckAudioMeter]
  )

  // Silent hardware check + authenticated proctor WebSocket setup
  useEffect(() => {
    if (!exam) return
    let mounted = true

    acquireHardware({ promptUser: false })

    try {
      const token = localStorage.getItem('token')
      const wsBase = import.meta.env.VITE_WS_URL || 'ws://localhost:8000/ws'
      const wsUrl = token
        ? `${wsBase}/proctor/${examId}/?token=${encodeURIComponent(token)}`
        : `${wsBase}/proctor/${examId}/`
      const ws = new WebSocket(wsUrl)
      ws.onerror = () => {}
      if (mounted) wsRef.current = ws
      else ws.close()
    } catch {
      // non-blocking
    }

    return () => {
      mounted = false
    }
  }, [acquireHardware, exam, examId])

  // Open pre-exam calibration once exam finishes loading
  useEffect(() => {
    if (exam && !loading && !audioCalibrationDone && !examStarted) {
      setShowCalibrationModal(true)
    }
  }, [audioCalibrationDone, exam, examStarted, loading])

  // Countdown timer starts ONLY after examStarted is true
  useEffect(() => {
    if (!exam || !examStarted) return
    const timer = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 10 && prev > 1) soundManager.playTick()
        if (prev <= 1) {
          handleConfirmSubmit()
          return 0
        }
        return prev - 1
      })
    }, 1000)
    return () => clearInterval(timer)
  }, [exam, examStarted, handleConfirmSubmit])

  // FullscreenGuard lifecycle tied to examStarted
  useEffect(() => {
    if (!exam || !examStarted) return

    const guard = new FullscreenGuard({
      maxStrikes: 3,
      onFullscreenChange: (fs) => setIsFullscreen(fs),
      onStrikeUpdate: (count) => setFullscreenStrikes(count),
      onViolation: async (violation) => {
        soundManager.playViolationAlert()
        const messages = {
          FULLSCREEN_EXIT: `Fullscreen exited! Strike ${violation.strike}/${violation.maxStrikes}`,
          WINDOW_BLUR_OVERLAY: `Window focus lost! Strike ${violation.strike}/${violation.maxStrikes}`,
          WINDOW_RESIZED: `Window resized during exam! Strike ${violation.strike}/${violation.maxStrikes}`,
          DEVTOOLS_ATTEMPT: `DevTools shortcut blocked! Strike ${violation.strike}/${violation.maxStrikes}`,
          SCREENSHOT_ATTEMPT: `Screenshot shortcut blocked! Strike ${violation.strike}/${violation.maxStrikes}`,
        }
        showWarningToast(messages[violation.type] || `Proctoring notice: ${violation.type}`)

        try {
          await flagAPI.create({
            quiz_id: examId,
            type: violation.type,
            severity: violation.severity,
            timestamp: violation.timestamp,
            metadata: violation,
          })
        } catch {
          // non-blocking
        }
        emitRealtimeViolation(violation.type, violation.severity, violation)
      },
      onTerminate: () => {
        showWarningToast('Exam auto-submitted due to repeated fullscreen exits.')
        soundManager.playExamEnd()
        setTimeout(() => handleConfirmSubmit(), 1800)
      },
    })

    fullscreenGuardRef.current = guard
    guard.start({ graceMs: 3000 })

    return () => {
      guard.stop()
    }
  }, [emitRealtimeViolation, exam, examId, examStarted, handleConfirmSubmit, showWarningToast])

  // Tab switch warning
  useEffect(() => {
    if (!examStarted) return
    const handler = () => {
      if (document.hidden) {
        soundManager.playWarning()
        showWarningToast('Tab switch detected — stay on the exam window.')
      }
    }
    document.addEventListener('visibilitychange', handler)
    return () => document.removeEventListener('visibilitychange', handler)
  }, [examStarted, showWarningToast])

  // Copy/paste & context menu protection while exam is active
  useEffect(() => {
    if (!examStarted) return
    const prevent = (e) => e.preventDefault()
    const preventShortcuts = (e) => {
      if (!(e.ctrlKey || e.metaKey)) return
      const key = e.key?.toLowerCase()
      if (['c', 'x', 'v', 'a'].includes(key)) e.preventDefault()
    }
    document.addEventListener('contextmenu', prevent)
    document.addEventListener('copy', prevent)
    document.addEventListener('cut', prevent)
    document.addEventListener('paste', prevent)
    document.addEventListener('dragstart', prevent)
    window.addEventListener('keydown', preventShortcuts)
    return () => {
      document.removeEventListener('contextmenu', prevent)
      document.removeEventListener('copy', prevent)
      document.removeEventListener('cut', prevent)
      document.removeEventListener('paste', prevent)
      document.removeEventListener('dragstart', prevent)
      window.removeEventListener('keydown', preventShortcuts)
    }
  }, [examStarted])

  // Proctoring decision & face alerts
  useEffect(() => {
    if (!examStarted) return
    if (decision === Decision.CHEATING) {
      showWarningToast('High risk activity detected. Please stay focused on your exam.')
    } else if (decision === Decision.SUSPECT) {
      showWarningToast('Suspicious activity detected. Keep your eyes on the screen.')
    }
  }, [decision, examStarted, showWarningToast])

  useEffect(() => {
    if (!examStarted) return
    if (faceCount === 0) {
      soundManager.playWarning()
    } else if (faceCount > 1) {
      setShowMultiFaceWarning(true)
      soundManager.playMultiFaceAlert()
    } else {
      setShowMultiFaceWarning(false)
    }
  }, [examStarted, faceCount])

  useEffect(() => {
    if (examStarted) setShowGazeWarning(isLookingAway)
  }, [examStarted, isLookingAway])

  const beginExamSession = () => {
    if (!cameraReady || !micReady) {
      setShowCalibrationModal(true)
      acquireHardware({ promptUser: true })
      return
    }
    stopPreCheckAudioMeter()
    setAudioCalibrationDone(true)
    setShowCalibrationModal(false)
    setExamStarted(true)
    resetRiskScore()
    startAudioMonitoring?.().catch?.(() => {})
    soundManager.playExamStart()

    if (document.documentElement.requestFullscreen) {
      document.documentElement
        .requestFullscreen()
        .then(() => setIsFullscreen(true))
        .catch(() => setIsFullscreen(Boolean(document.fullscreenElement)))
    } else {
      setIsFullscreen(Boolean(document.fullscreenElement))
    }
  }

  const returnToFullscreen = async () => {
    if (fullscreenGuardRef.current) {
      await fullscreenGuardRef.current.requestFullscreen()
    } else {
      await document.documentElement.requestFullscreen?.().catch(() => {})
    }
    setIsFullscreen(Boolean(document.fullscreenElement))
  }

  const handleAnswerSelect = (questionId, optionId) => {
    soundManager.playClick()
    setAnswers((prev) => ({ ...prev, [questionId]: optionId }))
  }

  const handleClearAnswer = (questionId) => {
    setAnswers((prev) => {
      const next = { ...prev }
      delete next[questionId]
      return next
    })
  }

  const handleMarkForReview = (questionId) => {
    setMarkedForReview((prev) => {
      const next = new Set(prev)
      if (next.has(questionId)) next.delete(questionId)
      else next.add(questionId)
      return next
    })
  }

  const handleNext = useCallback(() => {
    setCurrentQuestion((p) => (exam && p < exam.questions.length - 1 ? p + 1 : p))
  }, [exam])

  const handlePrevious = useCallback(() => {
    setCurrentQuestion((p) => (p > 0 ? p - 1 : p))
  }, [])

  // Keyboard shortcuts disabled while any modal is open
  useEffect(() => {
    if (!examStarted || showExitConfirm || showRules || showCalibrationModal) return
    const handler = (e) => {
      if (e.ctrlKey || e.metaKey) return
      if (e.key === 'ArrowLeft') handlePrevious()
      else if (e.key === 'ArrowRight') handleNext()
      else if (['1', '2', '3', '4'].includes(e.key) && exam?.questions[currentQuestion]) {
        const opt = exam.questions[currentQuestion].options[parseInt(e.key, 10) - 1]
        if (opt) handleAnswerSelect(exam.questions[currentQuestion].id, opt.id)
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [
    currentQuestion,
    exam,
    examStarted,
    handleNext,
    handlePrevious,
    showCalibrationModal,
    showExitConfirm,
    showRules,
  ])

  const shellBg = darkMode ? 'bg-[#050507] text-zinc-100' : 'crystal-ice-canvas text-slate-900'

  if (loading) {
    return (
      <div className={`min-h-screen flex items-center justify-center p-4 ${shellBg}`}>
        <div
          className={`flex items-center gap-3 rounded-full border px-5 py-3 text-sm font-semibold backdrop-blur-2xl ${
            darkMode ? 'border-white/[0.12] bg-white/[0.05]' : 'crystal-card-light'
          }`}
        >
          <Loader2 className="w-5 h-5 animate-spin text-[#0a84ff]" />
          <span>Preparing your secure exam...</span>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className={`min-h-screen flex items-center justify-center p-4 ${shellBg}`}>
        <div
          className={`max-w-md w-full rounded-[26px] border p-7 text-center backdrop-blur-2xl ${
            darkMode ? 'border-white/[0.12] bg-[#121217]' : 'crystal-card-light'
          }`}
        >
          <AlertTriangle className="w-10 h-10 mx-auto mb-3 text-rose-400" />
          <h2 className="text-xl font-bold mb-2">Unable to Start Exam</h2>
          <p className={`text-sm mb-6 ${darkMode ? 'text-zinc-400' : 'text-slate-600'}`}>{error}</p>
          <div className="flex flex-col gap-2.5">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="w-full rounded-full bg-gradient-to-b from-[#0a84ff] to-[#0066cc] py-2.5 text-sm font-semibold text-white"
            >
              Try Again
            </button>
            <button
              type="button"
              onClick={() => navigate('/student')}
              className={`w-full rounded-full border py-2.5 text-sm font-semibold ${
                darkMode
                  ? 'border-white/[0.12] bg-white/[0.06] text-zinc-200'
                  : 'border-slate-200 bg-slate-100 text-slate-700'
              }`}
            >
              Back to Dashboard
            </button>
          </div>
        </div>
      </div>
    )
  }

  if (!exam) return null

  const currentQ = exam.questions[currentQuestion]
  const answeredCount = Object.keys(answers).filter(
    (k) => answers[k] !== undefined && answers[k] !== null
  ).length

  return (
    <div className={`relative min-h-screen flex flex-col select-none transition-colors duration-300 ${shellBg}`}>
      {!darkMode && (
        <div aria-hidden="true" className="crystal-ice-grid pointer-events-none fixed inset-0 z-0 opacity-75" />
      )}

      <div className="relative z-10 flex flex-1 flex-col">
        <ExamTopBar
          examName={exam.title}
          timeRemaining={timeRemaining}
          violationCount={violations.length}
          onSubmit={() => setShowExitConfirm(true)}
          onShowRules={() => setShowRules(true)}
          isFullscreen={isFullscreen}
          examStarted={examStarted}
          onReturnFullscreen={returnToFullscreen}
          draftSaved={draftSaved}
        />

        {/* Compact Mobile/Tablet Proctor Status Strip */}
        <div className="lg:hidden px-4 pt-4">
          <div
            className={`flex flex-wrap items-center justify-between gap-2 rounded-2xl border px-3.5 py-2.5 text-xs font-semibold ${
              darkMode ? 'border-white/[0.12] bg-[#121217]/90' : 'crystal-card-light'
            }`}
          >
            <span className="inline-flex items-center gap-1.5">
              <Eye className={`w-3.5 h-3.5 ${faceCount === 1 ? 'text-emerald-400' : 'text-amber-400'}`} />
              {faceCount === 1 ? 'Face OK' : faceCount > 1 ? `${faceCount} Faces` : 'No Face'}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Mic className={`w-3.5 h-3.5 ${isMonitoring ? 'text-emerald-400' : 'text-zinc-400'}`} />
              {isMonitoring ? 'Mic Active' : 'Mic Standby'}
            </span>
            {!isFullscreen && examStarted && (
              <button
                type="button"
                onClick={returnToFullscreen}
                className="inline-flex items-center gap-1 rounded-full bg-amber-500 px-2.5 py-0.5 text-[11px] font-bold text-slate-950"
              >
                <Maximize2 className="w-3 h-3" />
                Fullscreen
              </button>
            )}
          </div>
        </div>

        {/* Main Workspace */}
        <div className="mx-auto flex w-full max-w-[1440px] flex-1 gap-6">
          <div className="flex-1 min-w-0">
            <QuestionPanel
              question={currentQ}
              questionNumber={currentQuestion + 1}
              totalQuestions={exam.questions.length}
              selectedAnswer={answers[currentQ.id]}
              isMarkedForReview={markedForReview.has(currentQ.id)}
              onAnswerSelect={(optionId) => handleAnswerSelect(currentQ.id, optionId)}
              onClearAnswer={() => handleClearAnswer(currentQ.id)}
              onMarkForReview={() => handleMarkForReview(currentQ.id)}
              onNext={handleNext}
              onPrevious={handlePrevious}
              onSubmitClick={() => setShowExitConfirm(true)}
              canGoNext={currentQuestion < exam.questions.length - 1}
              canGoPrevious={currentQuestion > 0}
              allQuestions={exam.questions}
              answers={answers}
              markedForReview={markedForReview}
              onQuestionSelect={(i) => setCurrentQuestion(i)}
              currentQuestion={currentQuestion}
            />
          </div>

          <aside className="hidden lg:block w-[340px] xl:w-[360px] shrink-0 py-6 pr-6">
            <div className="sticky top-24">
              <ProctorPanel
                videoRef={videoRef}
                faceStatus={faceCount === 0 ? 'none' : faceCount > 1 ? 'multiple' : 'detected'}
                violationCount={violations.length}
                tabSwitchCount={tabSwitchCount}
                faceCount={faceCount}
                fullscreenStrikes={fullscreenStrikes}
                isFullscreen={isFullscreen}
                onRequestFullscreen={returnToFullscreen}
                isAudioMonitoring={isMonitoring}
                audioRiskScore={decayedRiskScore}
                audioRiskLevel={audioRiskLevel}
              />
            </div>
          </aside>
        </div>
      </div>

      <AnimatePresence>
        {showWarning && <WarningModal message={warningMessage} onClose={() => setShowWarning(false)} />}
      </AnimatePresence>

      <MultiFaceWarning faceCount={faceCount} isVisible={examStarted && showMultiFaceWarning} />
      <GazeWarning
        isVisible={examStarted && showGazeWarning}
        direction={gazeDirection}
        duration={0}
        gazePattern={gazePattern}
      />
      <AudioWarning
        isVisible={examStarted && showAudioWarning}
        severity={audioWarningSeverity}
        message={audioWarningMessage}
      />

      {showExitConfirm && (
        <ExitConfirmModal
          onConfirm={handleConfirmSubmit}
          onCancel={() => setShowExitConfirm(false)}
          answeredCount={answeredCount}
          markedCount={markedForReview.size}
          totalQuestions={exam.questions.length}
          isSubmitting={isSubmitting}
        />
      )}

      {showRules && <RulesModal rules={exam.rules || []} onClose={() => setShowRules(false)} />}

      <AudioCalibrationModal
        isOpen={showCalibrationModal}
        isCalibrating={isCalibrating}
        calibrationProgress={calibrationProgress}
        isCalibrated={isCalibrated}
        examTitle={exam.title}
        durationMinutes={exam.duration}
        questionCount={exam.questions.length}
        cameraReady={cameraReady}
        micReady={micReady}
        isCheckingHardware={isCheckingHardware}
        hardwareError={hardwareError}
        micLevel={micLevel}
        previewStream={previewStream}
        onEnableHardware={() => acquireHardware({ promptUser: true })}
        onStartCalibration={async () => {
          stopPreCheckAudioMeter()
          const [audioOk] = await Promise.all([startCalibration(), calibrateGaze(3000)])
          if (audioOk) {
            setMicReady(true)
          }
        }}
        onStartExam={beginExamSession}
      />

      {examStarted && !cameraReady && (
        <div className="fixed inset-0 z-[105] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div
            className={`max-w-md w-full rounded-[26px] border p-6 text-center backdrop-blur-2xl ${
              darkMode
                ? 'border-rose-400/35 bg-[#141016] text-white shadow-2xl'
                : 'border-rose-200 bg-white text-slate-900 shadow-2xl'
            }`}
          >
            <Camera className="w-10 h-10 mx-auto mb-3 text-rose-500" />
            <h3 className="text-lg font-bold mb-1.5">Camera Disconnected</h3>
            <p className={`text-xs mb-5 leading-relaxed ${darkMode ? 'text-zinc-300' : 'text-slate-600'}`}>
              Your camera feed stopped during the exam. Re-enable your camera to continue your attempt.
            </p>
            <button
              type="button"
              disabled={isCheckingHardware}
              onClick={() => acquireHardware({ promptUser: true })}
              className="w-full rounded-full bg-gradient-to-b from-[#0a84ff] to-[#0066cc] py-2.5 text-sm font-semibold text-white hover:brightness-110 disabled:opacity-60"
            >
              {isCheckingHardware ? 'Reconnecting...' : 'Reconnect Camera & Continue'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
