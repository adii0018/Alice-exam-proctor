import { forwardRef, useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { Activity, Cpu, Lock, Radio, ShieldCheck, Sparkles, Users, Wifi } from 'lucide-react'
import { AnimatedBeam, BorderBeam, DotPattern } from '@/components/magicui'
import DecryptedText from '@/components/reactbits/DecryptedText'
import AnimatedContent from '@/components/reactbits/official/AnimatedContent'
import GradientText from '@/components/reactbits/official/GradientText'
import MagicBento from '@/components/reactbits/official/MagicBento'
import SpotlightCard from '@/components/reactbits/official/SpotlightCard'

gsap.registerPlugin(ScrollTrigger)

const PIPELINE_STEPS = [
  {
    step: '01',
    shortLabel: 'Sandbox',
    title: 'Local Browser Sandbox',
    body: 'Camera and audio stay isolated inside the browser—zero video ever leaves.',
    tag: '0 MB VIDEO',
    icon: Lock,
  },
  {
    step: '02',
    shortLabel: 'Mesh',
    title: '468-Point Spatial Mesh',
    body: 'WASM geometry and a 3.0s temporal buffer eliminate false alerts.',
    tag: '3.0S BUFFER',
    icon: Sparkles,
  },
  {
    step: '03',
    shortLabel: 'Dispatch',
    title: 'AES-256 Dispatch',
    body: 'Signed JSON integrity events stream to faculty in under 50ms.',
    tag: '<50MS SYNC',
    icon: Radio,
  },
]

const ALICE_BENTO_ITEMS = [
  {
    id: 'focus-telemetry',
    colSpan: 2,
    rowSpan: 1,
    icon: <Activity className="h-4 w-4 text-purple-300" />,
    label: '468-Point Mesh',
    title: 'Interactive Focus Telemetry',
    description: 'Scrub local session continuity with zero video uploads.',
    visual: 'analytics',
  },
  {
    id: 'on-device-security',
    colSpan: 1,
    rowSpan: 1,
    icon: <Lock className="h-4 w-4 text-purple-300" />,
    label: 'Zero-Upload Shield',
    title: 'AES-256 & WASM',
    description: 'Raw frames stay inside the desk.',
    visual: 'security',
  },
  {
    id: 'preflight-pipeline',
    colSpan: 1,
    rowSpan: 2,
    icon: <ShieldCheck className="h-4 w-4 text-purple-300" />,
    label: 'Pre-Flight',
    title: '2-Min Setup',
    description: 'Framing, audio, and fullscreen verified upfront.',
    visual: 'automation',
  },
  {
    id: 'sensor-hub',
    colSpan: 1,
    rowSpan: 2,
    icon: <Cpu className="h-4 w-4 text-purple-300" />,
    label: 'Sensor Mesh',
    title: 'Unified Core',
    description: 'FaceMesh, BlazeFace, and WebAudio synced.',
    visual: 'integration',
  },
  {
    id: 'ws-latency',
    colSpan: 1,
    rowSpan: 1,
    icon: <Radio className="h-4 w-4 text-purple-300" />,
    label: 'Live Alerts',
    title: '<50ms Dispatch',
    description: 'Instant structured faculty flags.',
    visual: 'dashboard',
  },
  {
    id: 'live-audit',
    colSpan: 2,
    rowSpan: 1,
    icon: <Users className="h-4 w-4 text-purple-300" />,
    label: 'Faculty Console',
    title: 'Clear Audit Timelines',
    description: 'Review integrity events without scrubbing hours of video.',
    visual: 'collaboration',
  },
]

function SandboxIsolationVisual({ prefersReduced }) {
  return (
    <div className="relative flex h-full w-full items-center justify-between gap-2 px-4 sm:px-10">
      {/* Local Camera Source */}
      <div className="flex flex-col items-center gap-2 text-center">
        <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl border border-purple-400/35 bg-purple-500/10 text-purple-200 sm:h-16 sm:w-16">
          <Users className="h-5 w-5" />
          {!prefersReduced && (
            <motion.span
              className="absolute inset-0 rounded-2xl border border-purple-400/40"
              animate={{ scale: [1, 1.18], opacity: [0.6, 0] }}
              transition={{ duration: 2.2, repeat: Infinity, ease: 'easeOut' }}
            />
          )}
        </div>
        <span className="aura-mono text-[10px] text-zinc-400">LOCAL CAM</span>
      </div>

      {/* Traveling Local Pixel Pulse Stopping at Shield */}
      <div className="relative flex flex-1 items-center justify-center">
        <div className="h-px w-full bg-gradient-to-r from-purple-400/50 via-purple-400 to-emerald-400/20" />
        {!prefersReduced && (
          <motion.span
            className="absolute left-0 h-2 w-2 rounded-full bg-purple-300 shadow-[0_0_12px_#C084FC]"
            animate={{ x: [0, 56], opacity: [0, 1, 0] }}
            transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          />
        )}
      </div>

      {/* WASM Boundary Shield */}
      <div className="flex flex-col items-center gap-2 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-purple-400/50 bg-[#13101D] text-purple-200 shadow-[0_0_32px_-8px_rgba(168,85,247,0.55)] sm:h-20 sm:w-20">
          <Lock className="h-6 w-6" />
        </div>
        <span className="aura-mono text-[10px] text-purple-300">WASM GUARD</span>
      </div>

      {/* Blocked Video Egress */}
      <div className="relative flex flex-1 items-center justify-center">
        <div className="h-px w-full border-t border-dashed border-zinc-700" />
      </div>

      <div className="flex flex-col items-center gap-2 text-center opacity-70">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-emerald-400/25 bg-emerald-500/5 text-emerald-300 sm:h-16 sm:w-16">
          <span className="aura-mono text-xs font-semibold">0 MB</span>
        </div>
        <span className="aura-mono text-[10px] text-emerald-400">VIDEO SENT</span>
      </div>
    </div>
  )
}

function SpatialMeshVisual({ prefersReduced }) {
  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center px-6">
      <div className="relative flex items-center justify-center">
        <svg viewBox="0 0 220 110" className="h-32 w-56 sm:h-36 sm:w-64" fill="none" aria-hidden="true">
          <path
            d="M35 55 L75 20 L110 28 L145 20 L185 55 L145 90 L110 82 L75 90 Z"
            stroke="rgba(192,132,252,0.5)"
            strokeWidth="1.2"
          />
          <path
            d="M75 20 L75 90 M110 28 L110 82 M145 20 L145 90 M35 55 L185 55 M75 20 L145 90 M145 20 L75 90"
            stroke="rgba(228,228,231,0.16)"
            strokeWidth="0.9"
          />
          {[
            [35, 55],
            [75, 20],
            [75, 90],
            [110, 28],
            [110, 55],
            [110, 82],
            [145, 20],
            [145, 90],
            [185, 55],
          ].map(([cx, cy], idx) => (
            <circle
              key={idx}
              cx={cx}
              cy={cy}
              r={idx === 4 ? 3.2 : 2.2}
              fill={idx === 4 ? '#34D399' : idx % 2 === 0 ? '#C084FC' : '#F4F4F5'}
            />
          ))}
        </svg>

        {!prefersReduced && (
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-2 left-0 w-10 bg-gradient-to-r from-transparent via-purple-400/20 to-transparent"
            animate={{ x: [0, 180, 0] }}
            transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
          />
        )}
      </div>

      <div className="mt-2 flex flex-wrap items-center justify-center gap-3">
        <span className="aura-mono rounded-full border border-white/10 bg-black/50 px-3 py-1 text-[10px] text-zinc-300">
          468 LANDMARKS
        </span>
        <span className="aura-mono rounded-full border border-purple-400/25 bg-purple-500/10 px-3 py-1 text-[10px] text-purple-200">
          3.0S TEMPORAL LOCK
        </span>
      </div>
    </div>
  )
}

