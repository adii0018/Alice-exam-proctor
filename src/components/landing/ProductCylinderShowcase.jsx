import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Check, Cpu, Lock, Mic, Radio, ShieldCheck, Users } from 'lucide-react'
import { INSTITUTION_MARKS, PRODUCT_FEATURES } from './stageThemeData'

gsap.registerPlugin(ScrollTrigger)

function InstitutionGlyph({ shape }) {
  if (shape === 'diamond') {
    return (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M12 3L21 12L12 21L3 12Z" />
      </svg>
    )
  }
  if (shape === 'rings') {
    return (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <circle cx="9.5" cy="12" r="5.5" />
        <circle cx="14.5" cy="12" r="5.5" />
      </svg>
    )
  }
  if (shape === 'grid') {
    return (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <rect x="4" y="4" width="7" height="7" rx="1.5" />
        <rect x="13" y="4" width="7" height="7" rx="1.5" />
        <rect x="4" y="13" width="7" height="7" rx="1.5" />
        <rect x="13" y="13" width="7" height="7" rx="1.5" />
      </svg>
    )
  }
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M4 16L10 6L15 14L20 8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function CardWindowBar({ title, tag }) {
  return (
    <div className="flex items-center justify-between border-b border-[var(--border)] px-5 py-3.5">
      <div className="flex items-center gap-2">
        <span className="h-2.5 w-2.5 rounded-full bg-red-400/70" />
        <span className="h-2.5 w-2.5 rounded-full bg-amber-400/70" />
        <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/70" />
        <span className="ml-2 text-xs font-medium text-[var(--muted-foreground)]">{title}</span>
      </div>
      <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--accent-ink)]">
        {tag}
      </span>
    </div>
  )
}

/**
 * TrustedMarquee + 3D Product Cylinder Showcase (#product)
 */
