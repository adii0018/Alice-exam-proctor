import { useEffect, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Edit3,
  FileText,
  Loader2,
  Plus,
  Save,
  Trash2,
  X,
} from 'lucide-react'
import toast from 'react-hot-toast'
import { quizAPI } from '../../utils/api'
import { useTheme } from '../../contexts/ThemeContext'

export default function QuizCreator({ onClose, editQuizId = null }) {
  const { darkMode } = useTheme()
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [editingQuestionIndex, setEditingQuestionIndex] = useState(null)
  const [quiz, setQuiz] = useState({
    title: '',
    description: '',
    duration: 30,
    max_students: 0,
    questions: [],
  })
  const [currentQuestion, setCurrentQuestion] = useState({
    text: '',
    options: ['', '', '', ''],
    correctAnswer: 0,
  })

  useEffect(() => {
    if (!editQuizId) return
    const loadQuizData = async () => {
      try {
        setLoading(true)
        const response = await quizAPI.getById(editQuizId)
        const quizData = response.data || {}
        setQuiz({
          title: quizData.title || '',
          description: quizData.description || '',
          duration: quizData.duration || 30,
          max_students: quizData.max_students ?? 0,
          questions: Array.isArray(quizData.questions) ? quizData.questions : [],
        })
      } catch {
        toast.error('Failed to load exam details')
      } finally {
        setLoading(false)
      }
    }
    loadQuizData()
  }, [editQuizId])

  const handleQuizInfoChange = (e) => {
    const { name, value } = e.target
    setQuiz((prev) => ({
      ...prev,
      [name]: name === 'duration' || name === 'max_students' ? Number(value) || 0 : value,
    }))
  }

  const handleOptionChange = (index, value) => {
    const nextOptions = [...currentQuestion.options]
    nextOptions[index] = value
    setCurrentQuestion((prev) => ({ ...prev, options: nextOptions }))
  }

  const saveQuestionToDraft = () => {
    if (!currentQuestion.text.trim() || currentQuestion.options.some((o) => !o.trim())) {
      toast.error('Please fill in the question and all 4 options')
      return
    }

    if (editingQuestionIndex !== null) {
      const updated = [...quiz.questions]
      updated[editingQuestionIndex] = currentQuestion
      setQuiz((prev) => ({ ...prev, questions: updated }))
      setEditingQuestionIndex(null)
      toast.success('Question updated')
    } else {
      setQuiz((prev) => ({
        ...prev,
        questions: [...prev.questions, currentQuestion],
      }))
      toast.success('Question added')
    }

    setCurrentQuestion({
      text: '',
      options: ['', '', '', ''],
      correctAnswer: 0,
    })
  }

  const editQuestion = (index) => {
    setCurrentQuestion(quiz.questions[index])
    setEditingQuestionIndex(index)
  }

  const cancelEditQuestion = () => {
    setCurrentQuestion({ text: '', options: ['', '', '', ''], correctAnswer: 0 })
    setEditingQuestionIndex(null)
  }

  const removeQuestion = (index) => {
    setQuiz((prev) => ({
      ...prev,
      questions: prev.questions.filter((_, i) => i !== index),
    }))
    if (editingQuestionIndex === index) cancelEditQuestion()
    toast.success('Question removed')
  }

  const isDraftComplete =
    Boolean(currentQuestion.text.trim()) && currentQuestion.options.every((o) => Boolean(o.trim()))

  const handleSubmit = async () => {
    if (!quiz.title.trim()) {
      toast.error('Exam title is required')
      setStep(1)
      return
    }
    const finalQuestions = [...quiz.questions]
    if (isDraftComplete) {
      if (editingQuestionIndex !== null) {
        finalQuestions[editingQuestionIndex] = currentQuestion
      } else {
        finalQuestions.push(currentQuestion)
      }
    }
    if (finalQuestions.length === 0) {
      toast.error('Add at least one question before publishing')
      return
    }

    const payload = { ...quiz, questions: finalQuestions }

    try {
      setLoading(true)
      if (editQuizId) {
        await quizAPI.update(editQuizId, payload)
        toast.success('Exam updated successfully')
      } else {
        const response = await quizAPI.create(payload)
        const quizCode = response.data?.code
        toast.success(
          quizCode ? `Exam created! Access code: ${quizCode}` : 'Exam created successfully',
          { duration: 5000 }
        )
      }
      onClose?.()
    } catch (err) {
      const msg =
        err?.response?.data?.error ||
        (editQuizId ? 'Failed to update exam' : 'Failed to create exam')
      toast.error(msg)
    } finally {
      setLoading(false)
    }
  }

  const modalCard = `w-full max-w-2xl rounded-[26px] border p-6 sm:p-7 backdrop-blur-2xl ${
    darkMode
      ? 'border-white/[0.14] bg-[#121217]/96 text-zinc-100 shadow-[0_28px_72px_rgba(0,0,0,0.85),inset_0_1px_0_0_rgba(255,255,255,0.14)]'
      : 'border-black/[0.08] bg-white/96 text-slate-900 shadow-[0_24px_60px_rgba(15,23,42,0.18),inset_0_1px_0_0_rgba(255,255,255,0.95)]'
  }`

  const inputClass = `w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none transition-colors ${
    darkMode
      ? 'border-white/[0.12] bg-white/[0.05] text-white placeholder:text-zinc-500 focus:border-emerald-400/50'
      : 'border-black/[0.09] bg-slate-50 text-slate-900 placeholder:text-slate-400 focus:border-sky-500'
  }`

  const labelClass = `block text-xs font-semibold mb-1.5 ${
    darkMode ? 'text-zinc-300' : 'text-slate-600'
  }`

  if (loading && editQuizId && !quiz.title) {
    return (
      <div className={modalCard}>
        <div className="flex flex-col items-center justify-center py-14 gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-emerald-400" />
          <p className={`text-sm ${darkMode ? 'text-zinc-400' : 'text-slate-600'}`}>
            Loading exam details...
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className={modalCard}>
      {/* Modal Header */}
      <div className="flex items-start justify-between gap-3 mb-5">
        <div className="flex items-center gap-3">
          <span
            className={`flex h-10 w-10 items-center justify-center rounded-2xl border ${
              darkMode
                ? 'border-emerald-400/20 bg-emerald-500/15 text-emerald-300'
                : 'border-emerald-200 bg-emerald-50 text-emerald-600'
            }`}
          >
            <FileText className="w-5 h-5" />
          </span>
          <div>
            <h2 className="text-lg sm:text-xl font-bold tracking-tight">
              {editQuizId ? 'Edit Assessment' : 'Create New Exam'}
            </h2>
            <p className={`text-xs ${darkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
              Step {step} of 2 · {step === 1 ? 'Exam Details & Limits' : `${quiz.questions.length} Question${quiz.questions.length === 1 ? '' : 's'} Ready`}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className={`p-1.5 rounded-full transition-colors ${
            darkMode ? 'text-zinc-400 hover:bg-white/[0.08] hover:text-white' : 'text-slate-500 hover:bg-slate-100'
          }`}
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Stepper */}
      <div className="grid grid-cols-2 gap-2 mb-6">
        {[
          { num: 1, title: '1. Exam Info' },
          { num: 2, title: '2. Questions' },
        ].map((item) => {
          const active = step === item.num
          const done = step > item.num
          return (
            <button
              key={item.num}
              type="button"
              onClick={() => {
                if (item.num === 2 && !quiz.title.trim()) {
                  toast.error('Enter an exam title first')
                  return
                }
                setStep(item.num)
              }}
              className={`rounded-xl border px-3 py-2 text-xs font-semibold transition-all ${
                active
                  ? darkMode
                    ? 'border-emerald-400/35 bg-emerald-500/15 text-emerald-300'
                    : 'border-emerald-300 bg-emerald-50 text-emerald-700'
                  : done
                  ? darkMode
                    ? 'border-white/[0.1] bg-white/[0.05] text-zinc-200'
                    : 'border-black/[0.08] bg-slate-100 text-slate-700'
                  : darkMode
                  ? 'border-white/[0.08] bg-white/[0.02] text-zinc-500'
                  : 'border-black/[0.06] bg-slate-50 text-slate-400'
              }`}
            >
              {item.title}
            </button>
          )
        })}
      </div>

      {step === 1 ? (
        <div className="space-y-4">
          <div>
            <label className={labelClass}>Exam Title</label>
            <input
              type="text"
              name="title"
              value={quiz.title}
              onChange={handleQuizInfoChange}
              placeholder="e.g. Data Structures Midterm"
              className={inputClass}
              autoFocus
            />
          </div>

          <div>
            <label className={labelClass}>Description / Instructions</label>
            <textarea
              name="description"
              value={quiz.description}
              onChange={handleQuizInfoChange}
              rows={3}
              placeholder="Optional instructions shown to students before starting..."
              className={`${inputClass} resize-none`}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Duration (minutes)</label>
              <input
                type="number"
                name="duration"
                value={quiz.duration}
                onChange={handleQuizInfoChange}
                min={5}
                max={240}
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>
                Max Students <span className="font-normal opacity-65">(0 = Unlimited)</span>
              </label>
              <input
                type="number"
                name="max_students"
                value={quiz.max_students}
                onChange={handleQuizInfoChange}
                min={0}
                max={9999}
                className={inputClass}
              />
            </div>
          </div>

          <p className={`text-xs ${darkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
            {quiz.max_students > 0
              ? `Up to ${quiz.max_students} students can join this assessment.`
              : 'Unlimited students can join with the generated access code.'}
          </p>

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-white/[0.08]">
            <button
              type="button"
              onClick={onClose}
              className={`rounded-full px-4 py-2 text-xs font-semibold ${
                darkMode ? 'bg-white/[0.08] text-zinc-200 hover:bg-white/[0.12]' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => setStep(2)}
              disabled={!quiz.title.trim()}
              className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-b from-[#0a84ff] to-[#0066cc] px-5 py-2 text-xs font-semibold text-white shadow-[0_6px_18px_rgba(10,132,255,0.35)] hover:brightness-110 disabled:opacity-50"
            >
              <span>Next: Add Questions</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-5 max-h-[68vh] overflow-y-auto pr-1">
          {quiz.questions.length > 0 && (
            <div className="space-y-2.5">
              <p className={`text-xs font-semibold uppercase tracking-wider ${darkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
                Added Questions ({quiz.questions.length})
              </p>
              {quiz.questions.map((q, index) => (
                <div
                  key={index}
                  className={`rounded-2xl border p-3.5 flex items-start justify-between gap-3 ${
                    editingQuestionIndex === index
                      ? 'border-sky-400/50 bg-sky-500/10'
                      : darkMode
                      ? 'border-white/[0.08] bg-white/[0.03]'
                      : 'border-black/[0.06] bg-slate-50'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold">
                      {index + 1}. {q.text}
                    </p>
                    <div className="mt-1.5 grid grid-cols-1 sm:grid-cols-2 gap-1 text-xs">
                      {q.options.map((opt, optIdx) => (
                        <span
                          key={optIdx}
                          className={`truncate ${
                            optIdx === q.correctAnswer
                              ? 'text-emerald-400 font-semibold'
                              : darkMode
                              ? 'text-zinc-400'
                              : 'text-slate-500'
                          }`}
                        >
                          {String.fromCharCode(65 + optIdx)}. {opt} {optIdx === q.correctAnswer ? '✓' : ''}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => editQuestion(index)}
                      title="Edit question"
                      className={`p-1.5 rounded-lg ${
                        darkMode ? 'text-sky-400 hover:bg-white/[0.08]' : 'text-sky-600 hover:bg-sky-50'
                      }`}
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeQuestion(index)}
                      title="Remove question"
                      className={`p-1.5 rounded-lg ${
                        darkMode ? 'text-rose-400 hover:bg-white/[0.08]' : 'text-rose-600 hover:bg-rose-50'
                      }`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Question composer */}
          <div
            className={`rounded-2xl border p-4 space-y-3 ${
              darkMode ? 'border-white/[0.09] bg-white/[0.02]' : 'border-black/[0.06] bg-slate-50/70'
            }`}
          >
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold">
                {editingQuestionIndex !== null
                  ? `Editing Question ${editingQuestionIndex + 1}`
                  : 'New Multiple-Choice Question'}
              </p>
              {editingQuestionIndex !== null && (
                <button
                  type="button"
                  onClick={cancelEditQuestion}
                  className="text-xs text-zinc-400 hover:text-white"
                >
                  Cancel edit
                </button>
              )}
            </div>

            <input
              type="text"
              value={currentQuestion.text}
              onChange={(e) => setCurrentQuestion((prev) => ({ ...prev, text: e.target.value }))}
              placeholder="Enter question prompt..."
              className={inputClass}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {currentQuestion.options.map((opt, idx) => {
                const isCorrect = idx === currentQuestion.correctAnswer
                return (
                  <div key={idx} className="flex items-center gap-1.5">
                    <input
                      type="text"
                      value={opt}
                      onChange={(e) => handleOptionChange(idx, e.target.value)}
                      placeholder={`Option ${String.fromCharCode(65 + idx)}`}
                      className={inputClass}
                    />
                    <button
                      type="button"
                      onClick={() => setCurrentQuestion((prev) => ({ ...prev, correctAnswer: idx }))}
                      title="Mark as correct answer"
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition-colors ${
                        isCorrect
                          ? 'border-emerald-400 bg-emerald-500 text-slate-950'
                          : darkMode
                          ? 'border-white/[0.1] bg-white/[0.05] text-zinc-400 hover:text-white'
                          : 'border-black/[0.08] bg-white text-slate-500 hover:text-slate-900'
                      }`}
                    >
                      <Check className="w-4 h-4" />
                    </button>
                  </div>
                )
              })}
            </div>

            <button
              type="button"
              onClick={saveQuestionToDraft}
              disabled={!currentQuestion.text.trim() || currentQuestion.options.some((o) => !o.trim())}
              className={`w-full inline-flex items-center justify-center gap-1.5 rounded-xl border py-2 text-xs font-semibold transition-colors disabled:opacity-45 ${
                darkMode
                  ? 'border-emerald-400/25 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25'
                  : 'border-emerald-300 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
              }`}
            >
              {editingQuestionIndex !== null ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
              <span>{editingQuestionIndex !== null ? 'Save Question Changes' : 'Add Question to Exam'}</span>
            </button>
          </div>

          <div className="flex items-center justify-between gap-2 pt-3 border-t border-white/[0.08]">
            <button
              type="button"
              onClick={() => setStep(1)}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold ${
                darkMode ? 'bg-white/[0.08] text-zinc-200 hover:bg-white/[0.12]' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back</span>
            </button>

            <button
              type="button"
              onClick={handleSubmit}
              disabled={(quiz.questions.length === 0 && !isDraftComplete) || loading}
              className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-b from-[#0a84ff] to-[#0066cc] px-5 py-2 text-xs font-semibold text-white shadow-[0_6px_18px_rgba(10,132,255,0.35)] hover:brightness-110 disabled:opacity-50"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{loading ? 'Saving...' : editQuizId ? 'Save Exam' : 'Publish Exam'}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
