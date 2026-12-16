import { useNavigate } from 'react-router-dom'
import { Clock, KeyRound, Play, CheckCircle2, ArrowRight, FileText } from 'lucide-react'
import { useTheme } from '../../contexts/ThemeContext'

const UpcomingExams = ({ exams = [], loading = false }) => {
  const navigate = useNavigate()
  const { darkMode } = useTheme()

  return (
    <section
      className={`rounded-[24px] border p-5 sm:p-6 backdrop-blur-2xl ${
        darkMode
          ? 'border-white/[0.12] bg-gradient-to-b from-[#17171b]/90 to-[#0a0a0c]/95 shadow-[0_18px_42px_rgba(0,0,0,0.68),inset_0_1px_0_0_rgba(255,255,255,0.13)]'
          : 'border-black/[0.06] bg-white/80 shadow-[0_12px_32px_rgba(15,23,42,0.05),inset_0_1px_0_0_rgba(255,255,255,0.9)]'
      }`}
    >
      <div className="mb-5 flex items-center justify-between gap-4">
        <div>
          <h3 className={`text-base font-bold tracking-tight ${darkMode ? 'text-white' : 'text-slate-900'}`}>
            Available &amp; Upcoming Exams
          </h3>
          <p className={`text-xs ${darkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
            Ready-to-launch assessments assigned to you
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/student/exams')}
          className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold text-[#0a84ff] hover:bg-[#0a84ff]/10 transition-colors cursor-pointer"
        >
          <span>View All</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          {[1, 2].map((item) => (
            <div
              key={item}
              className={`h-40 animate-pulse rounded-[18px] border ${
                darkMode ? 'border-white/[0.07] bg-white/[0.04]' : 'border-black/[0.05] bg-slate-100'
              }`}
            />
          ))}
        </div>
      ) : exams.length === 0 ? (
        <div
          className={`flex flex-col items-center justify-center rounded-[20px] border border-dashed px-6 py-10 text-center ${
            darkMode ? 'border-white/15 bg-white/[0.02]' : 'border-black/10 bg-black/[0.02]'
          }`}
        >
          <div
            className={`mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border ${
              darkMode
                ? 'border-white/[0.14] bg-gradient-to-b from-white/[0.12] to-white/[0.03] text-[#34d399] shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]'
                : 'border-black/[0.07] bg-slate-900/[0.05] text-emerald-600'
            }`}
          >
            <FileText className="h-5 w-5" />
          </div>
          <p className={`text-sm font-semibold ${darkMode ? 'text-white' : 'text-slate-900'}`}>
            No upcoming exams right now
          </p>
          <p className={`mt-1 max-w-sm text-xs ${darkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
            Have a 6-character exam code from your instructor? Tap below to start immediately.
          </p>
          <button
            type="button"
            onClick={() => navigate('/student/join')}
            className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-gradient-to-b from-[#0a84ff] to-[#0066cc] px-4 py-2 text-xs font-semibold text-white shadow-[0_4px_14px_rgba(10,132,255,0.3)] transition-all hover:brightness-110 active:scale-95 cursor-pointer"
          >
            <KeyRound className="h-3.5 w-3.5" />
            <span>Enter Exam Code</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          {exams.map((exam) => {
            const examId = exam.quiz_id || exam.id
            return (
              <div
                key={examId}
                className={`group flex flex-col justify-between rounded-[20px] border p-4 transition-all duration-200 hover:-translate-y-0.5 ${
                  darkMode
                    ? 'border-white/[0.09] bg-white/[0.04] hover:border-white/20 hover:bg-white/[0.06]'
                    : 'border-black/[0.06] bg-white hover:border-[#0a84ff]/40 hover:shadow-md'
                }`}
              >
                <div>
                  <div className="mb-3 flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h4 className={`truncate text-sm font-bold ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                        {exam.quiz_title || exam.subject}
                      </h4>
                      <p className={`mt-0.5 truncate text-xs ${darkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
                        {exam.teacher_name || exam.instructor || 'Instructor'}
                      </p>
                    </div>
                    <span
                      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        darkMode
                          ? 'bg-[#30d158]/15 text-[#30d158] border border-[#30d158]/30'
                          : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      }`}
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-[#30d158] animate-pulse" />
                      Live
                    </span>
                  </div>

                  <div className={`mb-4 space-y-1.5 text-xs ${darkMode ? 'text-zinc-400' : 'text-slate-600'}`}>
                    {exam.quiz_code && (
                      <div className="flex items-center gap-2">
                        <KeyRound className="h-3.5 w-3.5 shrink-0 text-[#0a84ff]" />
                        <span>Code: {exam.quiz_code}</span>
                      </div>
                    )}
                    {(typeof exam.quiz_duration === 'number' || exam.duration) && (
                      <div className="flex items-center gap-2">
                        <Clock className="h-3.5 w-3.5 shrink-0 text-[#ff9f0a]" />
                        <span>
                          {typeof exam.quiz_duration === 'number' ? `${exam.quiz_duration} min` : exam.duration}
                        </span>
                      </div>
                    )}
                    {typeof exam.questions_count === 'number' && (
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#30d158]" />
                        <span>{exam.questions_count} Questions</span>
                      </div>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => navigate(`/student/exam/${examId}`)}
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-b from-[#0a84ff] to-[#0066cc] py-2.5 text-xs font-semibold text-white shadow-[0_4px_14px_rgba(10,132,255,0.3)] transition-all hover:brightness-110 active:scale-[0.98] cursor-pointer"
                >
                  <Play className="h-3.5 w-3.5" />
                  <span>Join Exam Now</span>
                </button>
              </div>
            )
          })}
        </div>
      )}
    </section>
  )
}

export default UpcomingExams
