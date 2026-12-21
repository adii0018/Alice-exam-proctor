import { useState, useEffect, useCallback, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Search,
  UserCheck,
  UserX,
  RotateCcw,
  Download,
  Eye,
  Edit2,
  Trash2,
  X,
  Mail,
  Calendar,
  Shield,
  BookOpen,
  RefreshCw,
  Copy,
  Check,
  Loader2,
  Phone,
  Building2,
} from 'lucide-react'
import toast from 'react-hot-toast'
import AdminLayout from '../../components/admin/AdminLayout'
import ConfirmModal from '../../components/admin/ConfirmModal'
import UserAvatar from '../../components/common/UserAvatar'
import { useTheme } from '../../contexts/ThemeContext'
import { useAuth } from '../../contexts/AuthContext'
import { adminAPI } from '../../utils/api'

const getRoleBadge = (role, dark) => {
  const styles = {
    student: dark
      ? 'bg-[#0a84ff]/15 text-[#64a8ff] border-[#0a84ff]/30'
      : 'bg-blue-50 text-blue-700 border-blue-200',
    teacher: dark
      ? 'bg-purple-500/15 text-purple-300 border-purple-500/30'
      : 'bg-purple-50 text-purple-700 border-purple-200',
    admin: dark
      ? 'bg-emerald-500/15 text-[#34d399] border-emerald-500/30'
      : 'bg-emerald-50 text-emerald-700 border-emerald-200',
  }
  return `border ${styles[role] || (dark ? 'bg-white/10 text-zinc-300 border-white/15' : 'bg-slate-100 text-slate-700 border-slate-200')}`
}

