import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { HOW_IT_WORKS_STEPS } from './stageThemeData'

gsap.registerPlugin(ScrollTrigger)

/**
 * IsometricLayersSection (#how-it-works) — Sticky 240svh showcase with a
 * 3D isometric glass layer stack separating along Z on scroll.
 */
export default function IsometricLayersSection() {
  const [activeLayer, setActiveLayer] = useState(0)
  const [lift, setLift] = useState(0.5)
  const [turn, setTurn] = useState(0)
  const sectionRef = useRef(null)

  useEffect(() => {
    const el = sectionRef.current
    if (!el) return undefined

    const st = ScrollTrigger.create({
      trigger: el,
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
      onUpdate: (self) => {
        const p = self.progress
        setLift(Math.min(1, p * 1.15))
        setTurn((p - 0.5) * 1.4)
        setActiveLayer(Math.min(2, Math.floor(p * 2.99)))
      },
    })

    return () => st.kill()
  }, [])

  return (
    <section id="how-it-works" ref={sectionRef} className="relative h-[220svh] sm:h-[240svh]">
      <div className="sticky top-0 flex h-svh min-h-[640px] items-center overflow-hidden px-4 sm:px-6 lg:px-8">
        <div className="mx-auto grid w-full max-w-[1200px] items-center gap-10 lg:grid-cols-12 lg:gap-14">
          {/* Left: 3D Isometric Glass Plate Stack */}
          <div
            className="flex h-[380px] items-center justify-center sm:h-[460px] lg:col-span-6"
            style={{ perspective: '2000px' }}
          >
            <div
              className="relative mt-20 h-56 w-56 sm:mt-24 sm:h-64 sm:w-64"
              style={{
                transformStyle: 'preserve-3d',
                transform: `rotateX(58deg) rotateZ(${(-42 + turn * 14).toFixed(2)}deg)`,
                transition: 'transform 120ms linear',
              }}
            >
              {/* Layer 1 (Bottom): Student Browser Sources */}
              <div
                onClick={() => setActiveLayer(0)}
                className={`absolute inset-0 cursor-pointer rounded-[28px] border bg-[var(--card)]/95 p-5 backdrop-blur-md transition-all duration-300 ${
                  activeLayer === 0
                    ? 'border-[var(--accent)]/85 shadow-[0_0_64px_-12px_var(--accent)]'
                    : 'border-[var(--foreground)]/25 shadow-[0_18px_40px_-20px_rgba(0,0,0,0.85)]'
                }`}
                style={{ transform: 'translateZ(0px)' }}
              >
                <div className="font-mono text-[10px] font-medium uppercase tracking-wider text-[var(--foreground)]/85">
                  01 · Student Browser
                </div>
                <div className="mt-4 grid grid-cols-4 gap-2">
                  {Array.from({ length: 8 }).map((_, i) => (
                    <div
                      key={i}
                      className={`h-8 rounded-lg ${
                        i % 3 === 0
                          ? 'border border-[var(--accent)]/60 bg-[var(--accent-soft)] shadow-[0_0_16px_-4px_var(--accent)]'
                          : 'border border-[var(--foreground)]/15 bg-[var(--foreground)]/10'
                      }`}
                    />
                  ))}
                </div>
              </div>

              {/* Layer 2 (Middle): Local WASM Mesh */}
              <div
                onClick={() => setActiveLayer(1)}
                className={`absolute inset-0 cursor-pointer rounded-[28px] border bg-[var(--card)]/90 p-5 backdrop-blur-md transition-all duration-300 ${
                  activeLayer === 1
                    ? 'border-[var(--accent)]/85 shadow-[0_0_64px_-12px_var(--accent)]'
                    : 'border-[var(--foreground)]/25 shadow-[0_18px_40px_-20px_rgba(0,0,0,0.85)]'
                }`}
                style={{ transform: `translateZ(${(lift * 165).toFixed(1)}px)` }}
              >
                <div className="font-mono text-[10px] font-medium uppercase tracking-wider text-[var(--accent-ink)]">
                  02 · Local WASM Mesh
                </div>
                <div className="mt-5 grid grid-cols-5 gap-3">
                  {Array.from({ length: 15 }).map((_, i) => (
                    <span
                      key={i}
                      className={`h-2.5 w-2.5 rounded-full ${
                        i === 2 || i === 6 || i === 7 || i === 10 || i === 13
                          ? 'bg-[var(--accent)] shadow-[0_0_12px_var(--accent)]'
                          : 'bg-[var(--muted-foreground)]/45'
                      }`}
                    />
                  ))}
                </div>
              </div>

              {/* Layer 3 (Top): Encrypted Faculty Timeline */}
              <div
                onClick={() => setActiveLayer(2)}
                className={`absolute inset-0 cursor-pointer rounded-[28px] border bg-[var(--card)]/95 p-5 backdrop-blur-md transition-all duration-300 ${
                  activeLayer === 2
                    ? 'border-[var(--accent)]/85 shadow-[0_0_64px_-12px_var(--accent)]'
                    : 'border-[var(--foreground)]/25 shadow-[0_18px_40px_-20px_rgba(0,0,0,0.85)]'
                }`}
                style={{ transform: `translateZ(${(lift * 330).toFixed(1)}px)` }}
              >
                <div className="font-mono text-[10px] font-medium uppercase tracking-wider text-[var(--foreground)]">
                  03 · Signed Faculty Log
                </div>
                <div className="mt-4 h-3 w-2/3 rounded-full bg-[var(--accent)]/90 shadow-[0_0_14px_-2px_var(--accent)]" />
                <div className="mt-3 space-y-2.5">
                  <div className="h-2 w-full rounded-full bg-[var(--foreground)]/15" />
                  <div className="h-2 w-5/6 rounded-full bg-[var(--foreground)]/15" />
                  <div className="h-2 w-3/4 rounded-full bg-[var(--foreground)]/15" />
                </div>
              </div>
            </div>
          </div>

          {/* Right: Steps Copy */}
          <div className="min-w-0 lg:col-span-6">
            <h2 className="text-balance text-[clamp(2rem,3.8vw,3.4rem)] font-normal leading-[1.06] tracking-[-0.04em] text-[var(--foreground)]">
              Three layers between a student desk and verified trust
            </h2>

            <div className="mt-8 space-y-5">
              {HOW_IT_WORKS_STEPS.map((step, idx) => {
                const isCurrent = activeLayer === idx
                return (
                  <button
                    key={step.num}
                    type="button"
                    onClick={() => setActiveLayer(idx)}
                    className={`block w-full rounded-2xl border p-5 text-left transition-all ${
                      isCurrent
                        ? 'border-[var(--accent)]/40 bg-[var(--card)] shadow-lg'
                        : 'border-[var(--border)]/60 bg-transparent opacity-60 hover:opacity-90'
                    }`}
                  >
                    <div className="flex items-start gap-4">
                      <span
                        className={`font-mono text-sm font-semibold tabular-nums ${
                          isCurrent ? 'text-[var(--accent)]' : 'text-[var(--muted-foreground)]'
                        }`}
                      >
                        0{step.num}
                      </span>
                      <div>
                        <div className="text-base font-medium text-[var(--foreground)] sm:text-lg">
                          {step.title}
                        </div>
                        <p className="mt-1 text-sm leading-relaxed text-[var(--muted-foreground)]">
                          {step.body}
                        </p>
                      </div>
                    </div>
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
