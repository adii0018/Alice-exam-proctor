import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Plus, Search } from 'lucide-react'
import toast from 'react-hot-toast'
import { useTheme } from '../../contexts/ThemeContext'
import { quizAPI } from '../../utils/api'
import TeacherLayout from '../../components/teacher/TeacherLayout'
import ExamTable from '../../components/teacher/ExamTable'
import QuizCreator from '../../components/teacher/QuizCreator'

export default function TeacherExams() {
  const { darkMode } = useTheme()
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()

  const [quizzes, setQuizzes] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [showCreator, setShowCreator] = useState(false)
  const [editingQuizId, setEditingQuizId] = useState(null)

  const loadQuizzes = useCallback(async () => {
    try {
      setLoading(true)
      const res = await quizAPI.getAll()
      setQuizzes(Array.isArray(res.data) ? res.data : [])
    } catch {
      toast.error('Failed to load exams')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadQuizzes()
  }, [loadQuizzes])

  useEffect(() => {
    const createParam = searchParams.get('create')
    const editParam = searchParams.get('edit')
    if (createParam === '1') {
      setEditingQuizId(null)
      setShowCreator(true)
    } else if (editParam) {
      setEditingQuizId(editParam)
      setShowCreator(true)
    }
  }, [searchParams])

  const closeCreator = () => {
    setShowCreator(false)
    setEditingQuizId(null)
    if (searchParams.has('create') || searchParams.has('edit')) {
      setSearchParams({}, { replace: true })
    }
    loadQuizzes()
  }

  const filteredQuizzes = useMemo(() => {
    const q = search.trim().toLowerCase()
    return quizzes
      .filter((exam) => {
        const isActive = exam.is_active !== false
        if (statusFilter === 'active' && !isActive) return false
        if (statusFilter === 'inactive' && isActive) return false
        if (!q) return true
        return (
          exam.title?.toLowerCase().includes(q) ||
          exam.code?.toLowerCase().includes(q) ||
          exam.description?.toLowerCase().includes(q)
        )
      })
      .sort((a, b) => {
        const da = new Date(a.created_at || a.createdAt || 0).getTime()
        const db = new Date(b.created_at || b.createdAt || 0).getTime()
        return db - da
      })
  }, [quizzes, search, statusFilter])

  const handleExamAction = async (action, exam) => {
    if (action === 'create') {
      setEditingQuizId(null)
      setShowCreator(true)
      return
    }
    if (action === 'edit' && exam) {
      setEditingQuizId(exam.id)
      setShowCreator(true)
      return
    }
    if (action === 'results' && exam) {
      navigate(`/teacher/results?exam=${exam.id}`)
      return
    }
    if (action === 'toggle' && exam) {
      try {
        await quizAPI.toggleActive(exam.id)
        toast.success(exam.is_active !== false ? 'Exam paused' : 'Exam activated')
        loadQuizzes()
      } catch {
        toast.error('Failed to update exam status')
      }
      return
    }
    if (action === 'delete' && exam) {
      try {
        await quizAPI.delete(exam.id)
        toast.success('Exam deleted')
        loadQuizzes()
      } catch {
        toast.error('Failed to delete exam')
      }
    }
  }

  return (
    <TeacherLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className={`text-2xl sm:text-3xl font-bold tracking-tight ${darkMode ? 'text-white' : 'text-slate-900'}`}>
              Manage Exams
            </h1>
            <p className={`mt-1 text-sm ${darkMode ? 'text-zinc-400' : 'text-slate-600'}`}>
              Create proctored assessments, copy access codes, and control active windows.
            </p>
          </div>

          <button
            type="button"
            onClick={() => handleExamAction('create')}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-b from-[#0a84ff] to-[#0066cc] px-5 py-2.5 text-sm font-semibold text-white shadow-[0_6px_20px_rgba(10,132,255,0.35),inset_0_1px_0_rgba(255,255,255,0.25)] hover:brightness-110 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Create Exam</span>
          </button>
        </div>

        <div
          className={`flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between rounded-[22px] border p-4 backdrop-blur-2xl ${
            darkMode
              ? 'border-white/[0.1] bg-[#111115]/85'
              : 'crystal-card-light'
          }`}
        >
          <div className="relative flex-1">
            <Search
              className={`absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 ${
                darkMode ? 'text-zinc-500' : 'text-slate-400'
              }`}
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search exams by title, code, or description..."
              className={`w-full rounded-xl border pl-10 pr-4 py-2.5 text-sm outline-none transition-colors ${
                darkMode
                  ? 'border-white/[0.1] bg-white/[0.05] text-white placeholder:text-zinc-500 focus:border-emerald-400/40'
                  : 'border-black/[0.08] bg-slate-50 text-slate-900 placeholder:text-slate-400 focus:border-sky-400'
              }`}
            />
          </div>

          <div className="flex items-center gap-1.5">
            {['all', 'active', 'inactive'].map((status) => {
              const active = statusFilter === status
              return (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  className={`rounded-full px-4 py-2 text-xs font-semibold capitalize transition-all ${
                    active
                      ? 'bg-emerald-500 text-slate-950 shadow-sm'
                      : darkMode
                      ? 'bg-white/[0.06] text-zinc-400 hover:text-white'
                      : 'bg-slate-100 text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {status}
                </button>
              )
            })}
          </div>
        </div>

        <ExamTable exams={filteredQuizzes} loading={loading} onAction={handleExamAction} />
      </div>

      {showCreator && (
        <div
          onClick={closeCreator}
          className="fixed inset-0 z-50 flex items-start sm:items-center justify-center overflow-y-auto p-4 bg-black/65 backdrop-blur-md"
        >
          <div onClick={(e) => e.stopPropagation()} className="w-full max-w-2xl my-auto">
            <QuizCreator onClose={closeCreator} editQuizId={editingQuizId} />
          </div>
        </div>
      )}
    </TeacherLayout>
  )
}