const UserDetailModal = ({ user, onClose, onEdit, dark }) => (
  <AnimatePresence>
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 16 }}
        className={`relative w-full max-w-md rounded-[24px] border p-6 backdrop-blur-2xl shadow-2xl ${
          dark
            ? 'border-white/[0.14] bg-[#131317]/95 text-zinc-100'
            : 'border-black/[0.08] bg-white/95 text-slate-900'
        }`}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className={`absolute top-4 right-4 flex h-8 w-8 items-center justify-center rounded-full cursor-pointer ${
            dark ? 'bg-white/[0.06] text-zinc-400 hover:text-white' : 'bg-black/[0.05] text-slate-500'
          }`}
        >
          <X className="h-4 w-4" />
        </button>

        <div className="mb-6 flex items-center gap-4">
          <UserAvatar
            user={user}
            size={60}
            showBorder
            borderColor={dark ? 'rgba(255,255,255,0.16)' : 'rgba(0,0,0,0.08)'}
            fallbackGradient="linear-gradient(135deg, #0ea5e9, #10b981)"
          />
          <div className="min-w-0">
            <h3 className={`truncate text-xl font-bold ${dark ? 'text-white' : 'text-slate-900'}`}>
              {user.name}
            </h3>
            <span className={`mt-1 inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${getRoleBadge(user.role, dark)}`}>
              {user.role}
            </span>
          </div>
        </div>

        <div className="space-y-2.5">
          {[
            { icon: Mail, label: 'Email', value: user.email },
            { icon: Shield, label: 'Status', value: user.status || 'active' },
            { icon: Building2, label: 'Department', value: user.department || 'Not set' },
            { icon: Phone, label: 'Phone', value: user.phone || 'Not set' },
            {
              icon: Calendar,
              label: 'Joined',
              value: user.created_at ? new Date(user.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : 'N/A',
            },
            {
              icon: BookOpen,
              label: user.role === 'teacher' ? 'Quizzes Created' : 'Exams Taken',
              value: user.role === 'teacher' ? user.quizzes_created ?? 0 : user.exams_taken ?? 0,
            },
          ].map(({ icon: Icon, label, value }) => (
            <div
              key={label}
              className={`flex items-center gap-3 rounded-2xl border px-3.5 py-2.5 ${
                dark ? 'border-white/[0.08] bg-white/[0.03]' : 'border-black/[0.06] bg-slate-50/80'
              }`}
            >
              <Icon className={`h-4 w-4 shrink-0 ${dark ? 'text-zinc-400' : 'text-slate-500'}`} />
              <span className={`w-28 shrink-0 text-xs ${dark ? 'text-zinc-400' : 'text-slate-500'}`}>{label}</span>
              <span className={`truncate text-xs sm:text-sm font-medium ${dark ? 'text-zinc-100' : 'text-slate-900'}`}>
                {String(value)}
              </span>
            </div>
          ))}
        </div>

        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={() => {
              onClose()
              onEdit(user)
            }}
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-b from-[#0a84ff] to-[#0066cc] px-4 py-2 text-xs font-semibold text-white shadow-md hover:brightness-110 cursor-pointer"
          >
            <Edit2 className="h-3.5 w-3.5" />
            <span>Edit Account</span>
          </button>
        </div>
      </motion.div>
    </div>
  </AnimatePresence>
)

const EditUserModal = ({ user, isSelf, onClose, onSaved, dark }) => {
  const [form, setForm] = useState({
    name: user.name || '',
    email: user.email || '',
    role: user.role || 'student',
    status: user.status || 'active',
    department: user.department || '',
    phone: user.phone || '',
    password: '',
  })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const set = (k, v) => {
    setForm((p) => ({ ...p, [k]: v }))
    setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.name.trim()) {
      setError('Name is required')
      return
    }
    if (!form.email.trim() || !form.email.includes('@')) {
      setError('Valid email is required')
      return
    }
    if (form.password && form.password.length < 6) {
      setError('New password must be at least 6 characters')
      return
    }

    setSaving(true)
    setError('')
    try {
      const payload = {
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        role: form.role,
        status: form.status,
        department: form.department.trim(),
        phone: form.phone.trim(),
      }
      if (form.password) payload.password = form.password

      const res = await adminAPI.updateUser(user._id, payload)
      toast.success('User updated in database!')
      onSaved(res.data.user)
    } catch (err) {
      const msg = err.response?.data?.error || 'Failed to update user'
      setError(msg)
      toast.error(msg)
    } finally {
      setSaving(false)
    }
  }

  const inputCls = `w-full rounded-xl border px-3.5 py-2 text-sm outline-none transition-colors ${
    dark
      ? 'border-white/[0.12] bg-white/[0.04] text-white placeholder:text-zinc-500 focus:border-[#0a84ff]'
      : 'border-black/[0.1] bg-white text-slate-900 placeholder:text-slate-400 focus:border-[#0a84ff]'
  }`

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={saving ? undefined : onClose}
          className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        />
        <motion.form
          onSubmit={handleSubmit}
          initial={{ opacity: 0, scale: 0.95, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 16 }}
          className={`relative w-full max-w-lg rounded-[24px] border p-6 backdrop-blur-2xl shadow-2xl max-h-[90vh] overflow-y-auto ${
            dark
              ? 'border-white/[0.14] bg-[#131317]/95 text-zinc-100'
              : 'border-black/[0.08] bg-white/95 text-slate-900'
          }`}
        >
          <button
            type="button"
            disabled={saving}
            onClick={onClose}
            aria-label="Close"
            className={`absolute top-4 right-4 flex h-8 w-8 items-center justify-center rounded-full cursor-pointer ${
              dark ? 'bg-white/[0.06] text-zinc-400 hover:text-white' : 'bg-black/[0.05] text-slate-500'
            }`}
          >
            <X className="h-4 w-4" />
          </button>

          <h3 className={`text-lg font-bold ${dark ? 'text-white' : 'text-slate-900'}`}>
            Edit User Account
          </h3>
          <p className={`mt-0.5 text-xs ${dark ? 'text-zinc-400' : 'text-slate-500'}`}>
            Changes apply immediately to MongoDB
          </p>

          <div className="mt-5 space-y-3.5">
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div>
                <label className={`mb-1 block text-xs font-semibold ${dark ? 'text-zinc-300' : 'text-slate-700'}`}>
                  Full Name
                </label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => set('name', e.target.value)}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={`mb-1 block text-xs font-semibold ${dark ? 'text-zinc-300' : 'text-slate-700'}`}>
                  Email Address
                </label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => set('email', e.target.value)}
                  className={inputCls}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div>
                <label className={`mb-1 block text-xs font-semibold ${dark ? 'text-zinc-300' : 'text-slate-700'}`}>
                  Role
                </label>
                <select
                  value={form.role}
                  disabled={isSelf}
                  onChange={(e) => set('role', e.target.value)}
                  className={`${inputCls} ${isSelf ? 'opacity-60 cursor-not-allowed' : ''}`}
                >
                  <option value="student">Student</option>
                  <option value="teacher">Teacher</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
              <div>
                <label className={`mb-1 block text-xs font-semibold ${dark ? 'text-zinc-300' : 'text-slate-700'}`}>
                  Account Status
                </label>
                <select
                  value={form.status}
                  disabled={isSelf}
                  onChange={(e) => set('status', e.target.value)}
                  className={`${inputCls} ${isSelf ? 'opacity-60 cursor-not-allowed' : ''}`}
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div>
                <label className={`mb-1 block text-xs font-semibold ${dark ? 'text-zinc-300' : 'text-slate-700'}`}>
                  Department
                </label>
                <input
                  type="text"
                  placeholder="Optional"
                  value={form.department}
                  onChange={(e) => set('department', e.target.value)}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={`mb-1 block text-xs font-semibold ${dark ? 'text-zinc-300' : 'text-slate-700'}`}>
                  Phone
                </label>
                <input
                  type="text"
                  placeholder="Optional"
                  value={form.phone}
                  onChange={(e) => set('phone', e.target.value)}
                  className={inputCls}
                />
              </div>
            </div>

            <div>
              <label className={`mb-1 block text-xs font-semibold ${dark ? 'text-zinc-300' : 'text-slate-700'}`}>
                New Password (leave blank to keep current)
              </label>
              <input
                type="password"
                placeholder="Min 6 characters"
                value={form.password}
                onChange={(e) => set('password', e.target.value)}
                className={inputCls}
              />
            </div>

            {error && (
              <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-400">
                {error}
              </div>
            )}
          </div>

          <div className="mt-6 flex items-center gap-3">
            <button
              type="button"
              disabled={saving}
              onClick={onClose}
              className={`flex-1 rounded-full border py-2.5 text-xs sm:text-sm font-semibold cursor-pointer ${
                dark
                  ? 'border-white/[0.12] bg-white/[0.05] text-zinc-200 hover:bg-white/[0.1]'
                  : 'border-black/[0.08] bg-black/[0.04] text-slate-700 hover:bg-black/[0.08]'
              }`}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex flex-1 items-center justify-center gap-2 rounded-full bg-gradient-to-b from-[#0a84ff] to-[#0066cc] py-2.5 text-xs sm:text-sm font-semibold text-white shadow-md hover:brightness-110 cursor-pointer disabled:opacity-60"
            >
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>{saving ? 'Saving...' : 'Save Changes'}</span>
            </button>
          </div>
        </motion.form>
      </div>
    </AnimatePresence>
  )
}

