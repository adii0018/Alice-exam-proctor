import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { motion, useReducedMotion } from 'motion/react'
import { Lock, Radio, ShieldCheck, Sparkles } from 'lucide-react'
import { BorderBeam, DotPattern, NumberTicker } from '@/components/magicui'
import DecryptedText from '@/components/reactbits/DecryptedText'
import ScrollVelocityText from '@/components/reactbits/ScrollVelocityText'
import TiltedCard from '@/components/reactbits/TiltedCard'
import GradientText from '@/components/reactbits/official/GradientText'
import { HERO_METRICS, MARQUEE_PILLARS } from './landingData'

gsap.registerPlugin(ScrollTrigger)

const CARD_CONFIGS = [
  { code: '01 · VISION', featured: false, icon: Sparkles },
  { code: '02 · SYNC', featured: true, icon: Radio },
  { code: '03 · PRIVACY', featured: false, icon: Lock },
  { code: '04 · FILTER', featured: false, icon: ShieldCheck },
]

function LandmarkConstellation() {
  return (
    <div className="mt-5 pt-3 border-t border-white/[0.06]">
      <svg viewBox="0 0 160 28" className="h-6 w-full" fill="none" aria-hidden="true">
        <path
          d="M8 14 L38 5 L80 10 L122 5 L152 14 L122 23 L80 18 L38 23 Z"
          stroke="rgba(168,85,247,0.4)"
          strokeWidth="1"
        />
        {[
          [8, 14],
          [38, 5],
          [38, 23],
          [80, 10],
          [80, 18],
          [122, 5],
          [122, 23],
          [152, 14],
        ].map(([cx, cy], idx) => (
          <circle
            key={idx}
            cx={cx}
            cy={cy}
            r={idx === 3 || idx === 4 ? 2.1 : 1.5}
            fill={idx % 2 === 0 ? '#C084FC' : '#F4F4F5'}
          />
        ))}
      </svg>
    </div>
  )
}

function SyncPulseWaveform({ prefersReduced }) {
  const bars = [0.4, 0.85, 0.55, 1, 0.65, 0.9]
  return (
    <div className="mt-5 flex items-center justify-between pt-3 border-t border-white/[0.06]">
      <div className="flex h-6 items-end gap-1.5" aria-hidden="true">
        {bars.map((height, idx) => (
          <motion.span
            key={idx}
            className="w-1.5 origin-bottom rounded-full bg-gradient-to-t from-purple-500/75 to-zinc-100"
            style={{ height: `${Math.round(height * 22)}px` }}
            animate={prefersReduced ? undefined : { scaleY: [0.45, 1, 0.5, 0.9, 0.45] }}
            transition={{ duration: 1.8, repeat: Infinity, delay: idx * 0.14, ease: 'easeInOut' }}
          />
        ))}
      </div>
      <span className="h-2 w-2 rounded-full bg-emerald-400" />
    </div>
  )
}

function LocalPrivacyLine() {
  return (
    <div className="mt-5 flex items-center gap-2.5 pt-3.5 border-t border-white/[0.06]">
      <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
      <div className="h-1 flex-1 overflow-hidden rounded-full bg-white/[0.07]">
        <div className="h-full w-1/3 rounded-full bg-emerald-400/50" />
      </div>
      <span className="aura-mono text-[10px] text-zinc-400">0B</span>
    </div>
  )
}

function TemporalBufferMeter({ prefersReduced }) {
  return (
    <div className="mt-5 pt-4 border-t border-white/[0.06]">
      <div className="grid grid-cols-3 gap-1.5">
        {[0, 1, 2].map((idx) => (
          <div key={idx} className="overflow-hidden rounded-full bg-white/[0.08]">
            <motion.div
              initial={prefersReduced ? { scaleX: 1 } : { scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.65, delay: 0.15 + idx * 0.12, ease: [0.22, 1, 0.36, 1] }}
              style={{ transformOrigin: 'left center' }}
              className={`h-1.5 rounded-full ${
                idx === 2
                  ? 'bg-gradient-to-r from-purple-400 to-emerald-400'
                  : 'bg-purple-400/75'
              }`}
            />
          </div>
        ))}
      </div>
    </div>
  )
}

/**
 * MetricsMarqueeSection — Airy glass telemetry cards hosted directly on
 * the single unified Hero AeroShards / Three.js canvas stage.
 */
