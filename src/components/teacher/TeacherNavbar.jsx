import { useEffect, useMemo, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Award,
  Bell,
  ChevronRight,
  CornerDownLeft,
  FilePlus2,
  FileText,
  LayoutDashboard,
  Moon,
  Search,
  ShieldAlert,
  Sun,
  User,
  X,
} from 'lucide-react'
import { useTheme } from '../../contexts/ThemeContext'

const PAGE_TITLES = {
  '/teacher': 'Dashboard',
  '/teacher/exams': 'Exams',
  '/teacher/results': 'Results',
  '/teacher/violations': 'Violations',
  '/teacher/profile': 'Profile',
}

const QUICK_ROUTES = [
  { label: 'Teacher Overview', hint: 'Stats, active exams & alerts', path: '/teacher', icon: LayoutDashboard },
  { label: 'Manage Exams', hint: 'Create, toggle or edit quizzes', path: '/teacher/exams', icon: FileText },
  { label: 'Create New Exam', hint: 'Open exam builder immediately', path: '/teacher/exams?create=1', icon: FilePlus2 },
  { label: 'Student Results', hint: 'Exam cards & student scores', path: '/teacher/results', icon: Award },
  { label: 'Violation Alerts', hint: 'Review AI integrity flags', path: '/teacher/violations', icon: ShieldAlert },
  { label: 'Teacher Profile', hint: 'Avatar & personal details', path: '/teacher/profile', icon: User },
]

