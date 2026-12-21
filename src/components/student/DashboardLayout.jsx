import { useState } from 'react'
import { motion } from 'framer-motion'
import { Moon, Sun, Bot } from 'lucide-react'
import DashboardSidebar, { StudentBrandLogo } from './DashboardSidebar'
import DashboardNavbar from './DashboardNavbar'
import MobileBottomNav from './MobileBottomNav'
import AliceAIChat from '../ai/AliceAIChat'
import UserAvatar from '../common/UserAvatar'
import { useTheme } from '../../contexts/ThemeContext'
import { useAuth } from '../../contexts/AuthContext'

const DashboardLayout = ({ children, title = 'Dashboard' }) => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [showAliceChat, setShowAliceChat] = useState(false)
  const { darkMode, toggleDarkMode } = useTheme()
  const { user } = useAuth()

  return (
    <div
      className={`relative min-h-screen transition-colors duration-300 ${
        darkMode ? 'bg-[#050507] text-zinc-100' : 'crystal-ice-canvas text-slate-900'
      }`}
    >
      {!darkMode && (
        <div aria-hidden="true" className="crystal-ice-grid pointer-events-none fixed inset-0 z-0 opacity-75" />
      )}
      {/* Apple Space Black / Crystal Ice Cobalt Backdrop */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div
          className="absolute -top-36 left-1/4 h-[460px] w-[460px] rounded-full blur-[130px]"
          style={{
            background: darkMode
              ? 'radial-gradient(circle, rgba(255,255,255,0.06) 0%, transparent 70%)'
              : 'radial-gradient(circle, rgba(37,99,235,0.18) 0%, transparent 70%)',
          }}
        />
        <div
          className="absolute -top-20 right-1/6 h-[420px] w-[420px] rounded-full blur-[130px]"
          style={{
            background: darkMode
              ? 'radial-gradient(circle, rgba(161,161,170,0.075) 0%, transparent 70%)'
              : 'radial-gradient(circle, rgba(14,165,233,0.14) 0%, transparent 70%)',
          }}
        />
        <div
          className="absolute bottom-0 left-1/2 h-[380px] w-[480px] -translate-x-1/2 rounded-full blur-[130px]"
          style={{
            background: darkMode
              ? 'radial-gradient(circle, rgba(113,113,122,0.06) 0%, transparent 70%)'
              : 'radial-gradient(circle, rgba(16,185,129,0.12) 0%, transparent 70%)',
          }}
        />
      </div>

      <div className="relative z-10">
        {/* Floating iPadOS Sidebar */}
        <div className="hidden md:block">
          <DashboardSidebar
            isCollapsed={sidebarCollapsed}
            setIsCollapsed={setSidebarCollapsed}
          />
        </div>

        {/* Main Shell */}
        <div
          className={`transition-all duration-300 ${
            sidebarCollapsed ? 'md:pl-[98px]' : 'md:pl-[272px]'
          }`}
        >
          {/* Floating Glass Navbar */}
          <div className="hidden md:block">
            <DashboardNavbar title={title} sidebarCollapsed={sidebarCollapsed} />
          </div>

          {/* Mobile Floating Header */}
          <header className="sticky top-2 z-30 mx-3 pt-2 md:hidden">
            <div
              className={`flex items-center justify-between rounded-[22px] border px-4 py-2.5 backdrop-blur-2xl ${
                darkMode
                  ? 'border-white/[0.12] bg-gradient-to-b from-[#17171b]/90 to-[#0a0a0c]/95 shadow-[0_14px_34px_rgba(0,0,0,0.7),inset_0_1px_0_0_rgba(255,255,255,0.13)]'
                  : 'border-slate-200/90 bg-white/92 shadow-sm'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <StudentBrandLogo size={32} dark={darkMode} />
                <div>
                  <h1 className={`text-sm font-bold leading-tight ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                    {title}
                  </h1>
                  <p className={`text-[10px] font-medium ${darkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
                    Alice Proctor
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={(e) => toggleDarkMode(e)}
                  aria-label="Toggle theme"
                  className={`flex h-8 w-8 items-center justify-center overflow-hidden rounded-full border active:scale-90 cursor-pointer ${
                    darkMode
                      ? 'border-white/10 bg-white/[0.05] text-amber-300'
                      : 'border-black/[0.06] bg-black/[0.04] text-slate-700'
                  }`}
                >
                  <motion.span
                    key={darkMode ? 'sun-m' : 'moon-m'}
                    initial={{ rotate: -70, scale: 0.75 }}
                    animate={{ rotate: 0, scale: 1 }}
                    transition={{ type: 'spring', stiffness: 360, damping: 20 }}
                    className="flex items-center justify-center"
                  >
                    {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                  </motion.span>
                </button>
                <UserAvatar
                  user={user}
                  size={32}
                  showBorder={true}
                  borderColor={darkMode ? 'rgba(255,255,255,0.16)' : 'rgba(0,0,0,0.08)'}
                  fallbackGradient="linear-gradient(135deg, #0ea5e9, #10b981)"
                />
              </div>
            </div>
          </header>

          {/* Page Content */}
          <main className="px-4 pt-5 pb-28 sm:px-6 md:px-7 md:pt-24 md:pb-10">
            <div className="mx-auto max-w-7xl">{children}</div>
          </main>
        </div>

        {/* iOS Floating Bottom Tab Bar */}
        <MobileBottomNav />
      </div>

      {/* Global Alice AI Assistant */}
      {showAliceChat && <AliceAIChat onClose={() => setShowAliceChat(false)} />}
      <button
        type="button"
        onClick={() => setShowAliceChat((prev) => !prev)}
        title="Chat with Alice AI"
        aria-label="Chat with Alice AI"
        className="fixed bottom-24 right-4 z-50 flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-b from-[#34c759] to-[#248a3d] text-white shadow-[0_8px_28px_rgba(52,199,89,0.4),inset_0_1px_0_rgba(255,255,255,0.35)] transition-all duration-200 hover:scale-105 active:scale-95 cursor-pointer md:bottom-6 md:right-6"
      >
        <Bot className="h-5 w-5" />
      </button>
    </div>
  )
}

export default DashboardLayout
