import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'motion/react'
import { ArrowLeft, ShieldCheck, Cpu, BarChart3 } from 'lucide-react'
import LoginForm from '../components/auth/LoginForm'
import RegisterForm from '../components/auth/RegisterForm'
import SideRays from '../components/reactbits/official/SideRays'
import ClickSpark from '../components/reactbits/official/ClickSpark'
import SpotlightCard from '../components/reactbits/official/SpotlightCard'
import RotatingText from '../components/reactbits/official/RotatingText'
import ShinyText from '../components/reactbits/official/ShinyText'
import AnimatedContent from '../components/reactbits/official/AnimatedContent'

function LeafLogo({ size = 30 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className="shrink-0">
      <rect width="100" height="100" rx="22" fill="#0f1218" />
      <rect width="100" height="100" rx="22" fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth="2.5" />
      <path d="M50 18 C50 18 78 32 78 56 C78 72 65 82 50 82 C50 82 50 52 50 18 Z" fill="#f4f4f5" opacity="0.95" />
      <path d="M50 18 C50 18 22 32 22 56 C22 72 35 82 50 82 C50 82 50 52 50 18 Z" fill="#96c8ff" opacity="0.7" />
      <line x1="50" y1="22" x2="50" y2="78" stroke="#090b10" strokeWidth="2" strokeLinecap="round" opacity="0.45" />
      <path d="M50 82 Q48 89 44 93" fill="none" stroke="#96c8ff" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  )
}

const FEATURES = [
  {
    icon: ShieldCheck,
    title: 'Zero-Trust Proctoring',
    desc: 'End-to-end encrypted sessions with browser lockdown & identity verification.',
  },
  {
    icon: Cpu,
    title: 'On-Device AI Vision',
    desc: 'Real-time gaze, audio, and multi-face detection with instant anomaly flags.',
  },
  {
    icon: BarChart3,
    title: 'Live Integrity Analytics',
    desc: 'Instant credibility scores, timeline playback, and exportable audit logs.',
  },
]

const TRUST_ROTATIONS = [
  '10,000+ institutions worldwide',
  '200+ leading universities',
  'GDPR & SOC-2 ready security',
  'Free tier for educators',
]

