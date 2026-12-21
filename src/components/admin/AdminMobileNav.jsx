import { motion } from 'framer-motion'
import { LayoutDashboard, Users, FileText, BookOpen, User } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { useTheme } from '../../contexts/ThemeContext'

const NAV_ITEMS = [
  { icon: LayoutDashboard, label: 'Home', path: '/admin' },
  { icon: Users, label: 'Users', path: '/admin/users' },
  { icon: FileText, label: 'Exams', path: '/admin/exams' },
  { icon: BookOpen, label: 'Blogs', path: '/admin/blogs' },
  { icon: User, label: 'Profile', path: '/admin/profile' },
]

const AdminMobileNav = () => {
  const location = useLocation()
  const { darkMode } = useTheme()

  return (
    <nav className="fixed bottom-3 left-3 right-3 z-50 md:hidden">
      <div
        className={`flex items-center justify-around rounded-[26px] border px-2 py-2 backdrop-blur-2xl shadow-2xl ${
          darkMode
            ? 'border-white/[0.14] bg-[#111114]/92 shadow-[0_18px_44px_rgba(0,0,0,0.75),inset_0_1px_0_0_rgba(255,255,255,0.13)]'
            : 'border-slate-200/90 bg-white/95 shadow-[0_16px_40px_-8px_rgba(15,23,42,0.16)]'
        }`}
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon
          const active = location.pathname === item.path

          return (
            <Link
              key={item.path}
              to={item.path}
              className="relative flex flex-1 flex-col items-center gap-0.5 py-1 no-underline"
            >
              {active && (
                <motion.span
                  layoutId="adminMobileTabPill"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className={`absolute inset-x-1.5 inset-y-0.5 -z-10 rounded-2xl ${
                    darkMode ? 'bg-white/[0.1]' : 'bg-blue-50'
                  }`}
                />
              )}
              <Icon
                className={`h-[18px] w-[18px] transition-colors ${
                  active
                    ? 'text-[#0a84ff]'
                    : darkMode
                    ? 'text-zinc-400'
                    : 'text-slate-500'
                }`}
              />
              <span
                className={`text-[10px] font-semibold ${
                  active
                    ? 'text-[#0a84ff]'
                    : darkMode
                    ? 'text-zinc-400'
                    : 'text-slate-500'
                }`}
              >
                {item.label}
              </span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}

export default AdminMobileNav