export default function ProductCylinderShowcase() {
  const [activeIdx, setActiveIdx] = useState(0)
  const [toneMode, setToneMode] = useState('Balanced')
  const [rulesState, setRulesState] = useState([true, true, true])
  const productRef = useRef(null)

  useEffect(() => {
    const el = productRef.current
    if (!el) return undefined

    const st = ScrollTrigger.create({
      trigger: el,
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
      onUpdate: (self) => {
        const idx = Math.min(3, Math.floor(self.progress * 3.99))
        setActiveIdx(idx)
      },
    })

    return () => st.kill()
  }, [])

  const toggleRule = (idx) => {
    setRulesState((prev) => prev.map((v, i) => (i === idx ? !v : v)))
  }

  return (
    <>
      {/* Section 2: Trusted By Logo Marquee */}
      <section aria-label="Trusted by" className="pt-16 pb-20 sm:pt-20 sm:pb-28">
        <p className="px-4 text-center text-sm text-[var(--muted-foreground)]">
          Universities and exam coordinators run calm assessments with Alice
        </p>

        <div
          className="mx-auto mt-8 max-w-[1120px] overflow-hidden"
          style={{
            maskImage: 'linear-gradient(to right, transparent, black 14%, black 86%, transparent)',
            WebkitMaskImage:
              'linear-gradient(to right, transparent, black 14%, black 86%, transparent)',
          }}
        >
          <div className="flex w-max items-center gap-12 sm:gap-16 animate-stage-marquee">
            {[...INSTITUTION_MARKS, ...INSTITUTION_MARKS].map((item, i) => (
              <div
                key={`${item.name}-${i}`}
                className="flex items-center gap-2.5 text-[var(--foreground)] opacity-45 transition-opacity hover:opacity-80"
              >
                <InstitutionGlyph shape={item.shape} />
                <span className="text-[15px] font-medium tracking-[-0.02em] whitespace-nowrap">
                  {item.name}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 3: Product Showcase (#product, 3D Cylindrical Card Stack) */}
      <section id="product" ref={productRef} className="relative h-[280svh] sm:h-[320svh]">
        <div className="sticky top-0 flex h-svh min-h-[640px] items-center overflow-hidden px-4 sm:px-6 lg:px-8">
          <div className="mx-auto grid w-full max-w-[1200px] items-center gap-10 lg:grid-cols-12 lg:gap-14 xl:gap-20">
            {/* Left Accordion Navigation */}
            <div className="min-w-0 lg:col-span-5">
              <h2 className="text-balance text-[clamp(2rem,3.8vw,3.4rem)] font-normal leading-[1.06] tracking-[-0.04em] text-[var(--foreground)]">
                One workspace for the checks that keep exams fair
              </h2>

              <div className="mt-8 space-y-2 border-t border-[var(--border)] pt-4">
                {PRODUCT_FEATURES.map((feat, idx) => {
                  const isActive = activeIdx === idx
                  return (
                    <button
                      key={feat.id}
                      type="button"
                      onClick={() => setActiveIdx(idx)}
                      className="block w-full border-b border-[var(--border)]/70 py-3.5 text-left transition-colors"
                    >
                      <div className="flex items-baseline gap-4">
                        <span
                          className={`font-mono text-xs tabular-nums transition-colors ${
                            isActive
                              ? 'font-semibold text-[var(--accent)]'
                              : 'text-[var(--muted-foreground)]'
                          }`}
                        >
                          0{feat.num}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div
                            className={`text-base font-medium tracking-[-0.02em] transition-colors sm:text-lg ${
                              isActive
                                ? 'text-[var(--foreground)]'
                                : 'text-[var(--foreground)]/38 hover:text-[var(--foreground)]/70'
                            }`}
                          >
                            {feat.title}
                          </div>
                          <div
                            className={`grid transition-all duration-300 ease-out ${
                              isActive ? 'grid-rows-[1fr] pt-2 opacity-100' : 'grid-rows-[0fr] opacity-0'
                            }`}
                          >
                            <p className="overflow-hidden text-sm leading-relaxed text-[var(--muted-foreground)]">
                              {feat.body}
                            </p>
                          </div>
                        </div>
                      </div>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Right 3D Perspective Rotating App Card Cylinder */}
            <div className="min-w-0 lg:col-span-7" style={{ perspective: '1100px' }}>
              <div className="relative h-[400px] w-full sm:h-[450px]">
                {/* Card 1: Local FaceMesh Vision */}
                <div
                  className="absolute inset-0 overflow-hidden rounded-[26px] border border-[var(--border)] bg-[var(--card)] shadow-[0_50px_120px_-50px_rgba(0,0,0,0.55)] transition-all duration-500 ease-out"
                  style={{
                    transform: `translate3d(0, 0, -420px) rotateX(${(0 - activeIdx) * 38}deg) translate3d(0, 0, 420px)`,
                    opacity: activeIdx === 0 ? 1 : 0,
                    pointerEvents: activeIdx === 0 ? 'auto' : 'none',
                  }}
                >
                  <div className="h-px w-full bg-gradient-to-r from-transparent via-[var(--accent)]/70 to-transparent" />
                  <CardWindowBar title="Alice Vision · Local WASM" tag="468 LANDMARKS" />
                  <div className="flex h-[calc(100%-53px)] flex-col justify-between p-5 sm:p-7">
                    <div className="flex items-center justify-between rounded-2xl border border-[var(--border)] bg-[var(--muted)] px-4 py-3 text-xs sm:text-sm">
                      <span className="text-[var(--foreground)]">Track head yaw &amp; gaze vector locally</span>
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--accent)] text-[var(--accent-foreground)]">
                        <Cpu className="h-3.5 w-3.5" />
                      </span>
                    </div>

                    <div className="rounded-2xl border border-[var(--border)] bg-[var(--background)]/70 p-4 sm:p-5">
                      <div className="font-mono text-[11px] uppercase tracking-wider text-[var(--accent-ink)]">
                        Frame Telemetry · 0 MB Stored
                      </div>
                      <p className="mt-2 text-sm leading-relaxed text-[var(--foreground)]/90">
                        FaceMesh maps 468 spatial points inside browser RAM at 30 FPS. Raw pixels
                        never touch disk or network sockets.
                      </p>
                      <div className="mt-4 flex flex-wrap gap-2">
                        {['Calm', 'Balanced', 'Strict'].map((mode) => (
                          <button
                            key={mode}
                            type="button"
                            onClick={() => setToneMode(mode)}
                            className={`rounded-full px-3.5 py-1 text-xs font-medium transition-colors ${
                              toneMode === mode
                                ? 'bg-[var(--accent)] text-[var(--accent-foreground)]'
                                : 'border border-[var(--border)] text-[var(--muted-foreground)] hover:text-[var(--foreground)]'
                            }`}
                          >
                            {mode}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Card 2: BlazeFace Bystander Guard */}
                <div
                  className="absolute inset-0 overflow-hidden rounded-[26px] border border-[var(--border)] bg-[var(--card)] shadow-[0_50px_120px_-50px_rgba(0,0,0,0.55)] transition-all duration-500 ease-out"
                  style={{
                    transform: `translate3d(0, 0, -420px) rotateX(${(1 - activeIdx) * 38}deg) translate3d(0, 0, 420px)`,
                    opacity: activeIdx === 1 ? 1 : 0,
                    pointerEvents: activeIdx === 1 ? 'auto' : 'none',
                  }}
                >
                  <div className="h-px w-full bg-gradient-to-r from-transparent via-[var(--accent)]/70 to-transparent" />
                  <CardWindowBar title="BlazeFace Guard · Multi-Face" tag="99.9% RECALL" />
                  <div className="space-y-3 p-5 sm:p-7">
                    {[
                      ['candidate_frame.wasm · local buffer', '1 Face'],
                      ['bystander_scan.model · 3.0s window', 'Clear'],
                      ['edge_confidence_gate · 0.994 score', 'Active'],
                    ].map(([file, tag]) => (
                      <div
                        key={file}
                        className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--muted)] px-4 py-2.5 text-xs"
                      >
                        <span className="font-mono text-[var(--foreground)]/85">{file}</span>
                        <span className="rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 font-mono text-[10px] text-[var(--accent-ink)]">
                          {tag}
                        </span>
                      </div>
                    ))}

                    <div className="mt-4 space-y-2 rounded-2xl border border-[var(--border)] bg-[var(--background)]/70 p-4">
                      {[
                        '3.0s temporal buffer eliminates brief room movement spikes',
                        'Zero images saved when bystander alert dispatches',
                        'Confidence metadata logged cleanly to teacher timeline',
                      ].map((line, n) => (
                        <div key={line} className="flex items-start gap-2.5 text-xs text-[var(--muted-foreground)]">
                          <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[var(--accent-soft)] font-mono text-[10px] font-semibold text-[var(--accent-ink)]">
                            {n + 1}
                          </span>
                          <span>{line}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Card 3: Audio Calibration */}
                <div
                  className="absolute inset-0 overflow-hidden rounded-[26px] border border-[var(--border)] bg-[var(--card)] shadow-[0_50px_120px_-50px_rgba(0,0,0,0.55)] transition-all duration-500 ease-out"
                  style={{
                    transform: `translate3d(0, 0, -420px) rotateX(${(2 - activeIdx) * 38}deg) translate3d(0, 0, 420px)`,
                    opacity: activeIdx === 2 ? 1 : 0,
                    pointerEvents: activeIdx === 2 ? 'auto' : 'none',
                  }}
                >
                  <div className="h-px w-full bg-gradient-to-r from-transparent via-[var(--accent)]/70 to-transparent" />
                  <CardWindowBar title="Acoustic Baseline · WebAudio" tag="ROOM CHECK" />
                  <div className="flex h-[calc(100%-53px)] flex-col justify-between p-5 sm:p-7">
                    <div className="ml-auto max-w-[82%] rounded-2xl bg-[var(--muted)] px-4 py-3 text-xs text-[var(--foreground)] sm:text-sm">
                      Calibrate microphone for steady ceiling fan &amp; AC hum?
                    </div>
                    <div className="rounded-2xl border border-[var(--border)] bg-[var(--background)]/75 p-4 sm:p-5">
                      <div className="flex items-center gap-2 text-xs font-medium text-[var(--accent-ink)]">
                        <Mic className="h-3.5 w-3.5" />
                        <span>Baseline sampled: 34 dB ambient floor</span>
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-[var(--muted-foreground)] sm:text-sm">
                        Only sustained voice spikes above calibrated baseline are logged as audio
                        flags. Continuous background noise is ignored automatically.
                      </p>
                      <div className="mt-4 flex flex-wrap gap-2">
                        <span className="rounded-full bg-[var(--accent-soft)] px-3 py-1 font-mono text-[10px] text-[var(--accent-ink)]">
                          1 Mic Check Verified
                        </span>
                        <span className="rounded-full bg-[var(--accent-soft)] px-3 py-1 font-mono text-[10px] text-[var(--accent-ink)]">
                          2 Local Audio Only
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Card 4: Faculty Sync Rules */}
                <div
                  className="absolute inset-0 overflow-hidden rounded-[26px] border border-[var(--border)] bg-[var(--card)] shadow-[0_50px_120px_-50px_rgba(0,0,0,0.55)] transition-all duration-500 ease-out"
                  style={{
                    transform: `translate3d(0, 0, -420px) rotateX(${(3 - activeIdx) * 38}deg) translate3d(0, 0, 420px)`,
                    opacity: activeIdx === 3 ? 1 : 0,
                    pointerEvents: activeIdx === 3 ? 'auto' : 'none',
                  }}
                >
                  <div className="h-px w-full bg-gradient-to-r from-transparent via-[var(--accent)]/70 to-transparent" />
                  <CardWindowBar title="Faculty Dispatch · WebSockets" tag="<50MS SYNC" />
                  <div className="space-y-3 p-5 sm:p-7">
                    {[
                      ['468-Pt Gaze Drift Flag', 'Triggers after 3.0s sustained off-screen look'],
                      ['Fullscreen Visibility Guard', 'Auto-flags after 3 tab exits'],
                      ['Second-Face Bystander Alert', 'Encrypted AES-256 packet under 50ms'],
                    ].map(([title, sub], idx) => {
                      const on = rulesState[idx]
                      return (
                        <div
                          key={title}
                          className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--border)] bg-[var(--background)]/75 px-4 py-3.5"
                        >
                          <div className="min-w-0">
                            <div className="text-sm font-medium text-[var(--foreground)]">{title}</div>
                            <div className="mt-0.5 text-xs text-[var(--muted-foreground)]">{sub}</div>
                          </div>
                          <button
                            type="button"
                            role="switch"
                            aria-checked={on}
                            onClick={() => toggleRule(idx)}
                            className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
                              on ? 'bg-[var(--accent)]' : 'bg-[var(--muted)]'
                            }`}
                          >
                            <span
                              className={`block h-5 w-5 rounded-full bg-white shadow transition-transform ${
                                on ? 'translate-x-5' : 'translate-x-0.5'
                              }`}
                            />
                          </button>
                        </div>
                      )
                    })}
                    <div className="flex items-center justify-between pt-1 font-mono text-[11px] text-[var(--muted-foreground)]">
                      <span className="inline-flex items-center gap-1.5 text-[var(--accent-ink)]">
                        <Check className="h-3.5 w-3.5" /> WebSocket AES-256 ready
                      </span>
                      <span>0 MB raw video</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
