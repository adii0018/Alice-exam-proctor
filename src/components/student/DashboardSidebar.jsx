import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LayoutDashboard,
  FileText,
  LogIn,
  Settings,
  ChevronLeft,
  ChevronRight,
  LogOut,
} from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useTheme } from '../../contexts/ThemeContext'
import { useAuth } from '../../contexts/AuthContext'
import UserAvatar from '../common/UserAvatar'
import ConfirmModal from '../admin/ConfirmModal'

export const StudentBrandLogo = ({ size = 34, dark }) => (
  <div
    style={{ width: size, height: size }}
    className={`flex shrink-0 items-center justify-center rounded-[11px] border ${
      dark
        ? 'border-white/[0.14] bg-gradient-to-b from-[#202026] to-[#0c0c0f] shadow-[0_6px_16px_rgba(0,0,0,0.55),inset_0_1px_0_0_rgba(255,255,255,0.16)]'
        : 'border-black/[0.08] bg-white shadow-[0_4px_12px_rgba(15,23,42,0.08)]'
    }`}
  >
    <svg width={Math.round(size * 0.6)} height={Math.round(size * 0.6)} viewBox="0 0 100 100" fill="none" aria-hidden="true">
      <path d="M50 14 C50 14 81 30 81 58 C81 74 67 86 50 86 C50 86 50 52 50 14 Z" fill={dark ? '#f4f4f5' : '#18181b'} />
      <path d="M50 14 C50 14 19 30 19 58 C19 74 33 86 50 86 C50 86 50 52 50 14 Z" fill={dark ? '#34d399' : '#10b981'} />
    </svg>
  </div>
)

const PREFETCH_MAP = {
  '/student': () => import('../../views/StudentDashboard'),
  '/student/exams': () => import('../../views/student/MyExams'),
  '/student/join': () => import('../../views/student/JoinExam'),
  '/student/profile': () => import('../../views/student/Profile'),
  '/student/settings': () => import('../../views/student/Settings'),
}

const NAV_ITEMS = [
  { icon: LayoutDashboard, label: 'Dashboard', path: '/student', badge: null },
  { icon: FileText, label: 'My Exams', path: '/student/exams', badge: null },
  { icon: LogIn, label: 'Join Exam', path: '/student/join', badge: 'Live' },
  { icon: Settings, label: 'Settings', path: '/student/settings', badge: null },
]

