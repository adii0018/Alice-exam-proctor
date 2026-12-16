import { useState, useEffect, useRef, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Bell,
  Moon,
  Sun,
  Search,
  ChevronRight,
  CheckCircle2,
  KeyRound,
  LayoutDashboard,
  FileText,
  Settings,
  User,
  ShieldCheck,
  ArrowRight,
  X,
} from 'lucide-react'
import { useTheme } from '../../contexts/ThemeContext'
import { useStudentData } from '../../contexts/StudentDataContext'
import { useNavigate } from 'react-router-dom'
import { quizAPI } from '../../utils/api'
import toast from 'react-hot-toast'

const QUICK_ROUTES = [
  { icon: LayoutDashboard, label: 'Dashboard Overview', hint: 'Home', path: '/student' },
  { icon: FileText, label: 'My Exams & Results', hint: 'Exams', path: '/student/exams' },
  { icon: KeyRound, label: 'Join Exam with Code', hint: 'Join', path: '/student/join' },
  { icon: ShieldCheck, label: 'Run Camera & Mic Check', hint: 'Settings', path: '/student/settings#system-check' },
  { icon: User, label: 'Student Profile & Avatar', hint: 'Profile', path: '/student/profile' },
  { icon: Settings, label: 'Preferences & Audio', hint: 'Settings', path: '/student/settings' },
]