export default function TeacherNavbar({ sidebarCollapsed, unreadAlerts = 0 }) {
  const { darkMode, toggleDarkMode } = useTheme()
  const location = useLocation()
  const navigate = useNavigate()
  const [spotlightOpen, setSpotlightOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)
  const inputRef = useRef(null)

  const pageTitle = PAGE_TITLES[location.pathname] || 'Dashboard'

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return QUICK_ROUTES
    return QUICK_ROUTES.filter(
      (item) => item.label.toLowerCase().includes(q) || item.hint.toLowerCase().includes(q)
    )
  }, [query])

  useEffect(() => {
    setActiveIndex(0)
  }, [query, spotlightOpen])

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setSpotlightOpen((prev) => !prev)
      } else if (e.key === 'Escape') {
        setSpotlightOpen(false)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  useEffect(() => {
    if (spotlightOpen) {
      setTimeout(() => inputRef.current?.focus(), 40)
    } else {
      setQuery('')
    }
  }, [spotlightOpen])

  const openPath = (path) => {
    setSpotlightOpen(false)
    navigate(path)
  }

  const handleSearchKeyDown = (e) => {
    if (!filteredItems.length) return
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActiveIndex((prev) => (prev + 1) % filteredItems.length)
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActiveIndex((prev) => (prev - 1 + filteredItems.length) % filteredItems.length)
    } else if (e.key === 'Enter') {
      e.preventDefault()
      const selected = filteredItems[activeIndex] || filteredItems[0]
      if (selected) openPath(selected.path)
    }
  }

  return (
    <>
      <header
        className={`fixed top-3 right-4 z-30 hidden md:flex items-center justify-between h-16 px-5 rounded-[20px] border transition-all duration-300 ${
          sidebarCollapsed ? 'left-[98px]' : 'left-[272px]'
        } ${
          darkMode
            ? 'border-white/[0.11] bg-[#0e0e11]/82 backdrop-blur-2xl shadow-[0_14px_38px_rgba(0,0,0,0.55),inset_0_1px_0_0_rgba(255,255,255,0.12)]'
            : 'border-slate-200/90 bg-white/92 backdrop-blur-2xl shadow-[0_12px_32px_-8px_rgba(15,23,42,0.10),inset_0_1px_0_0_rgba(255,255,255,1)]'
        }`}
      >
        <div className="flex items-center gap-2 text-sm">
          <span className={darkMode ? 'text-zinc-500 font-medium' : 'text-slate-400 font-medium'}>
            Teacher OS
          </span>
          <ChevronRight className={`w-3.5 h-3.5 ${darkMode ? 'text-zinc-600' : 'text-slate-400'}`} />
          <span className={`font-semibold tracking-tight ${darkMode ? 'text-white' : 'text-slate-900'}`}>
            {pageTitle}
          </span>
        </div>

        <button
          type="button"
          onClick={() => setSpotlightOpen(true)}
          className={`flex items-center justify-between w-72 lg:w-80 h-9 px-3.5 rounded-full border text-[13px] transition-all ${
            darkMode
              ? 'border-white/[0.1] bg-white/[0.05] text-zinc-400 hover:bg-white/[0.09] hover:text-zinc-200'
              : 'border-slate-200/90 bg-slate-100/80 text-slate-600 hover:border-blue-300 hover:bg-white hover:text-slate-900'
          }`}
        >
          <span className="flex items-center gap-2">
            <Search className="w-3.5 h-3.5" />
            <span>Jump to exams, results, alerts...</span>
          </span>
          <kbd
            className={`px-1.5 py-0.5 text-[10px] font-semibold rounded-md border ${
              darkMode
                ? 'border-white/15 bg-black/40 text-zinc-400'
                : 'border-black/10 bg-white text-slate-500'
            }`}
          >
            Ctrl K
          </kbd>
        </button>

        <div
          className={`flex items-center gap-1 p-1 rounded-full border ${
            darkMode ? 'border-white/[0.1] bg-white/[0.04]' : 'border-black/[0.07] bg-slate-100/80'
          }`}
        >
          <button
            type="button"
            onClick={() => navigate('/teacher/violations')}
            title="Violation Alerts"
            className={`relative flex h-8 w-8 items-center justify-center rounded-full transition-colors ${
              darkMode ? 'text-zinc-300 hover:bg-white/[0.1]' : 'text-slate-600 hover:bg-white'
            }`}
          >
            <Bell className="w-4 h-4" />
            {unreadAlerts > 0 && (
              <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-[#0e0e11]" />
            )}
          </button>

          <button
            type="button"
            onClick={toggleDarkMode}
            title={darkMode ? 'Switch to Light mode' : 'Switch to Dark mode'}
            className={`flex h-8 w-8 items-center justify-center rounded-full transition-colors ${
              darkMode ? 'text-zinc-300 hover:bg-white/[0.1]' : 'text-slate-600 hover:bg-white'
            }`}
          >
            {darkMode ? <Sun className="w-4 h-4 text-amber-300" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </header>

      <AnimatePresence>
        {spotlightOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={() => setSpotlightOpen(false)}
            className="fixed inset-0 z-50 flex items-start justify-center pt-24 px-4 bg-black/60 backdrop-blur-md"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: -8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: -8 }}
              transition={{ duration: 0.18 }}
              onClick={(e) => e.stopPropagation()}
              className={`w-full max-w-lg overflow-hidden rounded-[24px] border ${
                darkMode
                  ? 'border-white/[0.14] bg-[#141418]/95 text-white shadow-[0_28px_70px_rgba(0,0,0,0.8)]'
                  : 'border-black/[0.08] bg-white/95 text-slate-900 shadow-[0_24px_60px_rgba(15,23,42,0.18)]'
              }`}
            >
              <div
                className={`flex items-center gap-3 px-4 py-3.5 border-b ${
                  darkMode ? 'border-white/[0.08]' : 'border-black/[0.06]'
                }`}
              >
                <Search className={`w-4 h-4 shrink-0 ${darkMode ? 'text-zinc-400' : 'text-slate-400'}`} />
                <input
                  ref={inputRef}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={handleSearchKeyDown}
                  placeholder="Search Teacher OS routes or quick actions..."
                  className="flex-1 bg-transparent text-sm outline-none placeholder:text-zinc-500"
                />
                <button
                  type="button"
                  onClick={() => setSpotlightOpen(false)}
                  className={`p-1 rounded-lg ${
                    darkMode ? 'text-zinc-400 hover:bg-white/[0.08]' : 'text-slate-400 hover:bg-slate-100'
                  }`}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="max-h-80 overflow-y-auto p-2 space-y-1">
                {filteredItems.length === 0 ? (
                  <p className="py-8 text-center text-sm text-zinc-500">No matching commands found.</p>
                ) : (
                  filteredItems.map((item, idx) => {
                    const Icon = item.icon
                    const active = idx === activeIndex
                    return (
                      <button
                        key={item.path}
                        type="button"
                        onClick={() => openPath(item.path)}
                        onMouseEnter={() => setActiveIndex(idx)}
                        className={`flex w-full items-center justify-between gap-3 rounded-2xl px-3.5 py-2.5 text-left transition-colors ${
                          active
                            ? darkMode
                              ? 'bg-white/[0.1] text-white'
                              : 'bg-slate-100 text-slate-900'
                            : darkMode
                            ? 'text-zinc-300'
                            : 'text-slate-700'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span
                            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
                              darkMode ? 'bg-white/[0.06] text-emerald-300' : 'bg-slate-200/70 text-emerald-600'
                            }`}
                          >
                            <Icon className="w-4 h-4" />
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium">{item.label}</p>
                            <p className={`truncate text-xs ${darkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
                              {item.hint}
                            </p>
                          </div>
                        </div>
                        {active && <CornerDownLeft className="w-3.5 h-3.5 shrink-0 text-zinc-400" />}
                      </button>
                    )
                  })
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