const TempPasswordModal = ({ info, onClose, dark }) => {
  const [copied, setCopied] = useState(false)
  const copy = () => {
    navigator.clipboard?.writeText(info.password)
    setCopied(true)
    toast.success('Temporary password copied!')
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        />
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 16 }}
          className={`relative w-full max-w-md rounded-[24px] border p-6 backdrop-blur-2xl shadow-2xl ${
            dark
              ? 'border-white/[0.14] bg-[#131317]/95 text-zinc-100'
              : 'border-black/[0.08] bg-white/95 text-slate-900'
          }`}
        >
          <h3 className={`text-lg font-bold ${dark ? 'text-white' : 'text-slate-900'}`}>
            Password Reset Complete
          </h3>
          <p className={`mt-1 text-xs ${dark ? 'text-zinc-400' : 'text-slate-500'}`}>
            Share this temporary password with <span className="font-semibold">{info.email}</span>:
          </p>

          <div
            className={`mt-4 flex items-center justify-between rounded-2xl border px-4 py-3 font-mono text-sm font-bold ${
              dark ? 'border-white/[0.12] bg-black/40 text-[#34d399]' : 'border-black/[0.08] bg-slate-100 text-emerald-700'
            }`}
          >
            <span>{info.password}</span>
            <button
              type="button"
              onClick={copy}
              className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-2.5 py-1 text-xs font-sans font-semibold hover:bg-white/20 cursor-pointer"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="mt-5 w-full rounded-full bg-gradient-to-b from-[#0a84ff] to-[#0066cc] py-2.5 text-sm font-semibold text-white cursor-pointer"
          >
            Done
          </button>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}