function DispatchPacketVisual({ prefersReduced }) {
  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center gap-4 px-5">
      <div className="flex items-center gap-3 rounded-2xl border border-emerald-400/25 bg-emerald-500/[0.06] px-4 py-3">
        <span className="relative flex h-2.5 w-2.5">
          {!prefersReduced && (
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
          )}
          <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400" />
        </span>
        <code className="aura-mono text-[11px] text-zinc-200 sm:text-xs">
          {`{ status: "VERIFIED", wsLatency: "31ms" }`}
        </code>
      </div>

      <div className="flex items-center gap-4 aura-mono text-[10px] tracking-[0.14em] text-zinc-400 uppercase">
        <span className="inline-flex items-center gap-1.5 text-purple-300">
          <Lock className="h-3 w-3" /> AES-256
        </span>
        <span className="text-zinc-600">·</span>
        <span className="inline-flex items-center gap-1.5 text-emerald-300">
          <Wifi className="h-3 w-3" /> &lt;50MS SOCKET
        </span>
      </div>
    </div>
  )
}

const ArchNode = forwardRef(function ArchNode({ icon: Icon, label, sub, focal = false, active = false }, ref) {
  return (
    <div className="flex flex-col items-center gap-1.5 text-center">
      <div
        ref={ref}
        className={`relative z-10 flex h-10 w-10 items-center justify-center rounded-xl border transition-all duration-300 sm:h-11 sm:w-11 ${
          active
            ? 'border-purple-400/60 bg-purple-500/15 text-purple-200 shadow-[0_0_24px_-6px_rgba(168,85,247,0.55)]'
            : focal
              ? 'border-white/15 bg-zinc-900 text-zinc-200'
              : 'border-white/10 bg-zinc-950 text-zinc-400'
        }`}
      >
        <Icon className="h-4 w-4" />
      </div>
      <div className="text-[11px] font-medium text-zinc-200">{label}</div>
      <div className="aura-mono hidden text-[10px] text-zinc-500 sm:block">{sub}</div>
    </div>
  )
})

