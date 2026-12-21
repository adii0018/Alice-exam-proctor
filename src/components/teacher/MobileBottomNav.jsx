import { memo } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Award, FileText, LayoutDashboard, ShieldAlert, User } from 'lucide-react'
import { useTheme } from '../../contexts/ThemeContext'

const MOBILE_NAV = [
  { name: 'Home', path: '/teacher', icon: LayoutDashboard, exact: true },
  { name: 'Exams', path: '/teacher/exams', icon: FileText },
  { name: 'Results', path: '/teacher/results', icon: Award },
  { name: 'Alerts', path: '/teacher/violations', icon: ShieldAlert },
  { name: 'Profile', path: '/teacher/profile', icon: User },
]

function MobileBottomNav() {
  const location = useLocation()
  const { darkMode } = useTheme()

  const isActive = (item) => {
    if (item.exact) return location.pathname === item.path
    return location.pathname.startsWith(item.path)
  }

  return (
    <nav className="fixed bottom-3 left-3 right-3 z-50 md:hidden">
      <div
        className={`flex items-center justify-around rounded-[26px] border px-2 py-2 backdrop-blur-2xl ${
          darkMode
            ? 'border-white/[0.14] bg-[#101014]/88 shadow-[0_14px_38px_rgba(0,0,0,0.72),inset_0_1px_0_0_rgba(255,255,255,0.14)]'
            : 'border-slate-200/90 bg-white/95 shadow-[0_16px_40px_-8px_rgba(15,23,42,0.16)]'
        }`}
      >
        {MOBILE_NAV.map((item) => {
          const Icon = item.icon
          const active = isActive(item)
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex flex-col items-center gap-0.5 rounded-2xl px-3 py-1.5 text-[11px] font-medium transition-colors ${
                active
                  ? darkMode
                    ? 'bg-white/[0.12] text-emerald-300'
                    : 'bg-blue-50 text-blue-600'
                  : darkMode
                  ? 'text-zinc-400 hover:text-zinc-200'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <Icon className="h-[18px] w-[18px]" />
              <span>{item.name}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}

export default memo(MobileBottomNav)