const AuthPage = () => {
  const [isLogin, setIsLogin] = useState(true)

  return (
    <ClickSpark
      sparkColor={['#ffffff', '#96c8ff', '#FFC46B']}
      sparkSize={10}
      sparkRadius={22}
      sparkCount={7}
      duration={420}
      glow={0.25}
      className="min-h-screen w-full"
    >
      <div className="relative min-h-screen w-full overflow-x-hidden bg-[#05070b] text-zinc-100 flex flex-col font-sans selection:bg-white/20 selection:text-white">
        {/* SideRays WebGL Background */}
        <div className="fixed inset-0 z-0 pointer-events-none">
          <SideRays
            rayColor1="#FFC46B"
            rayColor2="#96c8ff"
            origin="top-right"
            speed={2.5}
            intensity={2}
            spread={2}
            density={5}
            followMouse
            blend={0.56}
            sharpness={0.5}
            tilt={0}
            falloff={1.6}
            glow={1}
            saturation={1}
            dust={0}
            mouseInfluence={0.5}
            intro
            lightMode={false}
            opacity={1}
            className="w-full h-full"
          />
          {/* Subtle bottom/left vignette so text stays ultra-legible */}
          <div className="absolute inset-0 bg-gradient-to-tr from-[#05070b]/85 via-[#05070b]/25 to-transparent" />
        </div>

        {/* Content layer */}
        <div className="relative z-10 flex min-h-screen flex-col">
          {/* Minimal Top Navbar */}
          <header className="border-b border-white/[0.06] bg-[#05070b]/45 backdrop-blur-xl">
            <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-5 sm:px-8">
              <Link to="/" className="group flex items-center gap-2.5 no-underline">
                <LeafLogo size={30} />
                <span className="text-sm font-semibold tracking-tight text-white group-hover:text-zinc-300 transition-colors">
                  Alice Proctor
                </span>
              </Link>

              <Link
                to="/"
                className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 text-xs font-medium text-zinc-300 hover:border-white/25 hover:bg-white/[0.09] hover:text-white transition-all"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Back to home</span>
              </Link>
            </div>
          </header>

          {/* Main Grid */}
          <main className="flex flex-1 items-center justify-center px-5 py-6 sm:px-8">
            <div className="mx-auto grid w-full max-w-5xl grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
              {/* Right Column first on mobile so form is immediately visible */}
              <div className="order-1 lg:order-2 lg:col-span-6 flex justify-center lg:justify-end">
                <AnimatedContent distance={20} duration={0.6} trigger="mount" className="w-full max-w-[430px]">
                  <SpotlightCard
                    spotlightColor="rgba(255, 255, 255, 0.08)"
                    spotlightSize={280}
                    intensity={0.16}
                    borderGlow={0.55}
                    grain={0.02}
                    theme="dark"
                    className="w-full !rounded-2xl !p-5 sm:!p-6 backdrop-blur-2xl"
                    style={{
                      '--spotlight-card-surface': 'rgba(10, 12, 17, 0.78)',
                      '--spotlight-card-border': 'rgba(255, 255, 255, 0.1)',
                      '--spotlight-card-shadow': '0 24px 64px -16px rgba(0, 0, 0, 0.8)',
                    }}
                  >
                    {/* Segmented Tab Switcher */}
                    <div className="relative mb-5 grid grid-cols-2 rounded-xl border border-white/[0.08] bg-black/50 p-1">
                      {[
                        { id: true, label: 'Sign in' },
                        { id: false, label: 'Create account' },
                      ].map((tab) => {
                        const active = isLogin === tab.id
                        return (
                          <button
                            key={tab.label}
                            type="button"
                            onClick={() => setIsLogin(tab.id)}
                            className={`relative z-10 rounded-lg py-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                              active ? 'text-zinc-950' : 'text-zinc-400 hover:text-zinc-200'
                            }`}
                          >
                            {active && (
                              <motion.span
                                layoutId="auth-tab-pill"
                                transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                                className="absolute inset-0 -z-10 rounded-lg bg-white shadow-sm"
                              />
                            )}
                            {tab.label}
                          </button>
                        )
                      })}
                    </div>

                    {/* Dynamic Form Header */}
                    <div className="mb-4">
                      <h2 className="text-lg font-semibold tracking-tight text-white">
                        {isLogin ? 'Welcome back' : 'Create your account'}
                      </h2>
                      <p className="mt-0.5 text-xs text-zinc-400">
                        {isLogin
                          ? 'Sign in to continue to your Alice Proctor workspace'
                          : 'Get started with a student or educator account'}
                      </p>
                    </div>

                    {/* Auth Form */}
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={isLogin ? 'login' : 'register'}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.16 }}
                      >
                        {isLogin ? (
                          <LoginForm onToggle={() => setIsLogin(false)} />
                        ) : (
                          <RegisterForm onToggle={() => setIsLogin(true)} />
                        )}
                      </motion.div>
                    </AnimatePresence>
                  </SpotlightCard>
                </AnimatedContent>
              </div>

              {/* Left Column — Clean Monochrome Branding & Spotlight Feature Boxes */}
              <div className="order-2 lg:order-1 flex flex-col gap-6 lg:col-span-6">
                <AnimatedContent distance={16} duration={0.55} trigger="mount">
                  <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 backdrop-blur-md">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#96c8ff]" />
                    <span className="text-xs text-zinc-400">Trusted by</span>
                    <RotatingText
                      texts={TRUST_ROTATIONS}
                      rotationInterval={2600}
                      effect="blur"
                      splitBy="words"
                      staggerDuration={0.02}
                      mainClassName="text-xs font-medium text-zinc-100 overflow-hidden"
                    />
                  </div>
                </AnimatedContent>

                <div className="space-y-3">
                  <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-[42px] leading-[1.12]">
                    Secure online
                    <br />
                    <ShinyText
                      text="examinations."
                      color="#a1a1aa"
                      shineColor="#ffffff"
                      speed={3.5}
                      className="font-bold"
                    />
                  </h1>
                  <p className="max-w-md text-sm leading-relaxed text-zinc-400">
                    AI-powered proctoring built for universities and certification boards. Conduct
                    high-stakes exams with zero friction.
                  </p>
                </div>

                {/* Minimal Spotlight Feature Boxes */}
                <div className="grid grid-cols-1 gap-2.5">
                  {FEATURES.map((feat, idx) => {
                    const Icon = feat.icon
                    return (
                      <AnimatedContent
                        key={feat.title}
                        distance={16}
                        delay={idx * 0.06}
                        duration={0.5}
                        trigger="mount"
                      >
                        <SpotlightCard
                          spotlightColor="rgba(255, 255, 255, 0.07)"
                          spotlightSize={190}
                          intensity={0.14}
                          borderGlow={0.45}
                          theme="dark"
                          className="!rounded-xl !p-3.5 backdrop-blur-md transition-colors"
                          style={{
                            '--spotlight-card-surface': 'rgba(10, 12, 17, 0.62)',
                            '--spotlight-card-border': 'rgba(255, 255, 255, 0.08)',
                          }}
                        >
                          <div className="flex items-start gap-3">
                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-zinc-200">
                              <Icon className="h-4 w-4" />
                            </div>
                            <div className="min-w-0">
                              <h3 className="text-[13px] font-semibold text-zinc-100">{feat.title}</h3>
                              <p className="mt-0.5 text-xs leading-relaxed text-zinc-400">{feat.desc}</p>
                            </div>
                          </div>
                        </SpotlightCard>
                      </AnimatedContent>
                    )
                  })}
                </div>
              </div>
            </div>
          </main>

          {/* Compact Footer */}
          <footer className="border-t border-white/[0.06] bg-[#05070b]/40 backdrop-blur-md">
            <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-5 py-3 text-xs text-zinc-500 sm:flex-row sm:px-8">
              <span>© {new Date().getFullYear()} Alice Exam Proctor</span>
              <div className="flex items-center gap-4">
                <Link to="/privacy" className="hover:text-zinc-200 transition-colors">
                  Privacy
                </Link>
                <span>·</span>
                <Link to="/terms" className="hover:text-zinc-200 transition-colors">
                  Terms
                </Link>
                <span>·</span>
                <Link to="/contact" className="hover:text-zinc-200 transition-colors">
                  Support
                </Link>
              </div>
            </div>
          </footer>
        </div>
      </div>
    </ClickSpark>
  )
}

export default AuthPage