export default function MetricsMarqueeSection() {
  const sectionRef = useRef(null)
  const [activeCard, setActiveCard] = useState(1)
  const prefersReduced = useReducedMotion()

  useEffect(() => {
    if (prefersReduced || !sectionRef.current) return
    const ctx = gsap.context(() => {
      gsap.from('.manifesto-reveal', {
        y: 20,
        opacity: 0,
        duration: 0.7,
        ease: 'power3.out',
        scrollTrigger: { trigger: sectionRef.current, start: 'top 86%', once: true },
      })
      gsap.from('.metric-cell', {
        y: 20,
        opacity: 0,
        duration: 0.6,
        stagger: 0.08,
        ease: 'power3.out',
        scrollTrigger: { trigger: sectionRef.current, start: 'top 82%', once: true },
      })
    }, sectionRef)
    return () => ctx.revert()
  }, [prefersReduced])

  const renderCardVisual = (idx) => {
    if (idx === 0) return <LandmarkConstellation />
    if (idx === 1) return <SyncPulseWaveform prefersReduced={Boolean(prefersReduced)} />
    if (idx === 2) return <LocalPrivacyLine />
    return <TemporalBufferMeter prefersReduced={Boolean(prefersReduced)} />
  }

  return (
    <div ref={sectionRef} className="relative z-10 pt-6 sm:pt-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="h-px w-full bg-gradient-to-r from-transparent via-white/[0.12] to-transparent" />
      </div>

      {/* Minimal Header */}
      <div className="mx-auto max-w-7xl px-4 pt-12 pb-8 sm:px-6 sm:pt-14 sm:pb-9 lg:px-8">
        <div className="manifesto-reveal flex flex-col items-start justify-between gap-3 lg:flex-row lg:items-end">
          <div>
            <div className="aura-mono text-[11px] tracking-[0.18em] text-zinc-400 uppercase">
              On-Device Telemetry
            </div>
            <h2 className="mt-2.5 text-xl font-semibold tracking-[-0.03em] text-zinc-50 sm:text-2xl lg:text-[2rem]">
              Zero video uploaded.{' '}
              <GradientText
                colors={['#F4F4F5', '#C084FC', '#A855F7', '#F4F4F5']}
                animationSpeed={7}
                className="alice-instrument font-normal italic"
              >
                Pure client vision.
              </GradientText>
            </h2>
          </div>

          <span className="aura-script text-lg text-purple-200/85 sm:text-xl">
            processed locally, verified in ms
          </span>
        </div>
      </div>

      {/* 4 Clean Glass Telemetry Cards */}
      <div className="mx-auto max-w-7xl px-4 pb-12 sm:px-6 sm:pb-16 lg:px-8">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
          {HERO_METRICS.map((metric, idx) => {
            const cfg = CARD_CONFIGS[idx]
            const Icon = cfg.icon
            const isHighlighted = activeCard === idx || cfg.featured

            return (
              <div
                key={metric.label}
                className="metric-cell pointer-events-auto"
                onMouseEnter={() => setActiveCard(idx)}
              >
                <TiltedCard rotateAmplitude={5} scaleOnHover={1.015}>
                  <div
                    className={`relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border p-6 backdrop-blur-xl transition-colors duration-300 ${
                      isHighlighted
                        ? 'border-purple-400/35 bg-[#090A10]/70 shadow-[0_24px_60px_-24px_rgba(168,85,247,0.36)]'
                        : 'border-white/[0.09] bg-[#08090E]/58 hover:border-white/20'
                    }`}
                  >
                    {cfg.featured && (
                      <BorderBeam
                        size={140}
                        duration={9}
                        colorFrom="#A855F7"
                        colorTo="#E4E4E7"
                      />
                    )}
                    <DotPattern
                      width={20}
                      height={20}
                      cr={0.7}
                      className="text-white/[0.07] [mask-image:radial-gradient(ellipse_at_top_right,white,transparent_70%)]"
                    />

                    {/* Top Row */}
                    <div className="relative z-10 flex items-center justify-between">
                      <DecryptedText
                        text={cfg.code}
                        speed={30}
                        maxIterations={8}
                        className="aura-mono text-[10px] tracking-[0.16em] text-zinc-400 uppercase"
                      />
                      <Icon
                        className={`h-4 w-4 ${
                          isHighlighted ? 'text-purple-300' : 'text-zinc-500'
                        }`}
                      />
                    </div>

                    {/* Focal Stat */}
                    <div className="relative z-10 mt-6">
                      <div className="text-3xl font-semibold tracking-[-0.035em] text-white sm:text-4xl">
                        <NumberTicker
                          value={metric.value}
                          prefix={metric.prefix || ''}
                          suffix={metric.suffix || ''}
                          decimalPlaces={metric.decimalPlaces || 0}
                          delay={idx * 0.08}
                        />
                      </div>
                      <div className="mt-2 text-sm font-medium text-zinc-100">{metric.label}</div>
                      <div className="mt-0.5 text-xs text-zinc-400">{metric.detail}</div>
                    </div>

                    {/* Minimal Micro-Visual */}
                    <div className="relative z-10">{renderCardVisual(idx)}</div>
                  </div>
                </TiltedCard>
              </div>
            )
          })}
        </div>
      </div>

      {/* Smooth Kinetic Ribbon Blending Out */}
      <div className="relative border-t border-white/[0.08] bg-gradient-to-b from-[#07080B]/35 to-[#07080B]/95 backdrop-blur-sm">
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-[#07080B] to-transparent sm:w-28" />
        <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-[#07080B] to-transparent sm:w-28" />
        <ScrollVelocityText items={MARQUEE_PILLARS} />
      </div>
    </div>
  )
}