const DashboardNavbar = ({ title = 'Dashboard', sidebarCollapsed }) => {
  const { darkMode, toggleDarkMode } = useTheme()
  const { dashboard } = useStudentData()
  const [showNotifications, setShowNotifications] = useState(false)
  const [showSpotlight, setShowSpotlight] = useState(false)
  const [query, setQuery] = useState('')
  const [joiningCode, setJoiningCode] = useState(false)

  const navigate = useNavigate()
  const notificationRef = useRef(null)
  const searchInputRef = useRef(null)

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (notificationRef.current && !notificationRef.current.contains(event.target)) {
        setShowNotifications(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  // Keyboard shortcut: Ctrl+K / Cmd+K opens Spotlight, Esc closes it
  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setShowSpotlight((prev) => !prev)
      } else if (e.key === 'Escape') {
        setShowSpotlight(false)
        setShowNotifications(false)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  useEffect(() => {
    if (showSpotlight) {
      setTimeout(() => searchInputRef.current?.focus(), 40)
    } else {
      setQuery('')
    }
  }, [showSpotlight])

  const notifications = useMemo(
    () =>
      (dashboard?.available_exams || []).slice(0, 4).map((ex) => ({
        id: `exam-${ex.quiz_id || ex.id}`,
        title: ex.quiz_title || 'Available Exam',
        message: `Ready to join${ex.quiz_duration ? ` • ${ex.quiz_duration} min` : ''}`,
        action: () => {
          setShowNotifications(false)
          navigate(`/student/exam/${ex.quiz_id || ex.id}`)
        },
      })),
    [dashboard?.available_exams, navigate]
  )

  const trimmedQuery = query.trim()
  const looksLikeCode = /^[A-Za-z0-9]{6}$/.test(trimmedQuery)

  const matchingExams = useMemo(() => {
    if (!trimmedQuery) return (dashboard?.available_exams || []).slice(0, 2)
    const q = trimmedQuery.toLowerCase()
    const available = (dashboard?.available_exams || [])
      .filter((ex) => (ex.quiz_title || '').toLowerCase().includes(q))
      .map((ex) => ({
        id: `avail-${ex.quiz_id || ex.id}`,
        title: ex.quiz_title || 'Upcoming Exam',
        meta: `${ex.quiz_duration || 30} min • Upcoming`,
        path: `/student/exam/${ex.quiz_id || ex.id}`,
      }))
    const attempted = (dashboard?.attempted_exams || [])
      .filter((ex) => (ex.quiz_title || '').toLowerCase().includes(q))
      .map((ex) => ({
        id: `done-${ex.quiz_id || ex.id}`,
        title: ex.quiz_title || 'Completed Exam',
        meta: typeof ex.score_percentage === 'number' ? `Score ${ex.score_percentage.toFixed(0)}%` : 'Result',
        path: `/student/exam/${ex.quiz_id || ex.id}/result`,
      }))
    return [...available, ...attempted].slice(0, 4)
  }, [dashboard, trimmedQuery])

  const filteredRoutes = useMemo(() => {
    if (!trimmedQuery) return QUICK_ROUTES
    const q = trimmedQuery.toLowerCase()
    return QUICK_ROUTES.filter(
      (r) => r.label.toLowerCase().includes(q) || r.hint.toLowerCase().includes(q)
    )
  }, [trimmedQuery])

  const handleLaunchExamCode = async (codeText) => {
    const clean = codeText.trim().toUpperCase()
    if (!clean || joiningCode) return
    setJoiningCode(true)
    try {
      const response = await quizAPI.getByCode(clean)
      if (!response.data?.id) throw new Error('Invalid quiz')
      toast.success('Quiz found! Launching exam...', { id: 'nav-code-toast' })
      setShowSpotlight(false)
      navigate(`/student/exam/${response.data.id}`)
    } catch (err) {
      toast.error(err.response?.data?.error || 'Exam code not found', { id: 'nav-code-toast' })
    } finally {
      setJoiningCode(false)
    }
  }

  return (
    <>
      <nav
        className={`fixed top-3 right-4 z-30 h-14 rounded-[20px] border backdrop-blur-2xl transition-all duration-300 ${
          sidebarCollapsed ? 'left-[106px]' : 'left-[280px]'
        } ${
          darkMode
            ? 'border-white/[0.12] bg-gradient-to-b from-[#17171b]/90 to-[#0b0b0e]/92 shadow-[0_14px_40px_rgba(0,0,0,0.7),inset_0_1px_0_0_rgba(255,255,255,0.13)]'
            : 'border-black/[0.06] bg-white/80 shadow-[0_10px_30px_rgba(15,23,42,0.06),inset_0_1px_0_0_rgba(255,255,255,0.9)]'
        }`}
      >
        <div className="flex h-full items-center justify-between gap-4 px-4">
          {/* Left: Minimal Breadcrumb + Date Chip */}
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex items-center gap-1.5 text-sm">
              <span className={`hidden sm:inline font-medium ${darkMode ? 'text-zinc-500' : 'text-slate-400'}`}>
                Student
              </span>
              <ChevronRight className={`hidden sm:inline h-3.5 w-3.5 ${darkMode ? 'text-zinc-600' : 'text-slate-400'}`} />
              <h2 className={`truncate font-bold tracking-tight ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                {title}
              </h2>
            </div>

            <span
              className={`hidden xl:inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                darkMode
                  ? 'border-white/[0.08] bg-white/[0.04] text-zinc-400'
                  : 'border-black/[0.06] bg-black/[0.03] text-slate-500'
              }`}
            >
              {new Date().toLocaleDateString('en-US', {
                weekday: 'short',
                month: 'short',
                day: 'numeric',
              })}
            </span>
          </div>

          {/* Center: macOS Spotlight Quick Search / Exam Code Bar */}
          <button
            type="button"
            onClick={() => setShowSpotlight(true)}
            aria-label="Search exams or enter exam code"
            className={`group flex h-9 w-full max-w-[300px] items-center justify-between gap-3 rounded-full border px-3.5 text-xs transition-all cursor-pointer ${
              darkMode
                ? 'border-white/[0.09] bg-white/[0.04] text-zinc-400 hover:border-white/[0.18] hover:bg-white/[0.07] hover:text-zinc-200'
                : 'border-black/[0.07] bg-black/[0.03] text-slate-500 hover:border-black/[0.14] hover:bg-black/[0.05] hover:text-slate-800'
            }`}
          >
            <span className="flex items-center gap-2 truncate">
              <Search className="h-3.5 w-3.5 shrink-0 opacity-75" />
              <span className="truncate">Search exams or enter code...</span>
            </span>
            <kbd
              className={`hidden lg:inline-flex items-center rounded-md border px-1.5 py-0.5 text-[10px] font-semibold leading-none ${
                darkMode
                  ? 'border-white/[0.12] bg-white/[0.05] text-zinc-400'
                  : 'border-black/[0.08] bg-white text-slate-500'
              }`}
            >
              Ctrl K
            </kbd>
          </button>

          {/* Right: Clean Compact Utility Capsule (Notifications + Theme Toggle) */}
          <div
            className={`flex items-center gap-1.5 rounded-full border p-1 ${
              darkMode
                ? 'border-white/[0.09] bg-white/[0.04]'
                : 'border-black/[0.06] bg-black/[0.03]'
            }`}
          >
            {/* Notifications */}
            <div className="relative" ref={notificationRef}>
              <button
                type="button"
                onClick={() => setShowNotifications(!showNotifications)}
                aria-label="Notifications"
                className={`relative flex h-8 w-8 items-center justify-center rounded-full transition-all active:scale-90 cursor-pointer ${
                  darkMode
                    ? 'text-zinc-300 hover:bg-white/[0.1] hover:text-white'
                    : 'text-slate-600 hover:bg-white hover:text-slate-900 hover:shadow-sm'
                }`}
              >
                <Bell className="h-4 w-4" />
                {notifications.length > 0 && (
                  <span className="absolute top-1.5 right-1.5 h-1.5 w-1.5 rounded-full bg-[#0a84ff]" />
                )}
              </button>

              <AnimatePresence>
                {showNotifications && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8, scale: 0.96 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 28 }}
                    className={`absolute right-0 mt-3 w-80 overflow-hidden rounded-[22px] border p-1.5 shadow-2xl backdrop-blur-2xl ${
                      darkMode
                        ? 'border-white/[0.14] bg-[#131317]/95 text-zinc-100 shadow-[0_20px_50px_rgba(0,0,0,0.75),inset_0_1px_0_0_rgba(255,255,255,0.12)]'
                        : 'border-black/[0.08] bg-white/95 text-slate-900'
                    }`}
                  >
                    <div className={`px-3 py-2.5 border-b ${darkMode ? 'border-white/[0.07]' : 'border-black/[0.06]'}`}>
                      <h3 className="text-xs font-bold uppercase tracking-wider opacity-70">Notifications</h3>
                    </div>
                    {notifications.length === 0 ? (
                      <div className="flex flex-col items-center justify-center px-4 py-6 text-center">
                        <CheckCircle2 className="mb-1.5 h-5 w-5 text-[#30d158]" />
                        <p className="text-xs font-semibold">You&apos;re all caught up</p>
                        <p className={`mt-0.5 text-[11px] ${darkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
                          No upcoming exams pending right now.
                        </p>
                      </div>
                    ) : (
                      <div className="mt-1 space-y-1">
                        {notifications.map((notif) => (
                          <button
                            key={notif.id}
                            type="button"
                            onClick={notif.action}
                            className={`flex w-full items-start gap-3 rounded-2xl px-3 py-2.5 text-left transition-colors cursor-pointer ${
                              darkMode ? 'hover:bg-white/[0.06]' : 'hover:bg-black/[0.04]'
                            }`}
                          >
                            <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#0a84ff]" />
                            <div className="min-w-0">
                              <p className="truncate text-xs font-semibold">{notif.title}</p>
                              <p className={`mt-0.5 truncate text-[11px] ${darkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
                                {notif.message}
                              </p>
                            </div>
                          </button>
                        ))}
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Theme Toggle */}
            <button
              type="button"
              onClick={(e) => toggleDarkMode(e)}
              aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              className={`relative flex h-8 w-8 items-center justify-center overflow-hidden rounded-full transition-all active:scale-90 cursor-pointer ${
                darkMode
                  ? 'text-amber-300 hover:bg-white/[0.1] hover:text-amber-200'
                  : 'text-slate-700 hover:bg-white hover:text-slate-900 hover:shadow-sm'
              }`}
            >
              <motion.span
                key={darkMode ? 'sun' : 'moon'}
                initial={{ rotate: -70, scale: 0.75 }}
                animate={{ rotate: 0, scale: 1 }}
                transition={{ type: 'spring', stiffness: 360, damping: 20 }}
                className="flex items-center justify-center"
              >
                {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </motion.span>
            </button>
          </div>
        </div>
      </nav>

      {/* Spotlight Command Modal (Search Exams / Enter 6-char Code / Quick Jump) */}
      <AnimatePresence>
        {showSpotlight && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 px-4 pt-20 backdrop-blur-sm"
            onClick={() => setShowSpotlight(false)}
          >
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.97 }}
              transition={{ type: 'spring', stiffness: 420, damping: 30 }}
              onClick={(e) => e.stopPropagation()}
              className={`w-full max-w-lg overflow-hidden rounded-[24px] border shadow-2xl backdrop-blur-2xl ${
                darkMode
                  ? 'border-white/[0.14] bg-[#131317]/95 text-zinc-100 shadow-[0_28px_70px_rgba(0,0,0,0.85),inset_0_1px_0_0_rgba(255,255,255,0.12)]'
                  : 'border-black/[0.08] bg-white/95 text-slate-900 shadow-2xl'
              }`}
            >
              {/* Search Input Header */}
              <div
                className={`flex items-center gap-3 border-b px-4 py-3.5 ${
                  darkMode ? 'border-white/[0.08]' : 'border-black/[0.06]'
                }`}
              >
                <Search className={`h-4 w-4 shrink-0 ${darkMode ? 'text-zinc-400' : 'text-slate-400'}`} />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && looksLikeCode) {
                      e.preventDefault()
                      handleLaunchExamCode(trimmedQuery)
                    }
                  }}
                  placeholder="Type a 6-character exam code or search pages..."
                  className={`w-full bg-transparent text-sm outline-none ${
                    darkMode ? 'text-white placeholder:text-zinc-500' : 'text-slate-900 placeholder:text-slate-400'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowSpotlight(false)}
                  aria-label="Close search"
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full cursor-pointer ${
                    darkMode ? 'bg-white/[0.06] text-zinc-400 hover:text-white' : 'bg-black/[0.05] text-slate-500'
                  }`}
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>

              {/* Command Results */}
              <div className="max-h-80 overflow-y-auto p-2 space-y-3">
                {looksLikeCode && (
                  <button
                    type="button"
                    disabled={joiningCode}
                    onClick={() => handleLaunchExamCode(trimmedQuery)}
                    className="flex w-full items-center justify-between rounded-2xl bg-gradient-to-r from-[#0a84ff] to-[#0066cc] px-3.5 py-2.5 text-left text-xs font-semibold text-white shadow-md cursor-pointer"
                  >
                    <span className="flex items-center gap-2.5">
                      <KeyRound className="h-4 w-4" />
                      <span>
                        {joiningCode ? 'Checking code...' : `Join Exam with code "${trimmedQuery.toUpperCase()}"`}
                      </span>
                    </span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                )}

                {matchingExams.length > 0 && (
                  <div>
                    <p className={`px-2.5 pb-1 text-[10px] font-bold uppercase tracking-wider ${darkMode ? 'text-zinc-500' : 'text-slate-400'}`}>
                      Exams
                    </p>
                    <div className="space-y-0.5">
                      {matchingExams.map((ex) => (
                        <button
                          key={ex.id}
                          type="button"
                          onClick={() => {
                            setShowSpotlight(false)
                            navigate(ex.path)
                          }}
                          className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs transition-colors cursor-pointer ${
                            darkMode ? 'hover:bg-white/[0.07]' : 'hover:bg-black/[0.04]'
                          }`}
                        >
                          <span className="font-medium truncate">{ex.title}</span>
                          <span className={`shrink-0 text-[11px] ${darkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
                            {ex.meta}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {filteredRoutes.length > 0 && (
                  <div>
                    <p className={`px-2.5 pb-1 text-[10px] font-bold uppercase tracking-wider ${darkMode ? 'text-zinc-500' : 'text-slate-400'}`}>
                      Quick Actions
                    </p>
                    <div className="space-y-0.5">
                      {filteredRoutes.map(({ icon: Icon, label, hint, path }) => (
                        <button
                          key={path}
                          type="button"
                          onClick={() => {
                            setShowSpotlight(false)
                            navigate(path)
                          }}
                          className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs transition-colors cursor-pointer ${
                            darkMode ? 'hover:bg-white/[0.07]' : 'hover:bg-black/[0.04]'
                          }`}
                        >
                          <span className="flex items-center gap-2.5 font-medium">
                            <Icon className={`h-3.5 w-3.5 ${darkMode ? 'text-zinc-400' : 'text-slate-500'}`} />
                            <span>{label}</span>
                          </span>
                          <span className={`text-[11px] ${darkMode ? 'text-zinc-500' : 'text-slate-400'}`}>
                            {hint}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

export default DashboardNavbar