function ZeroUploadPipeline({ activeStep }) {
  const containerRef = useRef(null)
  const camRef = useRef(null)
  const engineRef = useRef(null)
  const consoleRef = useRef(null)

  return (
    <div
      ref={containerRef}
      className="relative mt-5 flex items-center justify-between rounded-2xl border border-white/[0.07] bg-[#07080C]/90 px-4 py-4 sm:px-8"
    >
      <ArchNode
        icon={Users}
        label="Student Browser"
        sub="Raw pixels local"
        active={activeStep === 0}
        ref={camRef}
      />
      <ArchNode
        icon={Cpu}
        label="Local WASM"
        sub="468-pt mesh"
        focal
        active={activeStep === 1}
        ref={engineRef}
      />
      <ArchNode
        icon={Radio}
        label="Faculty Console"
        sub="<50ms JSON"
        active={activeStep === 2}
        ref={consoleRef}
      />

      <AnimatedBeam
        containerRef={containerRef}
        fromRef={camRef}
        toRef={engineRef}
        curvature={-10}
        gradientStartColor="#A855F7"
        gradientStopColor="#E4E4E7"
        duration={2.8}
      />
      <AnimatedBeam
        containerRef={containerRef}
        fromRef={engineRef}
        toRef={consoleRef}
        curvature={10}
        gradientStartColor="#E4E4E7"
        gradientStopColor="#34D399"
        duration={2.8}
        delay={0.5}
      />
    </div>
  )
}

/**
 * CraftCollageShowcase — Clean Interactive Architecture Studio (#architecture)
 * paired with React Bits MagicBento (#engine).
 */
