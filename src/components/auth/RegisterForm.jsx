import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import toast from 'react-hot-toast'
import { User, Mail, Lock, Eye, EyeOff, Check, X, GraduationCap, Monitor, ArrowRight, Loader2 } from 'lucide-react'
import GoogleOAuthButton from './GoogleOAuthButton'
import GlareHover from '../reactbits/official/GlareHover'
import Magnet from '../reactbits/Magnet'

const inputBaseClass = (hasError) =>
  `w-full rounded-xl border bg-black/45 py-2 pl-9 pr-4 text-sm text-zinc-100 placeholder:text-zinc-500 outline-none transition-all duration-150 ${
    hasError
      ? 'border-red-500/70 focus:border-red-400 focus:ring-2 focus:ring-red-500/20'
      : 'border-white/10 hover:border-white/20 focus:border-white/40 focus:ring-2 focus:ring-white/10'
  }`

function pwStrength(pw) {
  if (!pw) return 0
  let s = 0
  if (pw.length >= 8) s++
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) s++
  if (/\d/.test(pw)) s++
  if (/[^a-zA-Z\d]/.test(pw)) s++
  return s
}

const PW_BAR_COLORS = ['bg-zinc-700', 'bg-red-500', 'bg-amber-400', 'bg-[#96c8ff]', 'bg-emerald-400']
const PW_TEXT_COLORS = ['text-zinc-500', 'text-red-400', 'text-amber-300', 'text-[#96c8ff]', 'text-emerald-400']
const PW_LABELS = ['', 'Weak', 'Fair', 'Good', 'Strong']

