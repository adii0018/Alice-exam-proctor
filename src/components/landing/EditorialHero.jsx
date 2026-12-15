import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { motion, useReducedMotion } from 'motion/react'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { ShimmerButton } from '@/components/magicui'
import AeroShards from '@/components/reactbits/AeroShards'
import BlurText from '@/components/reactbits/BlurText'
import Magnet from '@/components/reactbits/Magnet'
import CircularText from '@/components/reactbits/official/CircularText'
import RotatingText from '@/components/reactbits/official/RotatingText'
import ShinyText from '@/components/reactbits/official/ShinyText'
import StarBorder from '@/components/reactbits/official/StarBorder'
import { HeroShardsFallback } from './Hero3DScene'
import MetricsMarqueeSection from './MetricsMarqueeSection'

gsap.registerPlugin(ScrollTrigger)

/**
 * Motion-drawn calligraphic ink flourish sweeping beneath the Hero script word.
 */
function CalligraphicFlourish({ prefersReduced }) {
  return (
    <svg
      viewBox="0 0 280 28"
      fill="none"
      aria-hidden="true"
      className="pointer-events-none mx-auto -mt-2 h-5 w-44 sm:-mt-3 sm:h-7 sm:w-64"
    >
      <defs>
        <linearGradient id="alice-flourish-grad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#896ABD" stopOpacity="0.2" />
          <stop offset="45%" stopColor="#C084FC" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#F4F4F5" stopOpacity="0.5" />
        </linearGradient>
      </defs>
      <motion.path
        d="M8 18 C 68 6, 152 4, 268 13 C 232 19, 178 22, 128 20"
        stroke="url(#alice-flourish-grad)"
        strokeWidth="2.2"
        strokeLinecap="round"
        initial={prefersReduced ? { pathLength: 1, opacity: 1 } : { pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: prefersReduced ? 0 : 1.15, delay: 0.45, ease: [0.22, 1, 0.36, 1] }}
      />
    </svg>
  )
}

/**
 * EditorialHero — Calligraphic & Motion-choreographed Hero floating over
 * full-bleed interactive React Bits AeroShards (with Three.js R3F glass shard fallback).
 */
