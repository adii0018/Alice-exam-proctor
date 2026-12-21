import { memo, useCallback, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Award,
  ChevronLeft,
  ChevronRight,
  FileText,
  LayoutDashboard,
  LogOut,
  ShieldAlert,
} from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'
import { useTheme } from '../../contexts/ThemeContext'
import { StudentBrandLogo } from '../student/DashboardSidebar'
import UserAvatar from '../common/UserAvatar'
import ConfirmModal from '../admin/ConfirmModal'

const NAV_ITEMS = [
  { name: 'Dashboard', path: '/teacher', icon: LayoutDashboard, exact: true },
  { name: 'Exams', path: '/teacher/exams', icon: FileText },
  { name: 'Results', path: '/teacher/results', icon: Award },
  { name: 'Violations', path: '/teacher/violations', icon: ShieldAlert },
]

const PREFETCH_MAP = {
  '/teacher': () => import('../../views/TeacherDashboardNew'),
  '/teacher/exams': () => import('../../views/teacher/Exams'),
  '/teacher/results': () => import('../../views/teacher/Results'),
  '/teacher/violations': () => import('../../views/teacher/Violations'),
  '/teacher/profile': () => import('../../views/teacher/Profile'),
}

function TeacherSidebar({ collapsed, onToggle, unreadAlerts = 0 }) {
  const { user, logout } = useAuth()
  const { darkMode } = useTheme()
  const navigate = useNavigate()
  const location = useLocation()
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false)

  const handlePrefetch = useCallback((path) => {
    PREFETCH_MAP[path]?.().catch(() => {})
  }, [])

  const isActive = (item) => {
    if (item.exact) return location.pathname === item.path
    return location.pathname.startsWith(item.path)
  }

  const displayName = user?.name || 'Teacher'

  return (
    <>
      <aside
        className={`fixed left-3 top-3 bottom-3 z-40 hidden md:flex flex-col rounded-[26px] border transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          collapsed ? 'w-[74px]' : 'w-[248px]'
        } ${
          darkMode
            ? 'border-white/[0.12] bg-[#0e0e11]/88 backdrop-blur-2xl shadow-[0_24px_54px_rgba(0,0,0,0.72),inset_0_1px_0_0_rgba(255,255,255,0.14)]'
            : 'border-slate-200/90 bg-white/92 backdrop-blur-2xl shadow-[0_20px_50px_-12px_rgba(15,23,42,0.12),0_1px_3px_rgba(15,23,42,0.05),inset_0_1px_0_0_rgba(255,255,255,1)]'
        }`}
      >
        <div
          className={`flex h-16 items-center px-3.5 border-b ${
            darkMode ? 'border-white/[0.08]' : 'border-black/[0.06]'
          } ${collapsed ? 'justify-center' : 'justify-between'}`}
        >
          {!collapsed && (
            <button
              type="button"
              onClick={() => navigate('/teacher')}
              className="flex items-center gap-2.5 text-left group"
            >
              <StudentBrandLogo size={34} dark={darkMode} />
              <div className="leading-tight">
                <p
                  className={`text-[14px] font-semibold tracking-tight ${
                    darkMode ? 'text-white' : 'text-slate-900'
                  }`}
                >
                  Alice Exam
                </p>
                <p className={`text-[10.5px] font-semibold tracking-wider uppercase ${darkMode ? 'text-emerald-400' : 'text-blue-600'}`}>
                  Teacher OS
                </p>
              </div>
            </button>
          )}
          <button
            type="button"
            onClick={onToggle}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className={`flex h-8 w-8 items-center justify-center rounded-xl transition-colors ${
              darkMode
                ? 'text-zinc-400 hover:bg-white/[0.08] hover:text-white'
                : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-2.5 py-4 space-y-1.5">
          {!collapsed && (
            <p
              className={`px-3 pb-1 text-[10px] font-semibold uppercase tracking-[0.12em] ${
                darkMode ? 'text-zinc-500' : 'text-slate-400'
              }`}
            >
              Workspace
            </p>
          )}
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon
            const active = isActive(item)
            const dynamicBadge =
              item.path === '/teacher/violations' && unreadAlerts > 0
                ? unreadAlerts
                : item.badge
            return (
              <button
                key={item.path}
                type="button"
                onClick={() => navigate(item.path)}
                onMouseEnter={() => handlePrefetch(item.path)}
                onFocus={() => handlePrefetch(item.path)}
                title={collapsed ? item.name : undefined}
                className={`group relative flex w-full items-center gap-3 rounded-[16px] px-3 py-2.5 text-[13.5px] font-medium transition-all ${
                  collapsed ? 'justify-center px-0' : ''
                } ${
                  active
                    ? darkMode
                      ? 'text-white'
                      : 'text-slate-900'
                    : darkMode
                    ? 'text-zinc-400 hover:text-white hover:bg-white/[0.05]'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-900/[0.04]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="teacherSidebarActivePill"
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    className={`absolute inset-0 rounded-[16px] ${
                      darkMode
                        ? 'bg-gradient-to-b from-white/[0.14] to-white/[0.06] border border-white/[0.16] shadow-[0_6px_18px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.2)]'
                        : 'bg-gradient-to-r from-blue-50 via-sky-50/80 to-white border border-blue-200/90 shadow-[0_4px_14px_rgba(37,99,235,0.12)]'
                    }`}
                  />
                )}
                <span
                  className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl transition-colors ${
                    active
                      ? darkMode
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : 'bg-gradient-to-b from-[#2563eb] to-[#1d4ed8] text-white shadow-[0_4px_10px_rgba(37,99,235,0.28)]'
                      : darkMode
                      ? 'bg-white/[0.04] text-zinc-400 group-hover:text-white'
                      : 'bg-slate-100 text-slate-500 group-hover:text-slate-900'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </span>
                {!collapsed && (
                  <span className="relative z-10 flex-1 truncate text-left">{item.name}</span>
                )}
                {!collapsed && dynamicBadge && (
                  <span
                    className={`relative z-10 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                      dynamicBadge === 'Live'
                        ? darkMode
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/25'
                          : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : darkMode
                        ? 'bg-rose-500/20 text-rose-300 border border-rose-400/25'
                        : 'bg-rose-50 text-rose-700 border border-rose-200'
                    }`}
                  >
                    {dynamicBadge}
                  </span>
                )}
              </button>
            )
          })}
        </nav>

        <div
          className={`p-3 border-t space-y-2 ${
            darkMode ? 'border-white/[0.08]' : 'border-black/[0.06]'
          }`}
        >
          <button
            type="button"
            onClick={() => navigate('/teacher/profile')}
            onMouseEnter={() => handlePrefetch('/teacher/profile')}
            className={`flex w-full items-center gap-2.5 rounded-[16px] p-2 transition-colors ${
              collapsed ? 'justify-center' : ''
            } ${
              location.pathname === '/teacher/profile'
                ? darkMode
                  ? 'bg-white/[0.12]'
                  : 'bg-slate-100'
                : darkMode
                ? 'hover:bg-white/[0.06]'
                : 'hover:bg-slate-100/80'
            }`}
          >
            <UserAvatar user={user} size={36} />
            {!collapsed && (
              <div className="min-w-0 flex-1 text-left">
                <p
                  className={`truncate text-[13px] font-semibold ${
                    darkMode ? 'text-white' : 'text-slate-900'
                  }`}
                >
                  {displayName}
                </p>
                <p
                  className={`truncate text-[11px] ${
                    darkMode ? 'text-zinc-400' : 'text-slate-500'
                  }`}
                >
                  {user?.email || 'Instructor'}
                </p>
              </div>
            )}
          </button>

          <button
            type="button"
            onClick={() => setShowLogoutConfirm(true)}
            title={collapsed ? 'Sign out' : undefined}
            className={`flex w-full items-center gap-2.5 rounded-[14px] px-3 py-2 text-[12.5px] font-medium transition-colors ${
              collapsed ? 'justify-center px-0' : ''
            } ${
              darkMode
                ? 'text-zinc-400 hover:bg-rose-500/12 hover:text-rose-300'
                : 'text-slate-600 hover:bg-rose-50 hover:text-rose-600'
            }`}
          >
            <LogOut className="w-4 h-4 shrink-0" />
            {!collapsed && <span>Sign out</span>}
          </button>
        </div>
      </aside>

      {showLogoutConfirm && (
        <ConfirmModal
          onCancel={() => setShowLogoutConfirm(false)}
          onConfirm={() => {
            setShowLogoutConfirm(false)
            logout()
          }}
          title="Sign out"
          message="Are you sure you want to sign out of your teacher account?"
          confirmText="Sign out"
          type="warning"
        />
      )}
    </>
  )
}

export default memo(TeacherSidebar)
