import { useState, useEffect, useCallback, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Search,
  Plus,
  Edit2,
  Trash2,
  Eye,
  X,
  Save,
  RefreshCw,
  ExternalLink,
  Star,
  Globe,
  FileText,
  Loader2,
} from 'lucide-react'
import toast from 'react-hot-toast'
import AdminLayout from '../../components/admin/AdminLayout'
import ConfirmModal from '../../components/admin/ConfirmModal'
import { useTheme } from '../../contexts/ThemeContext'
import { useAuth } from '../../contexts/AuthContext'
import { adminAPI } from '../../utils/api'

const CATEGORIES = ['Product Updates', 'Engineering', 'Security', 'Tutorials']

const EMPTY_BLOG = {
  title: '',
  summary: '',
  category: 'Product Updates',
  author: 'Admin',
  status: 'published',
  image: '',
  featured: false,
  content: '',
}

const BlogManagement = () => {
  const { darkMode } = useTheme()
  const { user } = useAuth()

  const [blogs, setBlogs] = useState([])
  const [searchQuery, setSearch] = useState('')
  const [statusFilter, setStatus] = useState('all')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [selectedBlog, setSelected] = useState(null)
  const [showDelete, setDelete] = useState(false)
  const [showView, setView] = useState(false)
  const [showEdit, setEdit] = useState(false)
  const [isNew, setIsNew] = useState(false)
  const [form, setForm] = useState(EMPTY_BLOG)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [mutating, setMutating] = useState(false)
  const [error, setError] = useState('')

  const fetchBlogs = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const res = await adminAPI.getBlogs()
      setBlogs(res.data?.blogs || [])
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load blogs from MongoDB')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchBlogs()
  }, [fetchBlogs])

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return blogs.filter((b) => {
      if (
        q &&
        !b.title?.toLowerCase().includes(q) &&
        !b.author?.toLowerCase().includes(q) &&
        !b.summary?.toLowerCase().includes(q)
      ) {
        return false
      }
      if (statusFilter !== 'all' && b.status !== statusFilter) return false
      if (categoryFilter !== 'all' && b.category !== categoryFilter) return false
      return true
    })
  }, [blogs, searchQuery, statusFilter, categoryFilter])

  const openCreate = () => {
    setSelected(null)
    setForm({ ...EMPTY_BLOG, author: user?.name || 'Admin' })
    setIsNew(true)
    setEdit(true)
  }

  const openEdit = (b) => {
    setSelected(b)
    setForm({
      title: b.title || '',
      summary: b.summary || '',
      category: b.category || 'Product Updates',
      author: b.author || user?.name || 'Admin',
      status: b.status || 'draft',
      image: b.image || '',
      featured: Boolean(b.featured),
      content: b.content || '',
    })
    setIsNew(false)
    setEdit(true)
  }

  const handleSave = async (e) => {
    e.preventDefault()
    if (!form.title.trim() || !form.content.trim()) {
      toast.error('Title and content are required')
      return
    }
    setSaving(true)
    try {
      const payload = {
        title: form.title.trim(),
        summary: form.summary.trim(),
        category: form.category,
        author: form.author.trim() || 'Admin',
        status: form.status,
        image: form.image.trim(),
        featured: Boolean(form.featured),
        content: form.content.trim(),
      }
      if (isNew) {
        const res = await adminAPI.createBlog(payload)
        const created = res.data.blog
        setBlogs((prev) => {
          const base = created.featured ? prev.map((b) => ({ ...b, featured: false })) : prev
          return [created, ...base]
        })
        toast.success(created.status === 'published' ? 'Published to main Blog page!' : 'Saved as draft')
      } else {
        const res = await adminAPI.updateBlog(selectedBlog._id, payload)
        const updated = res.data.blog
        setBlogs((prev) =>
          prev.map((b) => {
            if (b._id === updated._id) return updated
            return updated.featured ? { ...b, featured: false } : b
          })
        )
        toast.success('Blog updated in database!')
      }
      setEdit(false)
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to save blog post')
    } finally {
      setSaving(false)
    }
  }

  const handleQuickStatusToggle = async (blog) => {
    const nextStatus = blog.status === 'published' ? 'draft' : 'published'
    try {
      const res = await adminAPI.updateBlog(blog._id, { status: nextStatus })
      setBlogs((prev) => prev.map((b) => (b._id === blog._id ? res.data.blog : b)))
      toast.success(nextStatus === 'published' ? 'Post published to /blog!' : 'Moved to drafts')
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to update status')
    }
  }

  const handleDelete = async () => {
    if (!selectedBlog) return
    setMutating(true)
    try {
      await adminAPI.deleteBlog(selectedBlog._id)
      setBlogs((prev) => prev.filter((b) => b._id !== selectedBlog._id))
      toast.success(`"${selectedBlog.title}" deleted permanently`)
      setDelete(false)
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to delete blog')
    } finally {
      setMutating(false)
    }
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
    <AdminLayout title="Blogs">
      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className={`text-2xl sm:text-3xl font-bold tracking-tight ${darkMode ? 'text-white' : 'text-slate-900'}`}>
              Blog Management
            </h1>
            <p className={`mt-1 text-sm ${darkMode ? 'text-zinc-400' : 'text-slate-600'}`}>
              Published posts appear live on the main <code className="text-[#34d399]">/blog</code> page
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href="/blog"
              target="_blank"
              rel="noreferrer"
              className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs sm:text-sm font-semibold no-underline transition-colors ${
                darkMode
                  ? 'border-white/[0.12] bg-white/[0.05] text-zinc-200 hover:bg-white/[0.1]'
                  : 'border-black/[0.08] bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span>View Live Blog</span>
            </a>
            <button
              type="button"
              onClick={fetchBlogs}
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
              onClick={openCreate}
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-b from-[#0a84ff] to-[#0066cc] px-4 py-2 text-xs sm:text-sm font-semibold text-white shadow-md hover:brightness-110 cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>Create Post</span>
            </button>
          </div>
        </div>

        {error && (
          <div className={`flex items-center justify-between rounded-2xl border px-4 py-3 text-sm ${darkMode ? 'border-red-500/30 bg-red-500/10 text-red-300' : 'border-red-200 bg-red-50 text-red-700'}`}>
            <span>{error}</span>
            <button type="button" onClick={fetchBlogs} className="text-xs font-semibold underline cursor-pointer">
              Retry
            </button>
          </div>
        )}

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {[
            { label: 'Total Posts', value: blogs.length, color: darkMode ? '#ffffff' : '#0f172a' },
            { label: 'Published Live', value: blogs.filter((b) => b.status === 'published').length, color: '#30d158' },
            { label: 'Drafts', value: blogs.filter((b) => b.status === 'draft').length, color: '#f59e0b' },
            { label: 'Total Views', value: blogs.reduce((acc, b) => acc + (b.views || 0), 0), color: '#0a84ff' },
          ].map((s) => (
            <div key={s.label} className={`rounded-[22px] border p-4 text-center backdrop-blur-2xl ${cardSurface}`}>
              <div className="text-2xl font-bold tabular-nums" style={{ color: s.color }}>
                {loading ? '—' : s.value.toLocaleString()}
              </div>
              <div className={`mt-1 text-[11px] font-semibold uppercase tracking-wider ${darkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
                {s.label}
              </div>
            </div>
          ))}
        </div>

        <div className={`rounded-[22px] border p-4 backdrop-blur-2xl ${cardSurface}`}>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
            <div className="relative md:col-span-2">
              <Search className={`pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 ${darkMode ? 'text-zinc-400' : 'text-slate-400'}`} />
              <input
                type="text"
                placeholder="Search by title, summary, or author..."
                value={searchQuery}
                onChange={(e) => setSearch(e.target.value)}
                className={`${controlCls} w-full pl-10`}
              />
            </div>
            <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} className={controlCls}>
              <option value="all">All Categories</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <select value={statusFilter} onChange={(e) => setStatus(e.target.value)} className={controlCls}>
              <option value="all">All Status</option>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
            </select>
          </div>
        </div>

        <div className={`overflow-hidden rounded-[24px] border backdrop-blur-2xl ${cardSurface}`}>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className={`border-b ${darkMode ? 'border-white/[0.08] bg-white/[0.03]' : 'border-black/[0.06] bg-slate-50/70'}`}>
                <tr>
                  {['Post', 'Category', 'Status', 'Views', 'Updated', 'Actions'].map((h, i) => (
                    <th key={h} className={`px-5 py-3.5 text-[11px] font-semibold uppercase tracking-wider ${darkMode ? 'text-zinc-400' : 'text-slate-500'} ${i === 5 ? 'text-right' : 'text-left'}`}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className={`divide-y ${darkMode ? 'divide-white/[0.06]' : 'divide-black/[0.05]'}`}>
                {loading ? (
                  [...Array(4)].map((_, i) => (
                    <tr key={i}>
                      <td colSpan={6} className="px-5 py-4">
                        <div className={`h-5 animate-pulse rounded-lg ${darkMode ? 'bg-white/[0.06]' : 'bg-slate-200'}`} />
                      </td>
                    </tr>
                  ))
                ) : (
                  filtered.map((blog) => (
                    <tr key={blog._id} className={darkMode ? 'hover:bg-white/[0.03]' : 'hover:bg-black/[0.02]'}>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3 min-w-0 max-w-sm">
                          {blog.image && (
                            <img
                              src={blog.image}
                              alt=""
                              className="h-10 w-14 shrink-0 rounded-lg object-cover border border-white/10"
                            />
                          )}
                          <div className="min-w-0">
                            <p className={`truncate text-sm font-semibold flex items-center gap-1.5 ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                              {blog.featured && <Star className="h-3.5 w-3.5 shrink-0 fill-amber-400 text-amber-400" />}
                              <span className="truncate">{blog.title}</span>
                            </p>
                            <p className={`truncate text-xs ${darkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
                              {blog.author} · {blog.read_time}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium ${darkMode ? 'border-white/10 bg-white/[0.05] text-zinc-300' : 'border-black/10 bg-slate-100 text-slate-700'}`}>
                          {blog.category}
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        <button
                          type="button"
                          onClick={() => handleQuickStatusToggle(blog)}
                          title="Click to toggle Published / Draft"
                          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize cursor-pointer transition-colors ${
                            blog.status === 'published'
                              ? 'border-[#30d158]/30 bg-[#30d158]/15 text-[#30d158] hover:bg-[#30d158]/25'
                              : 'border-amber-500/30 bg-amber-500/15 text-amber-400 hover:bg-amber-500/25'
                          }`}
                        >
                          {blog.status === 'published' ? <Globe className="h-3 w-3" /> : <FileText className="h-3 w-3" />}
                          {blog.status}
                        </button>
                      </td>
                      <td className={`px-5 py-3.5 text-xs tabular-nums ${darkMode ? 'text-zinc-400' : 'text-slate-600'}`}>
                        {(blog.views || 0).toLocaleString()}
                      </td>
                      <td className={`px-5 py-3.5 text-xs ${darkMode ? 'text-zinc-400' : 'text-slate-600'}`}>
                        {blog.updated_at || blog.created_at
                          ? new Date(blog.updated_at || blog.created_at).toLocaleDateString('en-IN')
                          : 'N/A'}
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              setSelected(blog)
                              setView(true)
                            }}
                            title="Preview"
                            className={`rounded-lg p-2 cursor-pointer ${darkMode ? 'text-zinc-400 hover:bg-white/[0.08] hover:text-white' : 'text-slate-500 hover:bg-black/[0.05]'}`}
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => openEdit(blog)}
                            title="Edit post"
                            className="rounded-lg p-2 text-[#0a84ff] hover:bg-[#0a84ff]/15 cursor-pointer"
                          >
                            <Edit2 className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setSelected(blog)
                              setDelete(true)
                            }}
                            title="Delete post"
                            className="rounded-lg p-2 text-red-400 hover:bg-red-500/15 cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {!loading && filtered.length === 0 && (
            <div className="py-14 text-center">
              <p className={`text-sm font-semibold ${darkMode ? 'text-white' : 'text-slate-900'}`}>No blog posts found</p>
              <button
                type="button"
                onClick={openCreate}
                className="mt-2 text-xs font-semibold text-[#0a84ff] hover:underline cursor-pointer"
              >
                Create your first post →
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Preview Modal */}
      <AnimatePresence>
        {showView && selectedBlog && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setView(false)} className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className={`relative max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-[24px] border p-6 backdrop-blur-2xl shadow-2xl ${
                darkMode ? 'border-white/[0.14] bg-[#131317]/95 text-zinc-100' : 'border-black/[0.08] bg-white/95 text-slate-900'
              }`}
            >
              <button type="button" onClick={() => setView(false)} className="absolute top-4 right-4 rounded-full p-2 text-zinc-400 hover:text-white cursor-pointer">
                <X className="h-4 w-4" />
              </button>
              {selectedBlog.image && (
                <img src={selectedBlog.image} alt={selectedBlog.title} className="mb-4 h-52 w-full rounded-2xl object-cover" />
              )}
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="rounded-full bg-[#0a84ff]/15 px-2.5 py-0.5 text-xs font-semibold text-[#64a8ff]">{selectedBlog.category}</span>
                <span className="text-xs text-zinc-400">{selectedBlog.read_time}</span>
              </div>
              <h2 className="text-xl font-bold">{selectedBlog.title}</h2>
              <p className={`mt-1 text-xs ${darkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
                By {selectedBlog.author} · {selectedBlog.status} · {selectedBlog.views} views
              </p>
              <p className={`mt-4 text-sm leading-relaxed whitespace-pre-wrap ${darkMode ? 'text-zinc-300' : 'text-slate-700'}`}>
                {selectedBlog.content}
              </p>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Edit / Create Modal */}
      <AnimatePresence>
        {showEdit && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={saving ? undefined : () => setEdit(false)} className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
            <motion.form
              onSubmit={handleSave}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className={`relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-[24px] border p-6 backdrop-blur-2xl shadow-2xl space-y-4 ${
                darkMode ? 'border-white/[0.14] bg-[#131317]/95 text-zinc-100' : 'border-black/[0.08] bg-white/95 text-slate-900'
              }`}
            >
              <button type="button" disabled={saving} onClick={() => setEdit(false)} className="absolute top-4 right-4 rounded-full p-2 text-zinc-400 hover:text-white cursor-pointer">
                <X className="h-4 w-4" />
              </button>
              <h2 className="text-lg font-bold">{isNew ? 'Create Blog Post' : 'Edit Blog Post'}</h2>

              <div>
                <label className={`mb-1 block text-xs font-semibold ${darkMode ? 'text-zinc-300' : 'text-slate-700'}`}>Title *</label>
                <input
                  type="text"
                  placeholder="Enter a clear, compelling title..."
                  value={form.title}
                  onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                  className={`${controlCls} w-full`}
                />
              </div>

              <div>
                <label className={`mb-1 block text-xs font-semibold ${darkMode ? 'text-zinc-300' : 'text-slate-700'}`}>Short Summary (optional)</label>
                <input
                  type="text"
                  placeholder="Brief 1-2 line preview shown on the blog card..."
                  value={form.summary}
                  onChange={(e) => setForm((f) => ({ ...f, summary: e.target.value }))}
                  className={`${controlCls} w-full`}
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className={`mb-1 block text-xs font-semibold ${darkMode ? 'text-zinc-300' : 'text-slate-700'}`}>Category</label>
                  <select value={form.category} onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))} className={`${controlCls} w-full`}>
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={`mb-1 block text-xs font-semibold ${darkMode ? 'text-zinc-300' : 'text-slate-700'}`}>Author</label>
                  <input
                    type="text"
                    placeholder="Author name"
                    value={form.author}
                    onChange={(e) => setForm((f) => ({ ...f, author: e.target.value }))}
                    className={`${controlCls} w-full`}
                  />
                </div>
                <div>
                  <label className={`mb-1 block text-xs font-semibold ${darkMode ? 'text-zinc-300' : 'text-slate-700'}`}>Status</label>
                  <select value={form.status} onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))} className={`${controlCls} w-full`}>
                    <option value="published">Published (Live on /blog)</option>
                    <option value="draft">Draft (Hidden)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className={`mb-1 block text-xs font-semibold ${darkMode ? 'text-zinc-300' : 'text-slate-700'}`}>Cover Image URL (optional)</label>
                <input
                  type="url"
                  placeholder="https://images.unsplash.com/..."
                  value={form.image}
                  onChange={(e) => setForm((f) => ({ ...f, image: e.target.value }))}
                  className={`${controlCls} w-full`}
                />
              </div>

              <label className="flex items-center gap-2.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(e) => setForm((f) => ({ ...f, featured: e.target.checked }))}
                  className="h-4 w-4 rounded accent-[#0a84ff] cursor-pointer"
                />
                <span className={`text-xs font-medium ${darkMode ? 'text-zinc-300' : 'text-slate-700'}`}>
                  Pin as Featured Article at top of /blog
                </span>
              </label>

              <div>
                <label className={`mb-1 block text-xs font-semibold ${darkMode ? 'text-zinc-300' : 'text-slate-700'}`}>Full Article Content *</label>
                <textarea
                  rows={8}
                  placeholder="Write the complete article content here..."
                  value={form.content}
                  onChange={(e) => setForm((f) => ({ ...f, content: e.target.value }))}
                  className={`${controlCls} w-full resize-none leading-relaxed`}
                />
              </div>

              <div className="flex gap-3 pt-1">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => setEdit(false)}
                  className={`flex-1 rounded-full border py-2.5 text-sm font-semibold cursor-pointer ${darkMode ? 'border-white/10 bg-white/[0.05]' : 'border-black/10 bg-slate-100'}`}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex flex-1 items-center justify-center gap-2 rounded-full bg-gradient-to-b from-[#0a84ff] to-[#0066cc] py-2.5 text-sm font-semibold text-white cursor-pointer disabled:opacity-60"
                >
                  {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                  <span>{saving ? 'Saving...' : isNew ? 'Save Post' : 'Update Post'}</span>
                </button>
              </div>
            </motion.form>
          </div>
        )}
      </AnimatePresence>

      {showDelete && (
        <ConfirmModal
          title="Delete Blog Post"
          message={`Permanently delete "${selectedBlog?.title}" from MongoDB? It will also be removed from the live Blog page.`}
          confirmText="Delete Permanently"
          loading={mutating}
          onConfirm={handleDelete}
          onCancel={() => setDelete(false)}
          type="danger"
        />
      )}
    </AdminLayout>
  )
}

export default BlogManagement
