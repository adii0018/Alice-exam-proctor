import { motion } from 'framer-motion'
import { Award, Plus, ShieldCheck } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useTheme } from '../../contexts/ThemeContext'

export default function TeacherWelcomeCard({
  teacherName = 'Teacher',
  onCreateExam,
  onOpenResults,
}) {
  const { darkMode } = useTheme()
  const navigate = useNavigate()

  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'
  const firstName = teacherName.split(' ')[0] || 'Teacher'

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className={`relative overflow-hidden rounded-[26px] border p-6 sm:p-7 backdrop-blur-2xl ${
        darkMode
          ? 'border-white/[0.12] bg-gradient-to-br from-[#17171d]/95 via-[#111116]/95 to-[#0b0b0e]/95 shadow-[0_22px_50px_rgba(0,0,0,0.68),inset_0_1px_0_0_rgba(255,255,255,0.14)]'
          : 'crystal-hero-light text-slate-900'
      }`}
    >
      <div
        className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full blur-[90px]"
        style={{ background: darkMode ? 'rgba(52, 211, 153, 0.14)' : 'rgba(16, 185, 129, 0.12)' }}
      />

      <div className="relative z-10 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-3 max-w-2xl">
          <div
            className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[11.5px] font-semibold ${
              darkMode
                ? 'border-emerald-400/25 bg-emerald-500/12 text-emerald-300'
                : 'border-emerald-200 bg-emerald-50 text-emerald-700'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>AI Proctoring Ready</span>
          </div>

          <div>
            <h1
              className={`text-2xl sm:text-3xl font-bold tracking-tight ${
                darkMode ? 'text-white' : 'text-slate-900'
              }`}
            >
              {greeting}, <span className={darkMode ? 'text-emerald-400' : 'text-blue-600'}>{firstName}</span>
            </h1>
            <p className={`mt-1.5 text-sm sm:text-[15px] ${darkMode ? 'text-zinc-400' : 'text-slate-600'}`}>
              Build assessments, monitor live proctoring sessions, and inspect student grades from one unified workspace.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onCreateExam || (() => navigate('/teacher/exams?create=1'))}
            className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold text-white bg-gradient-to-b from-[#0a84ff] to-[#0066cc] shadow-[0_6px_20px_rgba(10,132,255,0.35),inset_0_1px_0_rgba(255,255,255,0.25)] hover:brightness-110 active:scale-[0.98] transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Create Exam</span>
          </button>

          <button
            type="button"
            onClick={onOpenResults || (() => navigate('/teacher/results'))}
            className={`inline-flex items-center gap-2 rounded-full border px-5 py-2.5 text-sm font-semibold transition-all ${
              darkMode
                ? 'border-white/[0.14] bg-white/[0.06] text-zinc-100 hover:bg-white/[0.11]'
                : 'border-black/[0.08] bg-white text-slate-800 hover:bg-slate-100'
            }`}
          >
            <Award className="w-4 h-4 text-emerald-400" />
            <span>View Results</span>
          </button>
        </div>
      </div>
    </motion.section>
  )
}