export default function EditorialHero() {
  const [gpuFallback, setGpuFallback] = useState(false)
  const heroViewportRef = useRef(null)
  const contentRef = useRef(null)
  const prefersReduced = useReducedMotion()

  useEffect(() => {
    if (prefersReduced || !heroViewportRef.current || !contentRef.current) return
    const mm = gsap.matchMedia()
    mm.add('(min-width: 1024px)', () => {
      gsap.to(contentRef.current, {
        y: -28,
        opacity: 0.45,
        ease: 'none',
        scrollTrigger: {
          trigger: heroViewportRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      })
    })
    return () => mm.revert()
  }, [prefersReduced])

  return (
    <section id="top" className="relative overflow-x-clip">
      {/* Single Sticky Hero Canvas Spanning Both Calligraphic Stage & Telemetry Deck */}
      <div className="pointer-events-none absolute inset-0 z-0">
        <div className="pointer-events-auto sticky top-0 h-screen w-full overflow-hidden">
          {/* Ambient Violet-Obsidian Studio Glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-20"
            style={{
              background:
                'radial-gradient(ellipse 80% 65% at 50% 42%, rgba(137, 106, 189, 0.17) 0%, rgba(168, 85, 247, 0.09) 42%, rgba(7, 8, 11, 1) 78%)',
            }}
          />

          {/* Full-Bleed Interactive AeroShards (WebGPU) + Three.js Fallback */}
          <div className="pointer-events-auto absolute inset-0 z-0">
            {!gpuFallback ? (
              <AeroShards
                shardColor="#896ABD"
                accentColor="#A855F7"
                placement="full"
                material="glass"
                markers="plus"
                count={620}
                dpr={1.25}
                depthOfField={0}
                glow={0.24}
                grain={0.03}
                vignette={0.32}
                mouseInteraction
                pulseOnClick
                holdToGather
                onError={() => setGpuFallback(true)}
              />
            ) : (
              <HeroShardsFallback />
            )}
          </div>

          {/* Subtle Readability Vignette */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[1]"
            style={{
              background:
                'radial-gradient(circle at 50% 48%, rgba(7,8,11,0.52) 0%, rgba(7,8,11,0.18) 56%, rgba(7,8,11,0.78) 100%)',
            }}
          />
        </div>
      </div>

      {/* Primary Hero Viewport */}
      <div
        ref={heroViewportRef}
        className="relative z-10 flex min-h-[82vh] items-center justify-center pt-24 pb-10 sm:min-h-[84vh] sm:pt-28 sm:pb-12"
      >
        {/* Interactive React Bits CircularText Seal (Desktop Corner) */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-auto absolute bottom-8 right-8 z-20 hidden lg:block"
        >
          <CircularText
            text="ZERO VIDEO UPLOAD • ON-DEVICE AI • "
            spinDuration={24}
            onHover="speedUp"
            size={112}
            fontSize={9.5}
            fontWeight={600}
            letterSpacing={0.08}
            color="rgba(228, 228, 231, 0.68)"
            ring
            ringColor="rgba(168, 85, 247, 0.25)"
            hoverTilt={8}
          >
            <svg width="20" height="20" viewBox="0 0 100 100" fill="none" aria-hidden="true">
              <path
                d="M50 16 C50 16 79 30 79 56 C79 72 66 83 50 83 C50 83 50 51 50 16 Z"
                fill="#F4F4F5"
              />
              <path
                d="M50 16 C50 16 21 30 21 56 C21 72 34 83 50 83 C50 83 50 51 50 16 Z"
                fill="#A855F7"
              />
            </svg>
          </CircularText>
        </motion.div>

        {/* Foreground Calligraphic Editorial Stage */}
        <div
          ref={contentRef}
          className="pointer-events-none relative z-10 mx-auto max-w-5xl px-4 text-center will-change-transform sm:px-6 lg:px-8"
        >
        {/* Top Tagline Pill */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="inline-flex items-center gap-2.5 rounded-full border border-purple-300/20 bg-black/55 px-4 py-1.5 shadow-[0_0_30px_-10px_rgba(168,85,247,0.45)] backdrop-blur-md"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
          <ShinyText
            text="PRIVACY-FIRST AI PROCTOR"
            color="#d4d4d8"
            shineColor="#f5d0fe"
            speed={3}
            className="aura-mono text-[10px] tracking-[0.18em] uppercase"
          />
          <span className="hidden h-3 w-px bg-white/15 sm:inline-block" />
          <span className="hidden aura-script text-base leading-none text-purple-200 sm:inline-block">
            zero video uploaded
          </span>
        </motion.div>

        {/* Refined 2-Line Editorial & Calligraphic Tagline Lockup */}
        <h1 className="mt-6 text-[2.1rem] font-semibold leading-[1.06] tracking-[-0.04em] text-zinc-50 sm:text-[3.2rem] lg:text-[3.9rem]">
          <span className="flex items-baseline justify-center gap-x-2.5 whitespace-nowrap">
            <BlurText text="Trusted exams," delay={40} className="justify-center text-white" />
          </span>

          <span className="mt-1 flex flex-wrap items-baseline justify-center gap-x-3.5 gap-y-0.5 sm:mt-1.5">
            <span className="alice-instrument text-[2.25rem] font-normal italic text-zinc-300 sm:text-[3.35rem] lg:text-[4.05rem]">
              built for
            </span>

            <span className="relative inline-flex flex-col items-center">
              <RotatingText
                texts={['privacy.', 'clarity.', 'calm.', 'scale.']}
                effect="slide"
                splitBy="words"
                blur={0}
                highlight={false}
                rotationInterval={2700}
                mainClassName="aura-calligraphy overflow-hidden justify-center text-[2.5rem] sm:text-[3.6rem] lg:text-[4.35rem] font-bold leading-[1.15] tracking-normal text-purple-200 drop-shadow-[0_0_28px_rgba(168,85,247,0.42)] px-2.5 py-0.5"
              />
              <CalligraphicFlourish prefersReduced={Boolean(prefersReduced)} />
            </span>
          </span>
        </h1>

        {/* Clean High-Contrast Sub-Tagline */}
        <motion.p
          initial={prefersReduced ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto mt-5 max-w-xl text-sm leading-relaxed text-zinc-400 sm:text-[1.05rem]"
        >
          <span className="font-medium text-zinc-100">Zero raw video uploaded.</span> 468-point
          local vision and smart audio verify focus on-device—syncing encrypted alerts in{' '}
          <span className="font-medium text-purple-200">&lt;50ms</span>.
        </motion.p>

        {/* Perfectly Centered Actions */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.28, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-auto mt-8 flex flex-wrap items-center justify-center gap-3.5 sm:gap-4"
        >
          <Magnet padding={52} magnetStrength={4.5}>
            <Link to="/auth">
              <ShimmerButton
                shimmerColor="#C084FC"
                background="linear-gradient(180deg, rgba(24,24,27,0.94) 0%, rgba(9,9,11,0.98) 100%)"
                className="border-purple-400/35 px-7 py-3.5 text-sm font-medium"
              >
                <span>Launch Exam Room</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </ShimmerButton>
            </Link>
          </Magnet>

          <StarBorder
            as="a"
            href="#architecture"
            color="#C084FC"
            borderColor="rgba(255,255,255,0.16)"
            backgroundColor="rgba(9,9,11,0.72)"
            radius={999}
            duration={5.2}
            thickness={1.2}
            className="px-6 py-3.5 text-sm font-medium backdrop-blur-md"
          >
            Explore Architecture
          </StarBorder>
        </motion.div>

        {/* Frosted Portal Pills */}
        <div className="pointer-events-auto mt-8 flex flex-wrap items-center justify-center gap-2.5">
          {[
            { label: 'Syllabus Hub', to: '/syllabus' },
            { label: 'PYQ Archive', to: '/pyq' },
            { label: 'CBSE 10 & 12', to: '/cbse' },
          ].map((portal) => (
            <Link
              key={portal.to}
              to={portal.to}
              className="group inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-black/40 px-3.5 py-1.5 text-xs font-medium text-zinc-300 backdrop-blur-md transition-all hover:border-purple-400/35 hover:bg-purple-500/[0.09] hover:text-purple-100"
            >
              <span>{portal.label}</span>
              <ArrowUpRight className="h-3 w-3 text-zinc-500 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-purple-300" />
            </Link>
          ))}
        </div>
        </div>
      </div>

      {/* Creative Telemetry Showcase — Hosted Directly Over the Same Hero Canvas */}
      <MetricsMarqueeSection />
    </section>
  )
}
