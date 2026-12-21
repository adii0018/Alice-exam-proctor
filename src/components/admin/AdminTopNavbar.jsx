import { useState, useEffect, useRef, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Moon,
  Sun,
  Search,
  ChevronRight,
  LayoutDashboard,
  Users,
  FileText,
  BookOpen,
  User,
  X,
  Activity,
} from 'lucide-react'
import { useTheme } from '../../contexts/ThemeContext'
import { useNavigate } from 'react-router-dom'

const QUICK_ROUTES = [
  { icon: LayoutDashboard, label: 'Dashboard Overview', hint: 'Overview', path: '/admin' },
  { icon: Users, label: 'Manage Real Users', hint: 'Users', path: '/admin/users' },
  { icon: FileText, label: 'Exams by Teacher', hint: 'Exams', path: '/admin/exams' },
  { icon: BookOpen, label: 'Blog Management', hint: 'Blogs', path: '/admin/blogs' },
  { icon: User, label: 'Admin Profile & Avatar', hint: 'Profile', path: '/admin/profile' },
]

const AdminTopNavbar = ({ title = 'Dashboard', sidebarCollapsed }) => {
  const { darkMode, toggleDarkMode } = useTheme()
  const [showSpotlight, setShowSpotlight] = useState(false)
  const [query, setQuery] = useState('')
  const navigate = useNavigate()
  const searchInputRef = useRef(null)

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setShowSpotlight((prev) => !prev)
      } else if (e.key === 'Escape') {
        setShowSpotlight(false)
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

  const filteredRoutes = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return QUICK_ROUTES
    return QUICK_ROUTES.filter(
      (r) => r.label.toLowerCase().includes(q) || r.hint.toLowerCase().includes(q)
    )
  }, [query])

  return (
    <>
      <nav
        className={`fixed top-3 right-4 z-30 h-14 rounded-[20px] border backdrop-blur-2xl transition-all duration-300 ${
          sidebarCollapsed ? 'left-[106px]' : 'left-[280px]'
        } ${
          darkMode
            ? 'border-white/[0.12] bg-gradient-to-b from-[#17171b]/90 to-[#0b0b0e]/92 shadow-[0_14px_40px_rgba(0,0,0,0.7),inset_0_1px_0_0_rgba(255,255,255,0.13)]'
            : 'border-slate-200/90 bg-white/92 shadow-[0_12px_32px_-8px_rgba(15,23,42,0.10),inset_0_1px_0_0_rgba(255,255,255,1)]'
        }`}
      >
        <div className="flex h-full items-center justify-between gap-4 px-4">
          {/* Breadcrumb + Date Chip */}
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex items-center gap-1.5 text-sm">
              <span className={`hidden sm:inline font-medium ${darkMode ? 'text-zinc-500' : 'text-slate-400'}`}>
                Admin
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

          {/* Center: Spotlight Command Bar */}
          <button
            type="button"
            onClick={() => setShowSpotlight(true)}
            aria-label="Search admin sections"
            className={`group flex h-9 w-full max-w-[300px] items-center justify-between gap-3 rounded-full border px-3.5 text-xs transition-all cursor-pointer ${
              darkMode
                ? 'border-white/[0.09] bg-white/[0.04] text-zinc-400 hover:border-white/[0.18] hover:bg-white/[0.07] hover:text-zinc-200'
                : 'border-slate-200/90 bg-slate-100/80 text-slate-600 hover:border-blue-300 hover:bg-white hover:text-slate-900'
            }`}
          >
            <span className="flex items-center gap-2 truncate">
              <Search className="h-3.5 w-3.5 shrink-0 opacity-75" />
              <span className="truncate">Quick jump to users, exams, alerts...</span>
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

          {/* Right Utility Capsule */}
          <div
            className={`flex items-center gap-1.5 rounded-full border p-1 ${
              darkMode
                ? 'border-white/[0.09] bg-white/[0.04]'
                : 'border-black/[0.06] bg-black/[0.03]'
            }`}
          >
            <span
              className={`hidden sm:inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                darkMode ? 'text-[#30d158]' : 'text-emerald-700'
              }`}
            >
              <Activity className="h-3 w-3" />
              <span>Live DB</span>
            </span>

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

      {/* Spotlight Modal */}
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
                    if (e.key === 'Enter' && filteredRoutes[0]) {
                      setShowSpotlight(false)
                      navigate(filteredRoutes[0].path)
                    }
                  }}
                  placeholder="Jump to Users, Exams, Violations, Blogs..."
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

              <div className="max-h-80 overflow-y-auto p-2 space-y-1">
                <p className={`px-2.5 pb-1 text-[10px] font-bold uppercase tracking-wider ${darkMode ? 'text-zinc-500' : 'text-slate-400'}`}>
                  Admin Sections
                </p>
                {filteredRoutes.map(({ icon: Icon, label, hint, path }) => (
                  <button
                    key={path}
                    type="button"
                    onClick={() => {
                      setShowSpotlight(false)
                      navigate(path)
                    }}
                    className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-xs transition-colors cursor-pointer ${
                      darkMode ? 'hover:bg-white/[0.07]' : 'hover:bg-black/[0.04]'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 font-medium">
                      <Icon className={`h-4 w-4 ${darkMode ? 'text-zinc-400' : 'text-slate-500'}`} />
                      <span>{label}</span>
                    </span>
                    <span className={`text-[11px] ${darkMode ? 'text-zinc-500' : 'text-slate-400'}`}>
                      {hint}
                    </span>
                  </button>
                ))}
                {filteredRoutes.length === 0 && (
                  <p className={`py-6 text-center text-xs ${darkMode ? 'text-zinc-500' : 'text-slate-400'}`}>
                    No matching sections
                  </p>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

export default AdminTopNavbar
