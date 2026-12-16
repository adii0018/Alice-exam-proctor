import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import toast from 'react-hot-toast'
import { Mail, Lock, Eye, EyeOff, GraduationCap, Monitor, ArrowRight, Loader2 } from 'lucide-react'
import GoogleOAuthButton from './GoogleOAuthButton'
import GlareHover from '../reactbits/official/GlareHover'
import Magnet from '../reactbits/Magnet'

const inputBaseClass = (hasError) =>
  `w-full rounded-xl border bg-black/45 py-2 pl-9 pr-4 text-sm text-zinc-100 placeholder:text-zinc-500 outline-none transition-all duration-150 ${
    hasError
      ? 'border-red-500/70 focus:border-red-400 focus:ring-2 focus:ring-red-500/20'
      : 'border-white/10 hover:border-white/20 focus:border-white/40 focus:ring-2 focus:ring-white/10'
  }`

const LoginForm = ({ onToggle }) => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [rememberMe, setRememberMe] = useState(false)
  const [role, setRole] = useState('student')
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState({})
  const { login, googleLogin } = useAuth()
  const navigate = useNavigate()

  const handleGoogleAccessToken = async (accessToken) => {
    try {
      const user = await googleLogin(accessToken, role)
      toast.success(`Welcome, ${user.name}`)
      if (user.role === 'admin') navigate('/admin')
      else if (user.role === 'student') navigate('/student')
      else navigate('/teacher')
    } catch {
      toast.error('Google sign in failed')
    }
  }

  const validate = () => {
    const e = {}
    if (!email) e.email = 'Email is required'
    else if (!/\S+@\S+\.\S+/.test(email)) e.email = 'Invalid email address'
    if (!password) e.password = 'Password is required'
    else if (password.length < 6) e.password = 'Minimum 6 characters'
    setErrors(e)
    return !Object.keys(e).length
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) return
    setLoading(true)
    try {
      const user = await login(email, password)
      toast.success('Signed in successfully', { id: 'auth-toast' })
      if (user.role === 'admin') navigate('/admin')
      else if (user.role === 'student') navigate('/student')
      else navigate('/teacher')
    } catch (err) {
      const msg = err.response?.data?.error || err.response?.data?.message || 'Sign in failed'
      toast.error(msg, { id: 'auth-toast' })
      setErrors({ submit: msg })
    } finally {
      setLoading(false)
    }
  }

  const fillDemo = (selectedRole) => {
    setRole(selectedRole)
    setEmail(
      selectedRole === 'admin'
        ? 'adii@gmail.com'
        : selectedRole === 'student'
        ? 'student1@example.com'
        : 'teacher1@example.com'
    )
    setPassword(selectedRole === 'admin' ? 'adii001' : 'password123')
    setErrors({})
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-3.5">
      {/* Email */}
      <div>
        <label className="mb-1 block text-xs font-medium text-zinc-300">Email address</label>
        <div className="relative">
          <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
          <input
            type="email"
            value={email}
            placeholder="you@university.edu"
            className={inputBaseClass(errors.email)}
            onChange={(e) => {
              setEmail(e.target.value)
              setErrors((p) => ({ ...p, email: '', submit: '' }))
            }}
          />
        </div>
        {errors.email && <p className="mt-1 text-xs text-red-400">{errors.email}</p>}
      </div>

      {/* Password */}
      <div>
        <label className="mb-1 block text-xs font-medium text-zinc-300">Password</label>
        <div className="relative">
          <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
          <input
            type={showPw ? 'text' : 'password'}
            value={password}
            placeholder="••••••••"
            className={`${inputBaseClass(errors.password)} pr-10`}
            onChange={(e) => {
              setPassword(e.target.value)
              setErrors((p) => ({ ...p, password: '', submit: '' }))
            }}
          />
          <button
            type="button"
            onClick={() => setShowPw((v) => !v)}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-zinc-500 hover:text-zinc-200 transition-colors cursor-pointer"
            aria-label={showPw ? 'Hide password' : 'Show password'}
          >
            {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
        {errors.password && <p className="mt-1 text-xs text-red-400">{errors.password}</p>}
      </div>

      {/* Remember + Forgot */}
      <div className="flex items-center justify-between">
        <label className="flex items-center gap-2 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={rememberMe}
            onChange={(e) => setRememberMe(e.target.checked)}
            className="h-3.5 w-3.5 rounded border-white/20 bg-black/50 accent-white cursor-pointer"
          />
          <span className="text-xs text-zinc-400">Remember me</span>
        </label>
        <button
          type="button"
          onClick={() => toast('Password reset is handled by your institution admin.', { icon: '🔐' })}
          className="text-xs font-medium text-zinc-400 hover:text-white transition-colors cursor-pointer"
        >
          Forgot password?
        </button>
      </div>

      {/* Submit error */}
      {errors.submit && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300">
          {errors.submit}
        </div>
      )}

      {/* Primary Sign In CTA — Magnet + GlareHover crisp white button */}
      <Magnet padding={36} magnetStrength={10} className="w-full">
        <GlareHover
          width="100%"
          height="auto"
          background="#ffffff"
          borderRadius="12px"
          borderColor="rgba(255, 255, 255, 0.9)"
          glareColor="#96c8ff"
          glareOpacity={0.35}
          variant="streak"
          className="w-full shadow-[0_6px_24px_-6px_rgba(255,255,255,0.28)] transition-transform active:scale-[0.99]"
        >
          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 py-2.5 text-sm font-semibold text-zinc-950 cursor-pointer bg-transparent border-0 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Signing in...</span>
              </>
            ) : (
              <>
                <span>Sign in</span>
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </GlareHover>
      </Magnet>

      {/* Role Selector + Google OAuth */}
      <div className="space-y-2 pt-0.5">
        <div className="grid grid-cols-2 gap-2">
          {[
            { val: 'student', label: 'Student', icon: GraduationCap },
            { val: 'teacher', label: 'Teacher', icon: Monitor },
          ].map((r) => {
            const Icon = r.icon
            const active = role === r.val
            return (
              <GlareHover
                key={r.val}
                width="100%"
                height="auto"
                background={active ? 'rgba(255, 255, 255, 0.1)' : 'rgba(255, 255, 255, 0.03)'}
                borderRadius="10px"
                borderColor={active ? 'rgba(255, 255, 255, 0.35)' : 'rgba(255, 255, 255, 0.08)'}
                glareColor="#ffffff"
                glareOpacity={0.14}
                variant="sheen"
                className="w-full transition-colors"
              >
                <button
                  type="button"
                  onClick={() => setRole(r.val)}
                  className={`flex w-full items-center justify-center gap-1.5 py-2 text-xs font-medium cursor-pointer bg-transparent border-0 ${
                    active ? 'text-white' : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{r.label}</span>
                </button>
              </GlareHover>
            )
          })}
        </div>

        <GoogleOAuthButton
          onAccessToken={handleGoogleAccessToken}
          errorMessage="Google sign in failed"
        />
      </div>

      {/* Quick Demo Access Divider */}
      <div className="flex items-center gap-3">
        <div className="h-px flex-1 bg-white/[0.08]" />
        <span className="text-[10px] font-medium text-zinc-500 uppercase tracking-wider">
          Quick demo
        </span>
        <div className="h-px flex-1 bg-white/[0.08]" />
      </div>

      {/* Demo Boxes */}
      <div className="grid grid-cols-2 gap-2">
        {[
          { role: 'student', label: 'Demo Student', icon: GraduationCap },
          { role: 'teacher', label: 'Demo Teacher', icon: Monitor },
        ].map((d) => {
          const Icon = d.icon
          return (
            <GlareHover
              key={d.role}
              width="100%"
              height="auto"
              background="rgba(255, 255, 255, 0.03)"
              borderRadius="10px"
              borderColor="rgba(255, 255, 255, 0.08)"
              glareColor="#ffffff"
              glareOpacity={0.12}
              variant="sheen"
              className="w-full hover:border-white/20 transition-colors"
            >
              <button
                type="button"
                onClick={() => fillDemo(d.role)}
                className="flex w-full items-center justify-center gap-1.5 py-2 text-xs font-medium text-zinc-300 hover:text-white cursor-pointer bg-transparent border-0"
              >
                <Icon className="h-3.5 w-3.5 text-zinc-400" />
                <span>{d.label}</span>
              </button>
            </GlareHover>
          )
        })}
      </div>

      {/* Toggle */}
      <div className="border-t border-white/[0.08] pt-3 text-center text-xs text-zinc-400">
        Don&apos;t have an account?{' '}
        <button
          type="button"
          onClick={onToggle}
          className="font-semibold text-white hover:text-zinc-300 transition-colors cursor-pointer"
        >
          Create account
        </button>
      </div>
    </form>
  )
}

export default LoginForm
