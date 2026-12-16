import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  User,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Award,
  TrendingUp,
  Edit2,
  X,
  Save,
  Loader2,
  Shuffle,
  Upload,
  Check,
} from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'
import { useTheme } from '../../contexts/ThemeContext'
import { useStudentData } from '../../contexts/StudentDataContext'
import { userAPI } from '../../utils/api'
import { getUserAvatar, generateAvatarUrl, AVATAR_STYLES } from '../../utils/avatarGenerator'
import DashboardLayout from '../../components/student/DashboardLayout'
import ProfileCard from '../../components/reactbits/official/ProfileCard'
import toast from 'react-hot-toast'

const AVATAR_STYLE_LIST = [
  { id: AVATAR_STYLES.ADVENTURER, label: 'Adventurer' },
  { id: AVATAR_STYLES.LORELEI, label: 'Lorelei' },
  { id: AVATAR_STYLES.AVATAAARS, label: 'Classic' },
  { id: AVATAR_STYLES.NOTIONISTS, label: 'Notionists' },
  { id: AVATAR_STYLES.PERSONAS, label: 'Personas' },
  { id: AVATAR_STYLES.BIG_SMILE, label: 'Big Smile' },
  { id: AVATAR_STYLES.BOTTTS, label: 'Bot' },
  { id: AVATAR_STYLES.PIXEL_ART, label: 'Pixel' },
]