const RegisterForm = ({ onToggle }) => {
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '', role: 'student' })
  const [showPw, setShowPw] = useState(false)
  const [showCPw, setShowCPw] = useState(false)
  const [acceptTerms, setAcceptTerms] = useState(false)
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState({})
  const { register, googleLogin } = useAuth()
  const navigate = useNavigate()

  const handleGoogleAccessToken = async (accessToken) => {
    try {
      const user = await googleLogin(accessToken, form.role)
      toast.success(`Welcome, ${user.name}`)
      navigate(user.role === 'student' ? '/student' : '/teacher')
    } catch {
      toast.error('Google sign up failed')
    }
  }

  const set = (k, v) => {
    setForm((f) => ({ ...f, [k]: v }))
    setErrors((e) => ({ ...e, [k]: '', submit: '' }))
  }

  const validate = () => {
    const e = {}
    if (!form.name.trim()) e.name = 'Full name is required'
    if (!form.email) e.email = 'Email is required'
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Invalid email address'
    if (!form.password) e.password = 'Password is required'
    else if (form.password.length < 6) e.password = 'Minimum 6 characters'
    if (form.password !== form.confirmPassword) e.confirmPassword = 'Passwords do not match'
    if (!acceptTerms) e.terms = 'You must accept the terms'
    setErrors(e)
    return !Object.keys(e).length
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) return
    setLoading(true)
    try {
      const { confirmPassword, ...data } = form
      const user = await register(data)
      toast.success('Account created successfully', { id: 'auth-toast' })
      navigate(user.role === 'student' ? '/student' : '/teacher')
    } catch (err) {
      const msg = err.response?.data?.error || err.response?.data?.message || 'Registration failed'
      toast.error(msg, { id: 'auth-toast' })
      setErrors({ submit: msg })
    } finally {
      setLoading(false)
    }
  }

  const strength = pwStrength(form.password)

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-3">
      {/* Full name */}
      <div>
        <label className="mb-1 block text-xs font-medium text-zinc-300">Full name</label>
        <div className="relative">
          <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
          <input
            type="text"
            value={form.name}
            placeholder="Your full name"
            className={inputBaseClass(errors.name)}
            onChange={(e) => set('name', e.target.value)}
          />
        </div>
        {errors.name && <p className="mt-1 text-xs text-red-400">{errors.name}</p>}
      </div>

      {/* Email */}
      <div>
        <label className="mb-1 block text-xs font-medium text-zinc-300">Email address</label>
        <div className="relative">
          <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
          <input
            type="email"
            value={form.email}
            placeholder="you@university.edu"
            className={inputBaseClass(errors.email)}
            onChange={(e) => set('email', e.target.value)}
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
            value={form.password}
            placeholder="••••••••"
            className={`${inputBaseClass(errors.password)} pr-10`}
            onChange={(e) => set('password', e.target.value)}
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

        {form.password && (
          <div className="mt-1.5 flex items-center gap-2">
            <div className="flex flex-1 gap-1">
              {[1, 2, 3, 4].map((level) => (
                <div
                  key={level}
                  className={`h-1 flex-1 rounded-full transition-colors duration-200 ${
                    level <= strength ? PW_BAR_COLORS[strength] : 'bg-white/10'
                  }`}
                />
              ))}
            </div>
            <span className={`text-[11px] font-medium ${PW_TEXT_COLORS[strength]}`}>
              {PW_LABELS[strength]}
            </span>
          </div>
        )}
      </div>

      {/* Confirm password */}
      <div>
        <label className="mb-1 block text-xs font-medium text-zinc-300">Confirm password</label>
        <div className="relative">
          <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
          <input
            type={showCPw ? 'text' : 'password'}
            value={form.confirmPassword}
            placeholder="••••••••"
            className={`${inputBaseClass(errors.confirmPassword)} pr-14`}
            onChange={(e) => set('confirmPassword', e.target.value)}
          />
          {form.confirmPassword && (
            <span className="pointer-events-none absolute right-8 top-1/2 -translate-y-1/2">
              {form.password === form.confirmPassword ? (
                <Check className="h-3.5 w-3.5 text-emerald-400" />
              ) : (
                <X className="h-3.5 w-3.5 text-red-400" />
              )}
            </span>
          )}
          <button
            type="button"
            onClick={() => setShowCPw((v) => !v)}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-zinc-500 hover:text-zinc-200 transition-colors cursor-pointer"
            aria-label={showCPw ? 'Hide confirm password' : 'Show confirm password'}
          >
            {showCPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
        {errors.confirmPassword && <p className="mt-1 text-xs text-red-400">{errors.confirmPassword}</p>}
      </div>

      {/* Role selector boxes */}
      <div>
        <label className="mb-1 block text-xs font-medium text-zinc-300">I am a</label>
        <div className="grid grid-cols-2 gap-2">
          {[
            { val: 'student', label: 'Student', icon: GraduationCap },
            { val: 'teacher', label: 'Teacher', icon: Monitor },
          ].map((r) => {
            const Icon = r.icon
            const active = form.role === r.val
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
                  onClick={() => set('role', r.val)}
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
      </div>

      {/* Terms */}
      <div>
        <label className="flex items-start gap-2 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={acceptTerms}
            onChange={(e) => {
              setAcceptTerms(e.target.checked)
              setErrors((p) => ({ ...p, terms: '' }))
            }}
            className="mt-0.5 h-3.5 w-3.5 shrink-0 rounded border-white/20 bg-black/50 accent-white cursor-pointer"
          />
          <span className="text-xs leading-snug text-zinc-400">
            I agree to the{' '}
            <Link to="/terms" className="text-zinc-200 underline underline-offset-2 hover:text-white">
              Terms of Service
            </Link>{' '}
            and{' '}
            <Link to="/privacy" className="text-zinc-200 underline underline-offset-2 hover:text-white">
              Privacy Policy
            </Link>
          </span>
        </label>
        {errors.terms && <p className="mt-1 text-xs text-red-400">{errors.terms}</p>}
      </div>

      {/* Submit error */}
      {errors.submit && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300">
          {errors.submit}
        </div>
      )}

      {/* Primary Create Account CTA — Magnet + GlareHover crisp white button */}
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
                <span>Creating account...</span>
              </>
            ) : (
              <>
                <span>Create account</span>
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </GlareHover>
      </Magnet>

      {/* Google Sign Up */}
      <GoogleOAuthButton
        onAccessToken={handleGoogleAccessToken}
        errorMessage="Google sign up failed"
      />

      {/* Toggle */}
      <div className="border-t border-white/[0.08] pt-3 text-center text-xs text-zinc-400">
        Already have an account?{' '}
        <button
          type="button"
          onClick={onToggle}
          className="font-semibold text-white hover:text-zinc-300 transition-colors cursor-pointer"
        >
          Sign in
        </button>
      </div>
    </form>
  )
}

export default RegisterForm
