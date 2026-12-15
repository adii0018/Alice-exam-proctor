import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowDown, ArrowRight, Play } from 'lucide-react'
import Laptop3DCanvas from './Laptop3DCanvas'
import StageBackdropShader from './StageBackdropShader'

gsap.registerPlugin(ScrollTrigger)

/**
 * HeroLaptopStage — 220svh sticky 3D Laptop Hero (#stage):
 * - Initial y=0 renders hero headline + CTA + "Scroll to open" + closed laptop peeking at bottom.
 * - Scrolling scrubs CSS vars & Three.js laptop lid opening, revealing giant ALICE wordmark,
 *   radial aurora streaks, and the glowing "See it in action" pill.
 */
export default function HeroLaptopStage({ preset }) {
  const sectionRef = useRef(null)
  const stickyRef = useRef(null)
  const progressRef = useRef(0)

  useEffect(() => {
    const section = sectionRef.current
    const sticky = stickyRef.current
    if (!section || !sticky) return undefined

    const updateVars = (p) => {
      progressRef.current = p
      const copyFade = Math.max(0, 1 - p / 0.28)
      const wordShow = Math.max(0, Math.min(1, (p - 0.3) / 0.35))
      const watchShow = Math.max(0, Math.min(1, (p - 0.62) / 0.22))
      sticky.style.setProperty('--copy', copyFade.toFixed(3))
      sticky.style.setProperty('--word', wordShow.toFixed(3))
      sticky.style.setProperty('--watch', watchShow.toFixed(3))
    }

    updateVars(0)

    const st = ScrollTrigger.create({
      trigger: section,
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
      onUpdate: (self) => updateVars(self.progress),
    })

    return () => st.kill()
  }, [])

  return (
    <section
      id="stage"
      ref={sectionRef}
      className="relative h-[220svh] bg-[var(--stage-floor)] text-[var(--stage-ink)]"
    >
      <div
        ref={stickyRef}
        className="sticky top-0 h-svh min-h-[580px] overflow-hidden"
        style={{ '--copy': 1, '--word': 0, '--watch': 0 }}
      >
        {/* Aurora & Haze WebGL2 Shader Backdrop */}
        <StageBackdropShader preset={preset} progressRef={progressRef} />

        {/* Giant Gradient Display Wordmark Emerging Behind Open Laptop */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-[20%] z-[2] flex items-center justify-center overflow-hidden select-none"
          style={{
            opacity: 'var(--word)',
            transform: 'translate3d(0, calc((1 - var(--word)) * 38px), 0) scale(calc(0.92 + var(--word) * 0.08))',
          }}
        >
          <span
            className="bg-gradient-to-b from-[var(--stage-word-from)] to-[var(--stage-word-to)] bg-clip-text text-[clamp(5.5rem,20vw,18rem)] font-semibold leading-none tracking-[-0.06em] text-transparent opacity-85"
          >
            Alice
          </span>
        </div>

        {/* Radial Shooting Light Streaks Appearing at Full Laptop Open */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[2] flex items-center justify-center"
          style={{ opacity: 'calc(var(--watch) * 0.65)' }}
        >
          <div
            className="h-[520px] w-[760px] rounded-full blur-3xl"
            style={{
              background:
                'radial-gradient(ellipse at center, color-mix(in oklab, var(--stage-streak), transparent 72%) 0%, transparent 70%)',
            }}
          />
        </div>

        {/* Interactive Three.js 3D Laptop Canvas */}
        <div className="absolute inset-0 z-[3]">
          <Laptop3DCanvas mode="open" accentHex={preset.accent} progressRef={progressRef} />
        </div>

        {/* Initial Hero Copy Stack (Fades Out Smoothly as User Scrolls Down) */}
        <div
          className="relative z-[5] mx-auto flex h-full max-w-4xl flex-col items-center justify-center px-5 pb-20 text-center"
          style={{
            opacity: 'var(--copy)',
            transform: 'translate3d(0, calc((1 - var(--copy)) * -36px), 0)',
            pointerEvents: 'auto',
          }}
        >
          <h1 className="max-w-[16ch] text-balance text-[clamp(2.25rem,4.6vw,4.75rem)] font-normal leading-[1.08] tracking-[-0.04em] text-[var(--stage-ink)]">
            What if online exams stayed private on every desk?
          </h1>

          <p className="mt-5 max-w-[46ch] text-pretty text-[16px] leading-relaxed text-[var(--stage-ink)]/70 sm:text-[17px]">
            Alice runs 468-point facial vision and acoustic calibration locally in the browser—with
            zero raw video uploaded to any server.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/auth"
              className="inline-flex h-12 items-center gap-2.5 rounded-full bg-white px-6 text-[15px] font-medium text-black shadow-[0_12px_36px_-10px_rgba(255,255,255,0.45)] transition-transform hover:scale-[1.02]"
            >
              <span>Launch exam room</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        {/* Bottom Scroll Hint at y=0 */}
        <div
          className="pointer-events-none absolute inset-x-0 bottom-14 z-[6] flex justify-center sm:bottom-16"
          style={{ opacity: 'var(--copy)' }}
        >
          <span className="inline-flex items-center gap-1.5 text-[13px] font-normal tracking-tight text-[var(--stage-ink)]/60">
            <span>Scroll</span>
            <ArrowDown className="h-3.5 w-3.5 animate-bounce" />
            <span>to open</span>
          </span>
        </div>

        {/* Floating "See it in action" Pill Below Open Laptop */}
        <div
          className="absolute inset-x-0 bottom-14 z-[6] flex justify-center sm:bottom-16"
          style={{
            opacity: 'var(--watch)',
            transform: 'translate3d(0, calc((1 - var(--watch)) * 18px), 0)',
          }}
        >
          <a
            href="#product"
            className="inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-black/60 px-5 py-2.5 text-[14px] font-medium text-white backdrop-blur-xl transition-all hover:border-[var(--stage-accent)]/60 hover:bg-black/80"
          >
            <Play className="h-3.5 w-3.5 fill-current text-[var(--stage-accent)]" />
            <span>See Alice in action</span>
          </a>
        </div>
      </div>
    </section>
  )
}