const Profile = () => {
  const { user, updateUser } = useAuth()
  const { darkMode } = useTheme()
  const [showEditModal, setShowEditModal] = useState(false)
  const [showAvatarModal, setShowAvatarModal] = useState(false)
  const [loading, setLoading] = useState(false)
  const [avatarSaving, setAvatarSaving] = useState(false)
  const [avatarSeed, setAvatarSeed] = useState(() => user?.email || user?.name || 'student')
  const [selectedAvatar, setSelectedAvatar] = useState('')
  const { dashboard, ensureDashboard } = useStudentData()
  const liveStats = dashboard?.stats || null
  const [formData, setFormData] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    location: user?.location || '',
    bio: user?.bio || '',
    date_of_birth: user?.date_of_birth || '',
    department: user?.department || '',
  })

  useEffect(() => {
    ensureDashboard()
  }, [ensureDashboard])

  const stats = [
    {
      icon: Award,
      label: 'Completed',
      value: String(liveStats?.total_attempts ?? 0),
      accent: darkMode ? 'text-zinc-100' : 'text-slate-800',
    },
    {
      icon: TrendingUp,
      label: 'Avg Score',
      value: `${Number(liveStats?.average_score ?? 0).toFixed(1)}%`,
      accent: darkMode ? 'text-[#34d399]' : 'text-emerald-600',
    },
    {
      icon: Calendar,
      label: 'Member Since',
      value: user?.created_at || '2026',
      accent: darkMode ? 'text-zinc-300' : 'text-slate-700',
    },
  ]

  const handleInputChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const response = await userAPI.updateProfile(formData)
      updateUser(response.data.user)
      toast.success('Profile updated successfully!', { id: 'profile-toast' })
      setShowEditModal(false)
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to update profile', { id: 'profile-toast' })
    } finally {
      setLoading(false)
    }
  }

  const openEditModal = () => {
    setFormData({
      name: user?.name || '',
      phone: user?.phone || '',
      location: user?.location || '',
      bio: user?.bio || '',
      date_of_birth: user?.date_of_birth || '',
      department: user?.department || '',
    })
    setShowEditModal(true)
  }

  const openAvatarModal = () => {
    setAvatarSeed(user?.email || user?.name || 'student')
    setSelectedAvatar(getUserAvatar(user, AVATAR_STYLES.ADVENTURER, { size: 512 }))
    setShowAvatarModal(true)
  }

  const handleUploadAvatar = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 400 * 1024) {
      toast.error('Please pick an image smaller than 400KB', { id: 'profile-toast' })
      return
    }
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setSelectedAvatar(reader.result)
      }
    }
    reader.readAsDataURL(file)
  }

  const handleSaveAvatar = async () => {
    if (!selectedAvatar) return
    if (selectedAvatar === user?.profile_picture) {
      setShowAvatarModal(false)
      return
    }
    setAvatarSaving(true)
    try {
      const response = await userAPI.updateProfile({ profile_picture: selectedAvatar })
      updateUser(response.data.user)
      toast.success('Avatar updated!', { id: 'profile-toast' })
      setShowAvatarModal(false)
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to update avatar', { id: 'profile-toast' })
    } finally {
      setAvatarSaving(false)
    }
  }

  const infoItems = [
    { icon: User, label: 'Full Name', value: user?.name },
    { icon: Mail, label: 'Email', value: user?.email },
    { icon: Phone, label: 'Phone', value: user?.phone },
    { icon: MapPin, label: 'Location', value: user?.location },
    { icon: Calendar, label: 'Birthday', value: user?.date_of_birth },
    { icon: Award, label: 'Department', value: user?.department },
  ]

  const inputClass = `w-full rounded-2xl border px-3.5 py-2.5 text-sm outline-none transition-all ${
    darkMode
      ? 'border-white/[0.1] bg-black/40 text-white placeholder:text-zinc-500 focus:border-[#0a84ff]'
      : 'border-black/[0.08] bg-black/[0.03] text-slate-900 placeholder:text-slate-400 focus:border-[#0a84ff] focus:bg-white'
  }`

  const avatarLarge = getUserAvatar(user, AVATAR_STYLES.ADVENTURER, { size: 512 })
  const avatarMini = getUserAvatar(user, AVATAR_STYLES.ADVENTURER, { size: 96 })
  const handleSlug = (user?.email || 'student').split('@')[0]

  return (
    <DashboardLayout title="Profile">
      <div className="mx-auto max-w-5xl">
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          {/* Left Column — React Bits Holographic 3D ProfileCard with Avatar Picker */}
          <div className="flex justify-center lg:col-span-5 lg:justify-start">
            <ProfileCard
              avatarUrl={avatarLarge}
              miniAvatarUrl={avatarMini}
              name={user?.name || 'Student Name'}
              title={user?.department ? `${user.department} • Student` : 'Verified Student'}
              handle={handleSlug}
              status="Active"
              statusColor="#30d158"
              contactText="Edit"
              contactIcon={Edit2}
              onContactClick={openEditModal}
              onAvatarClick={openAvatarModal}
              theme={darkMode ? 'dark' : 'light'}
              backdropColor={darkMode ? '#1c1d22' : '#e2e8f0'}
              radius={18}
              holo={0.75}
              glare={0.45}
              tiltStrength={11}
            />
          </div>

          {/* Right Column — Stats + Bio + iOS Grouped Personal Details */}
          <div className="space-y-6 lg:col-span-7">
            {/* Stats Strip */}
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
              {stats.map((stat) => {
                const Icon = stat.icon
                return (
                  <div
                    key={stat.label}
                    className={`flex items-center gap-3.5 rounded-[22px] border p-4 backdrop-blur-2xl ${
                      darkMode
                        ? 'border-white/[0.12] bg-gradient-to-b from-[#17171b]/90 to-[#0a0a0c]/95 shadow-[0_14px_34px_rgba(0,0,0,0.65),inset_0_1px_0_0_rgba(255,255,255,0.13)]'
                        : 'border-black/[0.06] bg-white/80 shadow-sm'
                    }`}
                  >
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] border ${
                        darkMode
                          ? 'border-white/[0.13] bg-gradient-to-b from-white/[0.11] to-white/[0.03] shadow-[inset_0_1px_0_rgba(255,255,255,0.14)]'
                          : 'border-black/[0.07] bg-slate-900/[0.05]'
                      } ${stat.accent}`}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <p className={`text-lg font-bold tabular-nums tracking-tight ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                        {stat.value}
                      </p>
                      <p className={`truncate text-[11px] font-medium ${darkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
                        {stat.label}
                      </p>
                    </div>
                  </div>
                )
              })}
            </div>

            {/* Bio Card */}
            {user?.bio && (
              <div
                className={`rounded-[22px] border p-4 backdrop-blur-2xl ${
                  darkMode
                    ? 'border-white/[0.12] bg-gradient-to-b from-[#17171b]/90 to-[#0a0a0c]/95 text-zinc-300 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.12)]'
                    : 'border-black/[0.06] bg-white/80 text-slate-600'
                }`}
              >
                <p className={`mb-1 text-[11px] font-bold uppercase tracking-wider ${darkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
                  About
                </p>
                <p className="text-sm leading-relaxed">{user.bio}</p>
              </div>
            )}

            {/* iOS Grouped Inset Personal Details */}
            <section>
              <div className="mb-2.5 flex items-center justify-between px-2">
                <h3 className={`text-xs font-bold uppercase tracking-wider ${darkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
                  Personal Details
                </h3>
                <button
                  type="button"
                  onClick={openEditModal}
                  className="text-xs font-semibold text-[#0a84ff] hover:underline cursor-pointer"
                >
                  Update
                </button>
              </div>

              <div
                className={`overflow-hidden rounded-[22px] border divide-y backdrop-blur-2xl ${
                  darkMode
                    ? 'border-white/[0.12] bg-gradient-to-b from-[#17171b]/90 to-[#0a0a0c]/95 divide-white/[0.07] shadow-[0_18px_42px_rgba(0,0,0,0.68),inset_0_1px_0_0_rgba(255,255,255,0.13)]'
                    : 'border-black/[0.06] bg-white/80 divide-black/[0.05]'
                }`}
              >
                {infoItems.map(({ icon: Icon, label, value }) => (
                  <div key={label} className="flex items-center justify-between gap-4 px-4 py-3.5">
                    <div className="flex items-center gap-3">
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-[9px] border ${
                          darkMode
                            ? 'border-white/[0.12] bg-gradient-to-b from-white/[0.1] to-white/[0.03] text-zinc-200 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]'
                            : 'border-black/[0.07] bg-slate-900/[0.05] text-slate-700'
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                      </span>
                      <span className={`text-sm font-medium ${darkMode ? 'text-zinc-200' : 'text-slate-800'}`}>
                        {label}
                      </span>
                    </div>
                    <span className={`truncate text-sm ${darkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
                      {value || 'Not set'}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>

        {/* Choose Avatar Sheet Modal */}
        <AnimatePresence>
          {showAvatarModal && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-md"
              onClick={() => setShowAvatarModal(false)}
            >
              <motion.div
                initial={{ scale: 0.94, opacity: 0, y: 12 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.94, opacity: 0, y: 12 }}
                transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                onClick={(e) => e.stopPropagation()}
                className={`max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-[28px] border p-6 shadow-2xl backdrop-blur-2xl ${
                  darkMode
                    ? 'border-white/[0.14] bg-[#131317]/95 text-white shadow-[0_24px_60px_rgba(0,0,0,0.8),inset_0_1px_0_0_rgba(255,255,255,0.12)]'
                    : 'border-black/[0.08] bg-white/95 text-slate-900'
                }`}
              >
                <div className="mb-5 flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-bold tracking-tight">Choose Avatar</h3>
                    <p className={`text-xs ${darkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
                      Pick a style, shuffle variations, or upload your own photo
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowAvatarModal(false)}
                    className={`flex h-8 w-8 items-center justify-center rounded-full transition-colors cursor-pointer ${
                      darkMode ? 'bg-white/[0.06] text-zinc-300 hover:bg-white/[0.12]' : 'bg-black/[0.05] text-slate-600'
                    }`}
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                {/* Live Preview + Shuffle / Upload */}
                <div
                  className={`mb-5 flex items-center justify-between gap-4 rounded-2xl border p-4 ${
                    darkMode ? 'border-white/[0.08] bg-white/[0.03]' : 'border-black/[0.06] bg-black/[0.02]'
                  }`}
                >
                  <div className="flex items-center gap-3.5">
                    <img
                      src={selectedAvatar}
                      alt="Selected avatar preview"
                      className="h-16 w-16 rounded-2xl border border-white/15 object-cover bg-zinc-900"
                    />
                    <div>
                      <p className="text-sm font-semibold">Live Preview</p>
                      <p className={`text-xs ${darkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
                        Shown on Profile Card &amp; Sidebar
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setAvatarSeed(`${user?.email || 'student'}-${Math.random().toString(36).slice(2, 7)}`)}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                        darkMode
                          ? 'border-white/15 bg-white/[0.06] text-zinc-200 hover:bg-white/[0.12]'
                          : 'border-black/[0.08] bg-white text-slate-800 hover:bg-slate-100'
                      }`}
                    >
                      <Shuffle className="h-3.5 w-3.5" />
                      <span>Shuffle</span>
                    </button>

                    <label
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                        darkMode
                          ? 'border-white/15 bg-white/[0.06] text-zinc-200 hover:bg-white/[0.12]'
                          : 'border-black/[0.08] bg-white text-slate-800 hover:bg-slate-100'
                      }`}
                    >
                      <Upload className="h-3.5 w-3.5" />
                      <span>Upload</span>
                      <input type="file" accept="image/*" onChange={handleUploadAvatar} className="hidden" />
                    </label>
                  </div>
                </div>

                {/* Style Grid */}
                <div className="mb-5 grid grid-cols-4 gap-3">
                  {AVATAR_STYLE_LIST.map((st) => {
                    const url = generateAvatarUrl(avatarSeed, st.id, { size: 256 })
                    const active = selectedAvatar === url
                    return (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => setSelectedAvatar(url)}
                        className={`group relative flex flex-col items-center gap-1.5 rounded-2xl border p-2.5 transition-all cursor-pointer ${
                          active
                            ? 'border-[#0a84ff] bg-[#0a84ff]/15 ring-2 ring-[#0a84ff]/30'
                            : darkMode
                            ? 'border-white/[0.08] bg-white/[0.03] hover:border-white/20'
                            : 'border-black/[0.06] bg-black/[0.02] hover:bg-white'
                        }`}
                      >
                        {active && (
                          <span className="absolute top-1.5 right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#0a84ff] text-white">
                            <Check className="h-2.5 w-2.5" />
                          </span>
                        )}
                        <img src={url} alt={st.label} className="h-14 w-14 rounded-xl object-cover" />
                        <span className={`text-[11px] font-medium ${darkMode ? 'text-zinc-300' : 'text-slate-700'}`}>
                          {st.label}
                        </span>
                      </button>
                    )
                  })}
                </div>

                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setShowAvatarModal(false)}
                    className={`flex-1 rounded-full border py-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                      darkMode
                        ? 'border-white/[0.12] bg-white/[0.06] text-zinc-200 hover:bg-white/[0.12]'
                        : 'border-black/[0.08] bg-black/[0.04] text-slate-700 hover:bg-black/[0.08]'
                    }`}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={avatarSaving}
                    onClick={handleSaveAvatar}
                    className="flex flex-1 items-center justify-center gap-2 rounded-full bg-gradient-to-b from-[#0a84ff] to-[#0066cc] py-2.5 text-xs font-semibold text-white shadow-[0_4px_14px_rgba(10,132,255,0.35)] transition-all hover:brightness-110 cursor-pointer disabled:opacity-50"
                  >
                    {avatarSaving ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Saving...</span>
                      </>
                    ) : (
                      <>
                        <Save className="h-4 w-4" />
                        <span>Save Avatar</span>
                      </>
                    )}
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* iOS Sheet Edit Profile Modal */}
        <AnimatePresence>
          {showEditModal && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-md"
              onClick={() => setShowEditModal(false)}
            >
              <motion.div
                initial={{ scale: 0.94, opacity: 0, y: 12 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.94, opacity: 0, y: 12 }}
                transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                onClick={(e) => e.stopPropagation()}
                className={`max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-[28px] border p-6 shadow-2xl backdrop-blur-2xl ${
                  darkMode
                    ? 'border-white/[0.14] bg-[#131317]/95 text-white shadow-[0_24px_60px_rgba(0,0,0,0.8),inset_0_1px_0_0_rgba(255,255,255,0.12)]'
                    : 'border-black/[0.08] bg-white/95 text-slate-900'
                }`}
              >
                <div className="mb-5 flex items-center justify-between">
                  <h3 className="text-lg font-bold tracking-tight">Edit Profile</h3>
                  <button
                    type="button"
                    onClick={() => setShowEditModal(false)}
                    className={`flex h-8 w-8 items-center justify-center rounded-full transition-colors cursor-pointer ${
                      darkMode ? 'bg-white/[0.06] text-zinc-300 hover:bg-white/[0.12]' : 'bg-black/[0.05] text-slate-600'
                    }`}
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className={`mb-1.5 block text-xs font-semibold ${darkMode ? 'text-zinc-300' : 'text-slate-700'}`}>
                        Full Name
                      </label>
                      <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleInputChange}
                        className={inputClass}
                        required
                      />
                    </div>
                    <div>
                      <label className={`mb-1.5 block text-xs font-semibold ${darkMode ? 'text-zinc-300' : 'text-slate-700'}`}>
                        Phone Number
                      </label>
                      <input
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleInputChange}
                        className={inputClass}
                        placeholder="+91 98765 43210"
                      />
                    </div>
                    <div>
                      <label className={`mb-1.5 block text-xs font-semibold ${darkMode ? 'text-zinc-300' : 'text-slate-700'}`}>
                        Location
                      </label>
                      <input
                        type="text"
                        name="location"
                        value={formData.location}
                        onChange={handleInputChange}
                        className={inputClass}
                        placeholder="Mumbai, India"
                      />
                    </div>
                    <div>
                      <label className={`mb-1.5 block text-xs font-semibold ${darkMode ? 'text-zinc-300' : 'text-slate-700'}`}>
                        Date of Birth
                      </label>
                      <input
                        type="date"
                        name="date_of_birth"
                        value={formData.date_of_birth}
                        onChange={handleInputChange}
                        className={inputClass}
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className={`mb-1.5 block text-xs font-semibold ${darkMode ? 'text-zinc-300' : 'text-slate-700'}`}>
                        Department
                      </label>
                      <input
                        type="text"
                        name="department"
                        value={formData.department}
                        onChange={handleInputChange}
                        className={inputClass}
                        placeholder="Computer Science"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className={`mb-1.5 block text-xs font-semibold ${darkMode ? 'text-zinc-300' : 'text-slate-700'}`}>
                        Bio
                      </label>
                      <textarea
                        name="bio"
                        value={formData.bio}
                        onChange={handleInputChange}
                        rows={3}
                        className={inputClass}
                        placeholder="Tell us about yourself..."
                      />
                    </div>
                  </div>

                  <div className="flex gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowEditModal(false)}
                      className={`flex-1 rounded-full border py-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                        darkMode
                          ? 'border-white/[0.12] bg-white/[0.06] text-zinc-200 hover:bg-white/[0.12]'
                          : 'border-black/[0.08] bg-black/[0.04] text-slate-700 hover:bg-black/[0.08]'
                      }`}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={loading}
                      className="flex flex-1 items-center justify-center gap-2 rounded-full bg-gradient-to-b from-[#0a84ff] to-[#0066cc] py-2.5 text-xs font-semibold text-white shadow-[0_4px_14px_rgba(10,132,255,0.35)] transition-all hover:brightness-110 cursor-pointer disabled:opacity-50"
                    >
                      {loading ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          <span>Saving...</span>
                        </>
                      ) : (
                        <>
                          <Save className="h-4 w-4" />
                          <span>Save Changes</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </DashboardLayout>
  )
}

export default Profile