const DashboardSidebar = ({ isCollapsed, setIsCollapsed }) => {
  const location = useLocation()
  const navigate = useNavigate()
  const { darkMode } = useTheme()
  const { user, logout } = useAuth()
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false)

  const isActive = (path) => location.pathname === path

  const handleLogout = () => {
    setShowLogoutConfirm(false)
    logout()
    navigate('/')
  }

  return (
    <>
    <motion.aside
      initial={false}
      animate={{ width: isCollapsed ? 82 : 256 }}
      transition={{ type: 'spring', stiffness: 320, damping: 32 }}
      className={`fixed left-3 top-3 bottom-3 z-40 flex flex-col rounded-[26px] border backdrop-blur-2xl ${
        darkMode
          ? 'border-white/[0.12] bg-gradient-to-b from-[#16161a]/92 via-[#0e0e11]/95 to-[#08080a]/96 text-zinc-100 shadow-[0_22px_52px_rgba(0,0,0,0.75),inset_0_1px_0_0_rgba(255,255,255,0.14)]'
          : 'border-slate-200/90 bg-white/92 text-slate-900 shadow-[0_20px_50px_-12px_rgba(15,23,42,0.12),0_1px_3px_rgba(15,23,42,0.05),inset_0_1px_0_0_rgba(255,255,255,1)]'
      }`}
    >
      {/* Brand Header */}
      <div
        className={`flex h-16 items-center justify-between border-b px-4 ${
          darkMode ? 'border-white/[0.07]' : 'border-black/[0.05]'
        }`}
      >
        <AnimatePresence mode="wait">
          {!isCollapsed && (
            <motion.div
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -8 }}
              transition={{ duration: 0.16 }}
            >
              <Link to="/student" className="flex items-center gap-2.5 pl-0.5 no-underline">
                <StudentBrandLogo size={34} dark={darkMode} />
                <div className="leading-tight">
                  <span className={`block text-[15px] font-bold tracking-tight ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                    Alice
                  </span>
                  <span className={`block text-[11px] font-medium ${darkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
                    Student OS
                  </span>
                </div>
              </Link>
            </motion.div>
          )}
        </AnimatePresence>

        <button
          type="button"
          onClick={() => setIsCollapsed(!isCollapsed)}
          aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className={`flex h-8 w-8 items-center justify-center rounded-full border transition-all active:scale-95 cursor-pointer ${
            isCollapsed ? 'mx-auto' : ''
          } ${
            darkMode
              ? 'border-white/[0.1] bg-white/[0.05] text-zinc-300 hover:bg-white/[0.1] hover:text-white'
              : 'border-black/[0.06] bg-black/[0.03] text-slate-600 hover:bg-black/[0.07] hover:text-slate-900'
          }`}
        >
          {isCollapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </button>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 space-y-1.5 overflow-y-auto px-3 py-4">
        {!isCollapsed && (
          <p className={`mb-2 px-2.5 text-[10px] font-semibold uppercase tracking-widest ${darkMode ? 'text-zinc-500' : 'text-slate-400'}`}>
            Menu
          </p>
        )}

        {NAV_ITEMS.map((item) => {
          const Icon = item.icon
          const active = isActive(item.path)

          return (
            <Link
              key={item.path}
              to={item.path}
              onMouseEnter={() => PREFETCH_MAP[item.path]?.()}
              onFocus={() => PREFETCH_MAP[item.path]?.()}
              title={isCollapsed ? item.label : undefined}
              className={`group relative flex items-center gap-3 rounded-2xl px-2.5 py-2 text-[13px] font-semibold transition-all duration-150 no-underline ${
                isCollapsed ? 'justify-center px-0' : ''
              } ${
                active
                  ? darkMode
                    ? 'text-white'
                    : 'text-slate-950'
                  : darkMode
                  ? 'text-zinc-400 hover:bg-white/[0.05] hover:text-zinc-100'
                  : 'text-slate-600 hover:bg-black/[0.04] hover:text-slate-900'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="iosSidebarActivePill"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className={`absolute inset-0 -z-10 rounded-2xl border ${
                    darkMode
                      ? 'border-white/[0.12] bg-white/[0.1] shadow-[inset_0_1px_0_0_rgba(255,255,255,0.12)]'
                      : 'border-blue-200/90 bg-gradient-to-r from-blue-50 via-sky-50/80 to-white shadow-[0_4px_14px_rgba(37,99,235,0.12)]'
                  }`}
                />
              )}

              {/* Metallic / Emerald Icon Tile */}
              <span
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] border transition-transform duration-150 group-hover:scale-105 ${
                  active
                    ? darkMode
                      ? 'border-emerald-400/35 bg-gradient-to-b from-emerald-500/25 to-emerald-600/10 text-[#34d399] shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]'
                      : 'border-blue-500/20 bg-gradient-to-b from-[#2563eb] to-[#1d4ed8] text-white shadow-[0_4px_10px_rgba(37,99,235,0.28)]'
                    : darkMode
                    ? 'border-white/[0.08] bg-white/[0.05] text-zinc-400'
                    : 'border-black/[0.05] bg-slate-200/70 text-slate-600'
                }`}
              >
                <Icon className="h-4 w-4" />
              </span>

              {!isCollapsed && <span className="truncate">{item.label}</span>}

              {item.badge && !isCollapsed && (
                <span
                  className={`ml-auto inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                    darkMode
                      ? 'bg-[#34c759]/20 text-[#30d158] border border-[#34c759]/30'
                      : 'bg-emerald-100 text-emerald-700'
                  }`}
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-[#30d158] animate-pulse" />
                  {item.badge}
                </span>
              )}
            </Link>
          )
        })}
      </nav>

      {/* Bottom Profile Card */}
      <div className={`border-t p-3 space-y-1.5 ${darkMode ? 'border-white/[0.07]' : 'border-black/[0.05]'}`}>
        <Link
          to="/student/profile"
          onMouseEnter={() => PREFETCH_MAP['/student/profile']?.()}
          onFocus={() => PREFETCH_MAP['/student/profile']?.()}
          className={`flex items-center gap-2.5 rounded-2xl border p-2 transition-all no-underline ${
            isCollapsed ? 'justify-center' : ''
          } ${
            darkMode
              ? 'border-white/[0.08] bg-white/[0.04] hover:bg-white/[0.08]'
              : 'border-black/[0.05] bg-black/[0.02] hover:bg-white'
          }`}
        >
          <UserAvatar
            user={user}
            size={34}
            showBorder={true}
            borderColor={darkMode ? 'rgba(255,255,255,0.16)' : 'rgba(0,0,0,0.08)'}
            fallbackGradient="linear-gradient(135deg, #0ea5e9, #10b981)"
          />
          {!isCollapsed && (
            <div className="min-w-0 flex-1">
              <p className={`truncate text-xs font-semibold ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                {user?.name || user?.username || 'Student'}
              </p>
              <p className={`truncate text-[10px] ${darkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
                {user?.email || 'Student Account'}
              </p>
            </div>
          )}
        </Link>

        <button
          type="button"
          onClick={() => setShowLogoutConfirm(true)}
          title={isCollapsed ? 'Sign out' : undefined}
          aria-label="Sign out"
          className={`flex w-full items-center justify-center gap-1.5 rounded-xl py-1.5 text-xs font-medium transition-colors cursor-pointer ${
            darkMode
              ? 'text-zinc-400 hover:bg-red-500/15 hover:text-red-300'
              : 'text-slate-500 hover:bg-red-50 hover:text-red-600'
          }`}
        >
          <LogOut className="h-3.5 w-3.5 shrink-0" />
          {!isCollapsed && <span>Sign out</span>}
        </button>
      </div>
    </motion.aside>

      {showLogoutConfirm && (
        <ConfirmModal
          title="Sign out"
          message="Are you sure you want to sign out of your student account?"
          confirmText="Sign out"
          type="warning"
          onCancel={() => setShowLogoutConfirm(false)}
          onConfirm={handleLogout}
        />
      )}
    </>
  )
}

export default DashboardSidebar