const UsersManagement = () => {
  const { darkMode } = useTheme()
  const { user: currentUser } = useAuth()

  const [users, setUsers] = useState([])
  const [searchQuery, setSearch] = useState('')
  const [roleFilter, setRole] = useState('all')
  const [statusFilter, setStatus] = useState('all')
  const [selectedUser, setSelected] = useState(null)
  const [confirmState, setConfirmState] = useState(null) // { user, action }
  const [showDetail, setDetail] = useState(false)
  const [showEdit, setEdit] = useState(false)
  const [tempPwInfo, setTempPwInfo] = useState(null)
  const [loading, setLoading] = useState(true)
  const [mutating, setMutating] = useState(false)
  const [error, setError] = useState('')

  const fetchUsers = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const res = await adminAPI.getUsers()
      setUsers(res.data?.users || [])
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load users from MongoDB')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchUsers()
  }, [fetchUsers])

  const filteredUsers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return users.filter((u) => {
      if (q && !u.name?.toLowerCase().includes(q) && !u.email?.toLowerCase().includes(q)) return false
      if (roleFilter !== 'all' && u.role !== roleFilter) return false
      if (statusFilter !== 'all' && (u.status || 'active') !== statusFilter) return false
      return true
    })
  }, [users, searchQuery, roleFilter, statusFilter])

  const handleConfirmAction = async () => {
    if (!confirmState) return
    const { user, action } = confirmState
    setMutating(true)
    try {
      if (action === 'delete') {
        await adminAPI.deleteUser(user._id)
        setUsers((prev) => prev.filter((u) => u._id !== user._id))
        toast.success(`${user.name} deleted from database`)
      } else if (action === 'toggle-status') {
        const nextAction = (user.status || 'active') === 'active' ? 'deactivate' : 'activate'
        const res = await adminAPI.userAction(user._id, nextAction)
        const nextStatus = res.data?.status || (nextAction === 'activate' ? 'active' : 'inactive')
        setUsers((prev) => prev.map((u) => (u._id === user._id ? { ...u, status: nextStatus } : u)))
        toast.success(`${user.name} is now ${nextStatus}`)
      } else if (action === 'reset-password') {
        const res = await adminAPI.userAction(user._id, 'reset-password')
        setTempPwInfo({ email: user.email, password: res.data?.temp_password })
      }
      setConfirmState(null)
    } catch (err) {
      toast.error(err.response?.data?.error || 'Operation failed')
    } finally {
      setMutating(false)
    }
  }

  const exportUsers = () => {
    const rows = [
      ['Name', 'Email', 'Role', 'Status', 'Joined'],
      ...filteredUsers.map((u) => [
        `"${(u.name || '').replace(/"/g, '""')}"`,
        u.email,
        u.role,
        u.status || 'active',
        u.created_at ? new Date(u.created_at).toLocaleDateString() : 'N/A',
      ]),
    ]
    const csv = rows.map((r) => r.join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `alice-users-${Date.now()}.csv`
    a.click()
    URL.revokeObjectURL(url)
    toast.success(`Exported ${filteredUsers.length} users`)
  }

  const cardSurface = darkMode
    ? 'border-white/[0.12] bg-gradient-to-b from-[#17171b]/90 to-[#0a0a0c]/95 shadow-[0_18px_42px_rgba(0,0,0,0.68),inset_0_1px_0_0_rgba(255,255,255,0.13)]'
    : 'border-black/[0.06] bg-white/80 shadow-[0_12px_32px_rgba(15,23,42,0.05),inset_0_1px_0_0_rgba(255,255,255,0.9)]'

  const controlCls = `rounded-xl border px-3.5 py-2 text-sm outline-none transition-colors ${
    darkMode
      ? 'border-white/[0.1] bg-white/[0.04] text-zinc-100 placeholder:text-zinc-500 focus:border-[#0a84ff]'
      : 'border-black/[0.08] bg-white text-slate-900 placeholder:text-slate-400 focus:border-[#0a84ff]'
  }`

  return (
    <AdminLayout title="Users">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className={`text-2xl sm:text-3xl font-bold tracking-tight ${darkMode ? 'text-white' : 'text-slate-900'}`}>
              User Management
            </h1>
            <p className={`mt-1 text-sm ${darkMode ? 'text-zinc-400' : 'text-slate-600'}`}>
              Real accounts synced with MongoDB — edit, deactivate, or delete any user
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={fetchUsers}
              disabled={loading}
              className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs sm:text-sm font-semibold cursor-pointer ${
                darkMode
                  ? 'border-white/[0.12] bg-white/[0.05] text-zinc-200 hover:bg-white/[0.1]'
                  : 'border-black/[0.08] bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
            <button
              type="button"
              onClick={exportUsers}
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-b from-[#0a84ff] to-[#0066cc] px-4 py-2 text-xs sm:text-sm font-semibold text-white shadow-md hover:brightness-110 cursor-pointer"
            >
              <Download className="h-4 w-4" />
              <span>Export ({filteredUsers.length})</span>
            </button>
          </div>
        </div>

        {/* Error Banner */}
        {error && (
          <div
            className={`flex items-center justify-between gap-4 rounded-2xl border px-4 py-3 text-sm ${
              darkMode ? 'border-red-500/30 bg-red-500/10 text-red-300' : 'border-red-200 bg-red-50 text-red-700'
            }`}
          >
            <span>{error}</span>
            <button type="button" onClick={fetchUsers} className="text-xs font-semibold underline cursor-pointer">
              Retry
            </button>
          </div>
        )}

        {/* Stats Strip */}
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {[
            { label: 'Total Users', value: users.length, color: darkMode ? '#ffffff' : '#0f172a' },
            { label: 'Students', value: users.filter((u) => u.role === 'student').length, color: '#0a84ff' },
            { label: 'Teachers', value: users.filter((u) => u.role === 'teacher').length, color: '#a855f7' },
            { label: 'Active', value: users.filter((u) => (u.status || 'active') === 'active').length, color: '#30d158' },
          ].map((s) => (
            <div key={s.label} className={`rounded-[22px] border p-4 text-center backdrop-blur-2xl ${cardSurface}`}>
              <div className="text-2xl font-bold tabular-nums" style={{ color: s.color }}>
                {loading ? '—' : s.value}
              </div>
              <div className={`mt-1 text-[11px] font-semibold uppercase tracking-wider ${darkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
                {s.label}
              </div>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className={`rounded-[22px] border p-4 backdrop-blur-2xl ${cardSurface}`}>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
            <div className="relative md:col-span-2">
              <Search className={`pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 ${darkMode ? 'text-zinc-400' : 'text-slate-400'}`} />
              <input
                type="text"
                placeholder="Search by name or email..."
                value={searchQuery}
                onChange={(e) => setSearch(e.target.value)}
                className={`${controlCls} w-full pl-10`}
              />
            </div>
            <select value={roleFilter} onChange={(e) => setRole(e.target.value)} className={controlCls}>
              <option value="all">All Roles</option>
              <option value="student">Students</option>
              <option value="teacher">Teachers</option>
              <option value="admin">Admins</option>
            </select>
            <select value={statusFilter} onChange={(e) => setStatus(e.target.value)} className={controlCls}>
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
        </div>

        {/* Users Table */}
        <div className={`overflow-hidden rounded-[24px] border backdrop-blur-2xl ${cardSurface}`}>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className={`border-b ${darkMode ? 'border-white/[0.08] bg-white/[0.03]' : 'border-black/[0.06] bg-slate-50/70'}`}>
                <tr>
                  {['User', 'Role', 'Status', 'Activity', 'Joined', 'Actions'].map((h, i) => (
                    <th
                      key={h}
                      className={`px-5 py-3.5 text-[11px] font-semibold uppercase tracking-wider ${
                        darkMode ? 'text-zinc-400' : 'text-slate-500'
                      } ${i === 5 ? 'text-right' : 'text-left'}`}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className={`divide-y ${darkMode ? 'divide-white/[0.06]' : 'divide-black/[0.05]'}`}>
                {loading ? (
                  [...Array(5)].map((_, i) => (
                    <tr key={i}>
                      <td colSpan={6} className="px-5 py-4">
                        <div className={`h-5 animate-pulse rounded-lg ${darkMode ? 'bg-white/[0.06]' : 'bg-slate-200'}`} />
                      </td>
                    </tr>
                  ))
                ) : (
                  filteredUsers.map((u) => {
                    const isSelf = String(u._id) === String(currentUser?._id || currentUser?.id)
                    const active = (u.status || 'active') === 'active'
                    return (
                      <tr
                        key={u._id}
                        className={`transition-colors ${darkMode ? 'hover:bg-white/[0.03]' : 'hover:bg-black/[0.02]'}`}
                      >
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-3">
                            <UserAvatar
                              user={u}
                              size={36}
                              showBorder
                              borderColor={darkMode ? 'rgba(255,255,255,0.14)' : 'rgba(0,0,0,0.08)'}
                              fallbackGradient="linear-gradient(135deg, #0ea5e9, #10b981)"
                            />
                            <div className="min-w-0">
                              <p className={`truncate text-sm font-semibold ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                                {u.name} {isSelf && <span className="text-[11px] font-normal text-[#34d399]">(You)</span>}
                              </p>
                              <p className={`truncate text-xs ${darkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
                                {u.email}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-3.5">
                          <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${getRoleBadge(u.role, darkMode)}`}>
                            {u.role}
                          </span>
                        </td>
                        <td className="px-5 py-3.5">
                          <span className={`inline-flex items-center gap-1.5 text-xs font-semibold capitalize ${active ? 'text-[#30d158]' : 'text-zinc-400'}`}>
                            <span className={`h-1.5 w-1.5 rounded-full ${active ? 'bg-[#30d158]' : 'bg-zinc-500'}`} />
                            {active ? 'active' : 'inactive'}
                          </span>
                        </td>
                        <td className={`px-5 py-3.5 text-xs ${darkMode ? 'text-zinc-400' : 'text-slate-600'}`}>
                          {u.role === 'teacher'
                            ? `${u.quizzes_created ?? 0} exams`
                            : `${u.exams_taken ?? 0} attempts`}
                        </td>
                        <td className={`px-5 py-3.5 text-xs ${darkMode ? 'text-zinc-400' : 'text-slate-600'}`}>
                          {u.created_at ? new Date(u.created_at).toLocaleDateString('en-IN') : 'N/A'}
                        </td>
                        <td className="px-5 py-3.5">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              type="button"
                              onClick={() => {
                                setSelected(u)
                                setDetail(true)
                              }}
                              title="View details"
                              className={`rounded-lg p-2 transition-colors cursor-pointer ${
                                darkMode ? 'text-zinc-400 hover:bg-white/[0.08] hover:text-white' : 'text-slate-500 hover:bg-black/[0.05] hover:text-slate-900'
                              }`}
                            >
                              <Eye className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setSelected(u)
                                setEdit(true)
                              }}
                              title="Edit user"
                              className={`rounded-lg p-2 transition-colors cursor-pointer ${
                                darkMode ? 'text-[#64a8ff] hover:bg-[#0a84ff]/15' : 'text-blue-600 hover:bg-blue-50'
                              }`}
                            >
                              <Edit2 className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              disabled={isSelf}
                              onClick={() => setConfirmState({ user: u, action: 'toggle-status' })}
                              title={isSelf ? 'Cannot deactivate yourself' : active ? 'Deactivate user' : 'Activate user'}
                              className={`rounded-lg p-2 transition-colors cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed ${
                                active
                                  ? 'text-amber-400 hover:bg-amber-500/15'
                                  : 'text-[#30d158] hover:bg-emerald-500/15'
                              }`}
                            >
                              {active ? <UserX className="h-4 w-4" /> : <UserCheck className="h-4 w-4" />}
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmState({ user: u, action: 'reset-password' })}
                              title="Reset password"
                              className={`rounded-lg p-2 transition-colors cursor-pointer ${
                                darkMode ? 'text-zinc-300 hover:bg-white/[0.08]' : 'text-slate-600 hover:bg-black/[0.05]'
                              }`}
                            >
                              <RotateCcw className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              disabled={isSelf}
                              onClick={() => setConfirmState({ user: u, action: 'delete' })}
                              title={isSelf ? 'Cannot delete your own account' : 'Delete user permanently'}
                              className="rounded-lg p-2 text-red-400 hover:bg-red-500/15 transition-colors cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>

          {!loading && filteredUsers.length === 0 && (
            <div className="py-14 text-center">
              <p className={`text-sm font-semibold ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                No matching users found
              </p>
              <p className={`mt-1 text-xs ${darkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
                Try clearing your search or role filters.
              </p>
            </div>
          )}
        </div>
      </div>

      {showDetail && selectedUser && (
        <UserDetailModal
          user={selectedUser}
          dark={darkMode}
          onClose={() => setDetail(false)}
          onEdit={(u) => {
            setSelected(u)
            setEdit(true)
          }}
        />
      )}

      {showEdit && selectedUser && (
        <EditUserModal
          user={selectedUser}
          isSelf={String(selectedUser._id) === String(currentUser?._id || currentUser?.id)}
          dark={darkMode}
          onClose={() => setEdit(false)}
          onSaved={(updatedUser) => {
            setUsers((prev) => prev.map((u) => (u._id === updatedUser._id ? updatedUser : u)))
            setEdit(false)
          }}
        />
      )}

      {tempPwInfo && (
        <TempPasswordModal info={tempPwInfo} dark={darkMode} onClose={() => setTempPwInfo(null)} />
      )}

      {confirmState && (
        <ConfirmModal
          title={
            confirmState.action === 'delete'
              ? 'Delete User Account'
              : confirmState.action === 'reset-password'
              ? 'Reset User Password'
              : (confirmState.user.status || 'active') === 'active'
              ? 'Deactivate User'
              : 'Activate User'
          }
          message={
            confirmState.action === 'delete'
              ? `Permanently delete ${confirmState.user.name} (${confirmState.user.email}) and their student activity from MongoDB? This cannot be undone.`
              : confirmState.action === 'reset-password'
              ? `Generate a new temporary password for ${confirmState.user.name} (${confirmState.user.email})?`
              : `Are you sure you want to ${(confirmState.user.status || 'active') === 'active' ? 'deactivate' : 'activate'} ${confirmState.user.name}?`
          }
          confirmText={confirmState.action === 'delete' ? 'Delete Permanently' : 'Confirm'}
          type={confirmState.action === 'delete' || (confirmState.action === 'toggle-status' && (confirmState.user.status || 'active') === 'active') ? 'danger' : 'primary'}
          loading={mutating}
          onConfirm={handleConfirmAction}
          onCancel={() => setConfirmState(null)}
        />
      )}
    </AdminLayout>
  )
}

export default UsersManagement