export default function CraftCollageShowcase() {
  const [activeStep, setActiveStep] = useState(0)
  const prefersReduced = useReducedMotion()

  useEffect(() => {
    if (prefersReduced) return
    const ctx = gsap.context(() => {
      gsap.from('.arch-reveal', {
        y: 22,
        opacity: 0,
        duration: 0.7,
        ease: 'power3.out',
        scrollTrigger: { trigger: '#architecture', start: 'top 82%', once: true },
      })
    })
    return () => ctx.revert()
  }, [prefersReduced])

  const renderStageVisual = () => {
    if (activeStep === 0) return <SandboxIsolationVisual prefersReduced={Boolean(prefersReduced)} />
    if (activeStep === 1) return <SpatialMeshVisual prefersReduced={Boolean(prefersReduced)} />
    return <DispatchPacketVisual prefersReduced={Boolean(prefersReduced)} />
  }

  const currentStep = PIPELINE_STEPS[activeStep]

  return (
    <section
      id="architecture"
      className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8"
    >
      {/* Part 1: Interactive Spatial Architecture Studio */}
      <div className="arch-reveal">
        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div>
            <div className="aura-mono text-[11px] tracking-[0.2em] text-zinc-500 uppercase">
              01 · Spatial Pipeline
            </div>
            <h2 className="mt-3 text-xl font-semibold tracking-[-0.03em] text-zinc-100 sm:text-2xl lg:text-[2rem]">
              Privacy by{' '}
              <GradientText
                colors={['#F4F4F5', '#C084FC', '#A855F7', '#F4F4F5']}
                animationSpeed={6}
                className="alice-instrument font-normal italic"
              >
                design,
              </GradientText>{' '}
              spatial precision.
            </h2>
          </div>

          {/* Interactive Pill Stage Switcher */}
          <div className="inline-flex w-fit items-center rounded-full border border-white/[0.09] bg-zinc-950/80 p-1">
            {PIPELINE_STEPS.map((item, idx) => {
              const isSelected = activeStep === idx
              return (
                <button
                  key={item.step}
                  type="button"
                  onClick={() => setActiveStep(idx)}
                  className={`relative rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                    isSelected ? 'text-zinc-950' : 'text-zinc-300 hover:text-white'
                  }`}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="arch-pill-bg"
                      transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                      className="absolute inset-0 rounded-full bg-zinc-100"
                    />
                  )}
                  <span className="relative z-10">
                    {item.step} · {item.shortLabel}
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        {/* 12-Col Clean Studio Grid */}
        <div className="mt-8 grid items-stretch gap-6 lg:grid-cols-12 lg:gap-8">
          {/* Left Stage Cards */}
          <div className="flex flex-col justify-between gap-3.5 lg:col-span-5">
            {PIPELINE_STEPS.map((item, idx) => {
              const Icon = item.icon
              const isCurrent = activeStep === idx
              return (
                <button
                  key={item.step}
                  type="button"
                  onClick={() => setActiveStep(idx)}
                  className={`group relative flex flex-1 flex-col justify-center overflow-hidden rounded-2xl border p-5 text-left transition-all duration-300 ${
                    isCurrent
                      ? 'border-purple-400/40 bg-white/[0.045] shadow-[0_20px_50px_-24px_rgba(168,85,247,0.4)]'
                      : 'border-white/[0.07] bg-[#090A0F]/60 hover:border-white/15 hover:bg-white/[0.025]'
                  }`}
                >
                  {isCurrent && (
                    <motion.span
                      layoutId="arch-stage-rail"
                      className="absolute inset-y-3 left-0 w-[3px] rounded-full bg-gradient-to-b from-purple-300 via-purple-500 to-emerald-400"
                    />
                  )}

                  <div className="flex items-center justify-between gap-2 pl-2">
                    <span className="inline-flex items-center gap-2 aura-mono text-[10px] tracking-[0.16em] text-purple-300 uppercase">
                      <Icon className="h-3.5 w-3.5" />
                      STAGE {item.step}
                    </span>
                    <span className="aura-mono text-[10px] text-zinc-500">{item.tag}</span>
                  </div>

                  <h3 className="mt-2.5 pl-2 text-base font-semibold tracking-tight text-zinc-100 sm:text-lg">
                    {item.title}
                  </h3>
                  <p className="mt-1 pl-2 text-sm leading-relaxed text-zinc-400">{item.body}</p>
                </button>
              )
            })}
          </div>

          {/* Right Single-Canvas Interactive Privacy Stage */}
          <div className="lg:col-span-7">
            <SpotlightCard
              theme="dark"
              spotlightColor="rgba(168, 85, 247, 0.25)"
              intensity={0.14}
              borderGlow={0.4}
              className="relative flex h-full flex-col justify-between rounded-[26px] border border-white/[0.09] bg-[#0A0C11] p-5 sm:p-7"
            >
              <BorderBeam size={140} duration={9} colorFrom="#A855F7" colorTo="#34D399" />
              <DotPattern
                width={20}
                height={20}
                cr={0.7}
                className="text-white/[0.05] [mask-image:radial-gradient(ellipse_at_center,white,transparent_78%)]"
              />

              {/* Top Stage Bar */}
              <div className="relative z-10 flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 text-xs font-medium text-zinc-200">
                  <span className="h-2 w-2 rounded-full bg-emerald-400" />
                  <span>{currentStep.title}</span>
                </span>
                <DecryptedText
                  key={activeStep}
                  text={currentStep.tag}
                  className="aura-mono text-[10px] tracking-[0.16em] text-purple-300 uppercase"
                />
              </div>

              {/* Animated Interactive Architecture Viewport */}
              <div className="relative z-10 mt-4 h-56 w-full overflow-hidden rounded-2xl border border-white/[0.07] bg-[#06070B]/95 sm:h-64">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeStep}
                    initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
                    transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                    className="h-full w-full"
                  >
                    {renderStageVisual()}
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Live Animated Beam Pipeline */}
              <div className="relative z-10">
                <ZeroUploadPipeline activeStep={activeStep} />
              </div>
            </SpotlightCard>
          </div>
        </div>
      </div>

      {/* Part 2: Official React Bits MagicBento (#engine, smooth compositor glow) */}
      <AnimatedContent distance={32} duration={0.65} threshold={0.12}>
        <div id="engine" className="mt-20">
          <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <div className="aura-mono text-[11px] tracking-[0.2em] text-zinc-500 uppercase">
                02 · Detection Matrix
              </div>
              <h3 className="mt-2.5 text-xl font-semibold tracking-[-0.03em] text-zinc-100 sm:text-2xl lg:text-[2rem]">
                Six modules,{' '}
                <span className="alice-instrument font-normal italic text-purple-200">
                  one silent
                </span>{' '}
                bento.
              </h3>
            </div>
            <p className="max-w-xs text-sm text-zinc-400">
              Interactive client-side telemetry engine.
            </p>
          </div>

          <MagicBento
            items={ALICE_BENTO_ITEMS}
            columns={4}
            rowHeight={185}
            gap={16}
            radius={22}
            theme="dark"
            glowColor="168, 85, 247"
            textAutoHide={false}
            enableBorderGlow
            enableSpotlight
            spotlightRadius={320}
            enableStars={false}
            enableTilt={false}
            enableMagnetism={false}
            clickEffect
          />
        </div>
      </AnimatedContent>
    </section>
  )
}
