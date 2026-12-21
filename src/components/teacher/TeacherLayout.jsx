import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Bot, Moon, Sun } from 'lucide-react'
import TeacherSidebar from './TeacherSidebar'
import { StudentBrandLogo } from '../student/DashboardSidebar'
import UserAvatar from '../common/UserAvatar'
import TeacherNavbar from './TeacherNavbar'
import MobileBottomNav from './MobileBottomNav'
import AliceAIChat from '../ai/AliceAIChat'
import { useTheme } from '../../contexts/ThemeContext'
import { useAuth } from '../../contexts/AuthContext'

export default function TeacherLayout({ children, unreadNotifications = 0 }) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [aiChatOpen, setAiChatOpen] = useState(false)
  const { darkMode, toggleDarkMode } = useTheme()
  const { user } = useAuth()
  const navigate = useNavigate()

  return (
    <div
      className={`min-h-screen transition-colors duration-300 ${
        darkMode ? 'bg-[#050507] text-zinc-100' : 'crystal-ice-canvas text-slate-900'
      }`}
    >
      {!darkMode && (
        <div aria-hidden="true" className="crystal-ice-grid pointer-events-none fixed inset-0 z-0 opacity-75" />
      )}
      {/* Subtle Apple OS / Crystal Ice Cobalt ambient mesh */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div
          className="absolute -top-44 left-[18%] h-[420px] w-[420px] rounded-full blur-[140px]"
          style={{
            background: darkMode ? 'rgba(52, 211, 153, 0.08)' : 'rgba(37, 99, 235, 0.16)',
          }}
        />
        <div
          className="absolute bottom-[-120px] right-[12%] h-[460px] w-[460px] rounded-full blur-[150px]"
          style={{
            background: darkMode ? 'rgba(10, 132, 255, 0.07)' : 'rgba(14, 165, 233, 0.14)',
          }}
        />
        <div
          className="hidden md:block absolute top-[45%] left-[52%] h-[320px] w-[320px] rounded-full blur-[140px]"
          style={{
            background: darkMode ? 'rgba(255, 255, 255, 0.03)' : 'rgba(16, 185, 129, 0.1)',
          }}
        />
      </div>

      {/* Mobile glass header */}
      <div
        className={`sticky top-0 z-30 flex items-center justify-between px-4 py-3 md:hidden border-b backdrop-blur-2xl ${
          darkMode ? 'border-white/[0.08] bg-[#0a0a0d]/85' : 'border-slate-200/90 bg-white/92 shadow-sm'
        }`}
      >
        <button
          type="button"
          onClick={() => navigate('/teacher')}
          className="flex items-center gap-2 text-left"
        >
          <StudentBrandLogo size={32} dark={darkMode} />
          <div>
            <p className={`text-sm font-semibold leading-none ${darkMode ? 'text-white' : 'text-slate-900'}`}>
              Alice Exam
            </p>
            <p className="text-[10px] font-medium uppercase tracking-wider text-emerald-400 mt-0.5">
              Teacher OS
            </p>
          </div>
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleDarkMode}
            aria-label="Toggle theme"
            className={`flex h-9 w-9 items-center justify-center rounded-full border ${
              darkMode ? 'border-white/[0.1] bg-white/[0.06] text-amber-300' : 'border-black/[0.08] bg-white text-slate-600'
            }`}
          >
            {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={() => navigate('/teacher/profile')}
            aria-label="Profile"
            className="flex items-center justify-center"
          >
            <UserAvatar user={user} size={34} />
          </button>
        </div>
      </div>

      <TeacherSidebar
        collapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed((c) => !c)}
        unreadAlerts={unreadNotifications}
      />

      <TeacherNavbar
        sidebarCollapsed={sidebarCollapsed}
        unreadAlerts={unreadNotifications}
      />

      <main
        className={`relative min-h-screen transition-[padding] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          sidebarCollapsed ? 'md:pl-[98px]' : 'md:pl-[272px]'
        }`}
      >
        <div className="mx-auto max-w-[1440px] px-4 pt-5 pb-28 sm:px-6 md:px-7 md:pt-24 md:pb-10">
          {children}
        </div>
      </main>

      <MobileBottomNav />

      {!aiChatOpen && (
        <button
          type="button"
          onClick={() => setAiChatOpen(true)}
          aria-label="Ask Alice AI"
          className="fixed bottom-24 right-4 md:bottom-6 md:right-6 z-40 flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-b from-[#34d399] to-[#059669] text-slate-950 shadow-[0_10px_28px_rgba(16,185,129,0.42),inset_0_1px_0_rgba(255,255,255,0.4)] hover:scale-105 active:scale-95 transition-transform"
        >
          <Bot className="w-5 h-5" />
        </button>
      )}

      {aiChatOpen && <AliceAIChat onClose={() => setAiChatOpen(false)} />}
    </div>
  )
}
