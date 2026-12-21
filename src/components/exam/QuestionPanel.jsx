import { motion } from 'framer-motion'
import { Check, ChevronLeft, ChevronRight, Eraser, Flag, Send } from 'lucide-react'
import { useTheme } from '../../contexts/ThemeContext'

export default function QuestionPanel({
  question,
  questionNumber,
  totalQuestions,
  selectedAnswer,
  isMarkedForReview,
  onAnswerSelect,
  onClearAnswer,
  onMarkForReview,
  onNext,
  onPrevious,
  onSubmitClick,
  canGoNext,
  canGoPrevious,
  allQuestions,
  answers,
  markedForReview,
  onQuestionSelect,
  currentQuestion,
}) {
  const { darkMode } = useTheme()

  // Fixed Option A (0) falsy check: compare explicitly against undefined/null
  const getQuestionStatus = (index) => {
    const q = allQuestions[index]
    const ans = answers[q.id]
    const isAnswered = ans !== undefined && ans !== null
    const isMarked = markedForReview.has(q.id)
    if (isAnswered && isMarked) return 'answered-marked'
    if (isAnswered) return 'answered'
    if (isMarked) return 'marked'
    return 'unanswered'
  }

  const answeredCount = allQuestions.filter(
    (q) => answers[q.id] !== undefined && answers[q.id] !== null
  ).length
  const progressPct = totalQuestions > 0 ? Math.round((answeredCount / totalQuestions) * 100) : 0
  const hasSelection = selectedAnswer !== undefined && selectedAnswer !== null

  const cardClass = `rounded-[24px] border p-5 sm:p-7 backdrop-blur-2xl ${
    darkMode
      ? 'border-white/[0.12] bg-gradient-to-b from-[#17171d]/92 to-[#0e0e12]/96 shadow-[0_18px_44px_rgba(0,0,0,0.68),inset_0_1px_0_0_rgba(255,255,255,0.12)]'
      : 'crystal-card-light'
  }`

  return (
    <div className="mx-auto max-w-4xl space-y-5 p-4 sm:p-6 lg:p-7">
      {/* Progress & Controls Card */}
      <div className={cardClass}>
        <div className="mb-4 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span
                className={`rounded-full px-3 py-1 text-xs font-bold ${
                  darkMode ? 'bg-blue-500/20 text-blue-300' : 'bg-blue-50 text-blue-700 border border-blue-200'
                }`}
              >
                Question {questionNumber} of {totalQuestions}
              </span>
              <span className={`text-xs font-medium ${darkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
                {answeredCount} answered ({progressPct}%)
              </span>
            </div>

            <div className="flex items-center gap-2">
              {hasSelection && (
                <button
                  type="button"
                  onClick={onClearAnswer}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
                    darkMode
                      ? 'border-white/[0.1] bg-white/[0.05] text-zinc-300 hover:bg-white/[0.1]'
                      : 'border-slate-200 bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  <Eraser className="w-3.5 h-3.5" />
                  <span>Clear</span>
                </button>
              )}

              <button
                type="button"
                onClick={onMarkForReview}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  isMarkedForReview
                    ? darkMode
                      ? 'border-amber-400/35 bg-amber-500/20 text-amber-300'
                      : 'border-amber-300 bg-amber-50 text-amber-700'
                    : darkMode
                    ? 'border-white/[0.1] bg-white/[0.05] text-zinc-300 hover:bg-white/[0.1]'
                    : 'border-slate-200 bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <Flag className="w-3.5 h-3.5" />
                <span>{isMarkedForReview ? 'Marked for Review' : 'Mark for Review'}</span>
              </button>
            </div>
          </div>

          <div className={`h-1.5 w-full overflow-hidden rounded-full ${darkMode ? 'bg-white/[0.08]' : 'bg-slate-200'}`}>
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#0a84ff] to-[#34d399] transition-all duration-300"
              style={{ width: `${Math.max(4, progressPct)}%` }}
            />
          </div>
        </div>

        {/* Question Prompt */}
        <h2
          className={`text-lg sm:text-xl font-semibold leading-relaxed mb-6 ${
            darkMode ? 'text-white' : 'text-slate-900'
          }`}
        >
          {question.text}
        </h2>

        {/* Options */}
        <div className="space-y-3 mb-6">
          {question.options.map((option, index) => {
            const isSelected = selectedAnswer === option.id
            const optionLabel = String.fromCharCode(65 + index)

            return (
              <motion.button
                key={option.id}
                type="button"
                onClick={() => onAnswerSelect(option.id)}
                whileHover={{ scale: 1.005 }}
                whileTap={{ scale: 0.995 }}
                className={`w-full text-left p-4 rounded-2xl border transition-all focus:outline-none ${
                  isSelected
                    ? darkMode
                      ? 'border-blue-400/70 bg-blue-500/16 shadow-[0_6px_22px_rgba(10,132,255,0.22)]'
                      : 'border-blue-500 bg-blue-50/90 shadow-[0_6px_20px_rgba(37,99,235,0.12)]'
                    : darkMode
                    ? 'border-white/[0.1] bg-white/[0.03] hover:border-white/[0.22] hover:bg-white/[0.06]'
                    : 'border-slate-200 bg-slate-50/70 hover:border-blue-300 hover:bg-white'
                }`}
              >
                <div className="flex items-center gap-3.5">
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-xs font-bold transition-colors ${
                      isSelected
                        ? 'bg-[#0a84ff] text-white'
                        : darkMode
                        ? 'bg-white/[0.08] text-zinc-300'
                        : 'bg-white border border-slate-200 text-slate-700'
                    }`}
                  >
                    {optionLabel}
                  </span>

                  <span
                    className={`flex-1 text-sm sm:text-base ${
                      isSelected
                        ? darkMode
                          ? 'text-white font-semibold'
                          : 'text-slate-900 font-semibold'
                        : darkMode
                        ? 'text-zinc-200'
                        : 'text-slate-700'
                    }`}
                  >
                    {option.text}
                  </span>

                  {isSelected && (
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#0a84ff] text-white">
                      <Check className="w-3.5 h-3.5" />
                    </span>
                  )}
                </div>
              </motion.button>
            )
          })}
        </div>

        {/* Navigation Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-white/[0.08]">
          <button
            type="button"
            onClick={onPrevious}
            disabled={!canGoPrevious}
            className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs sm:text-sm font-semibold transition-all disabled:opacity-40 disabled:cursor-not-allowed ${
              darkMode
                ? 'border-white/[0.12] bg-white/[0.06] text-zinc-200 hover:bg-white/[0.12]'
                : 'border-slate-200 bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Previous</span>
          </button>

          <p className={`hidden sm:block text-[11px] ${darkMode ? 'text-zinc-500' : 'text-slate-400'}`}>
            Shortcuts: <kbd className="font-mono font-semibold">1-4</kbd> pick option ·{' '}
            <kbd className="font-mono font-semibold">←</kbd>/<kbd className="font-mono font-semibold">→</kbd> navigate
          </p>

          {canGoNext ? (
            <button
              type="button"
              onClick={onNext}
              className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-b from-[#0a84ff] to-[#0066cc] px-5 py-2 text-xs sm:text-sm font-semibold text-white shadow-[0_6px_18px_rgba(10,132,255,0.35)] hover:brightness-110 transition-all"
            >
              <span>Save &amp; Next</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onSubmitClick}
              className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-b from-[#34d399] to-[#059669] px-5 py-2 text-xs sm:text-sm font-semibold text-slate-950 shadow-[0_6px_18px_rgba(16,185,129,0.35)] hover:brightness-105 transition-all"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Review &amp; Submit</span>
            </button>
          )}
        </div>
      </div>

      {/* Question Navigator Palette Card */}
      <div className={cardClass}>
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3.5">
          <h3 className={`text-sm font-semibold ${darkMode ? 'text-white' : 'text-slate-900'}`}>
            Question Palette
          </h3>
          <div className={`flex flex-wrap items-center gap-3 text-[11px] ${darkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
              Answered
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
              Marked
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className={`h-2.5 w-2.5 rounded-full ${darkMode ? 'bg-white/25' : 'bg-slate-300'}`} />
              Unanswered
            </span>
          </div>
        </div>

        <div className="grid grid-cols-6 sm:grid-cols-10 md:grid-cols-12 gap-2">
          {allQuestions.map((q, index) => {
            const status = getQuestionStatus(index)
            const isCurrent = index === currentQuestion

            let tileClass = darkMode
              ? 'border-white/[0.1] bg-white/[0.04] text-zinc-300 hover:bg-white/[0.1]'
              : 'border-slate-200 bg-slate-100 text-slate-700 hover:bg-slate-200'

            if (status === 'answered') {
              tileClass = darkMode
                ? 'border-emerald-400/35 bg-emerald-500/20 text-emerald-300'
                : 'border-emerald-300 bg-emerald-50 text-emerald-700'
            } else if (status === 'marked' || status === 'answered-marked') {
              tileClass = darkMode
                ? 'border-amber-400/35 bg-amber-500/20 text-amber-300'
                : 'border-amber-300 bg-amber-50 text-amber-700'
            }

            if (isCurrent) {
              tileClass += ' ring-2 ring-[#0a84ff] ring-offset-1 ring-offset-transparent font-bold'
            }

            return (
              <button
                key={q.id}
                type="button"
                onClick={() => onQuestionSelect(index)}
                className={`relative aspect-square rounded-xl border text-xs font-semibold transition-all ${tileClass}`}
              >
                {index + 1}
                {status === 'answered-marked' && (
                  <span className="absolute -top-1 -right-1 h-2.5 w-2.5 rounded-full bg-emerald-400 ring-2 ring-[#101014]" />
                )}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
