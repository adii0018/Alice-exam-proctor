'use client'

import { useEffect, useRef, useState } from 'react'

function getStatusCaption(pct) {
  if (pct < 35) return 'SHARPENING HB PENCIL...'
  if (pct < 70) return 'CHECKING DUST-FREE ERASER...'
  if (pct < 100) return 'ALIGNING DESK SCALE & SHEET...'
  return 'EXAM DESK READY — OPENING'
}

/**
 * FullPageLoader — Kinetic Calligraphy & Origami Dossier Preloader.
 * Draws the continuous "Alice" ink script with integrated stationery tools,
 * counts up 000 -> 100%, and sweeps open staggered diagonal paper curtains.
 */
export default function FullPageLoader({ onComplete }) {
  const [visible, setVisible] = useState(true)
  const [drawn, setDrawn] = useState(false)
  const [exiting, setExiting] = useState(false)
  const [revealed, setRevealed] = useState(false)
  const [pct, setPct] = useState(0)

  const preloaderRef = useRef(null)
  const deckRef = useRef(null)
  const onCompleteRef = useRef(onComplete)
  onCompleteRef.current = onComplete

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced) {
      setDrawn(true)
      setPct(100)
      const quickTimer = setTimeout(() => {
        setVisible(false)
        onCompleteRef.current?.()
      }, 250)
      return () => clearTimeout(quickTimer)
    }

    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    let rafId = null
    const timers = []

    // 1. Draw Calligraphic Ink Signature & Reveal Integrated Stationery
    timers.push(
      setTimeout(() => {
        setDrawn(true)
      }, 90)
    )

    // 2. Smooth Calibration Counter (000 -> 100%)
    timers.push(
      setTimeout(() => {
        const duration = 2250
        const start = performance.now()
        const easeOutQuint = (t) => 1 - Math.pow(1 - t, 5)

        const tick = (now) => {
          const linear = Math.min((now - start) / duration, 1)
          const nextPct = Math.round(easeOutQuint(linear) * 100)
          setPct(nextPct)

          if (linear < 1) {
            rafId = requestAnimationFrame(tick)
          } else {
            setPct(100)

            // 3. Fade out foreground content & sweep open Diagonal Editorial Curtains
            timers.push(
              setTimeout(() => {
                setExiting(true)

                timers.push(
                  setTimeout(() => {
                    setRevealed(true)

                    // 4. Unmount cleanly
                    timers.push(
                      setTimeout(() => {
                        document.body.style.overflow = prevOverflow
                        setVisible(false)
                        window.dispatchEvent(new CustomEvent('alice:preloaderComplete'))
                        onCompleteRef.current?.()
                      }, 1120)
                    )
                  }, 220)
                )
              }, 320)
            )
          }
        }

        rafId = requestAnimationFrame(tick)
      }, 240)
    )

    return () => {
      if (rafId) cancelAnimationFrame(rafId)
      timers.forEach((id) => clearTimeout(id))
      document.body.style.overflow = prevOverflow
    }
  }, [])

  // Interactive 3D tilt on desktop & mobile touch
  useEffect(() => {
    const preloader = preloaderRef.current
    const deck = deckRef.current
    if (!preloader || !deck || !visible) return

    const tilt = (x, y) => {
      const nx = (x / window.innerWidth - 0.5) * 2
      const ny = (y / window.innerHeight - 0.5) * 2
      deck.style.transform = `rotateX(${(-ny * 5).toFixed(2)}deg) rotateY(${(nx * 6).toFixed(2)}deg)`
    }

    const reset = () => {
      deck.style.transform = 'rotateX(0deg) rotateY(0deg)'
    }

    const onMouseMove = (e) => tilt(e.clientX, e.clientY)
    const onTouchMove = (e) => {
      if (e.touches?.[0]) tilt(e.touches[0].clientX, e.touches[0].clientY)
    }

    preloader.addEventListener('mousemove', onMouseMove, { passive: true })
    preloader.addEventListener('mouseleave', reset, { passive: true })
    preloader.addEventListener('touchmove', onTouchMove, { passive: true })
    preloader.addEventListener('touchend', reset, { passive: true })

    return () => {
      preloader.removeEventListener('mousemove', onMouseMove)
      preloader.removeEventListener('mouseleave', reset)
      preloader.removeEventListener('touchmove', onTouchMove)
      preloader.removeEventListener('touchend', reset)
    }
  }, [visible])

  if (!visible) return null

  return (
    <div
      ref={preloaderRef}
      id="alice-preloader"
      role="status"
      aria-live="polite"
      aria-label="Loading Alice Exam Proctor"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        overflow: 'hidden',
        perspective: '1400px',
        fontFamily: "var(--font-sans), 'Plus Jakarta Sans', sans-serif",
        color: '#14161D',
      }}
    >
      <style>{`
        .alice-paper-grain {
          position: absolute;
          inset: 0;
          z-index: 4;
          pointer-events: none;
          opacity: 0.55;
          background-image:
            radial-gradient(circle at 50% 42%, rgba(217, 155, 38, 0.12), transparent 58%),
            radial-gradient(rgba(20, 22, 29, 0.09) 0.75px, transparent 0.75px),
            linear-gradient(to bottom, transparent 31px, rgba(59, 73, 223, 0.045) 32px);
          background-size: 100% 100%, 16px 16px, 100% 32px;
        }
        .alice-curtain-sheet {
          position: absolute;
          inset: -12% -15%;
          will-change: transform;
          transform: skewY(-5deg) translate3d(0, 0, 0);
          transition: transform 0.95s cubic-bezier(0.76, 0, 0.24, 1);
        }
        .alice-curtain-sheet.back {
          background: linear-gradient(135deg, #D99B26 0%, #B47B16 100%);
          z-index: 1;
          transition-delay: 0.16s;
        }
        .alice-curtain-sheet.mid {
          background: linear-gradient(135deg, #1E2448 0%, #14161D 100%);
          z-index: 2;
          transition-delay: 0.08s;
        }
        .alice-curtain-sheet.front {
          background: linear-gradient(165deg, #FCF9F2 0%, #F3EDE0 100%);
          z-index: 3;
          transition-delay: 0s;
          box-shadow: 0 24px 60px rgba(20, 22, 29, 0.22);
        }
        .alice-curtain-sheet.is-revealed {
          transform: skewY(-5deg) translate3d(0, -118%, 0);
        }
        .alice-stage-layer {
          position: relative;
          z-index: 10;
          transition: opacity 0.45s ease, transform 0.65s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .alice-stage-layer.is-exiting {
          opacity: 0;
          transform: scale(0.95) translateY(-14px);
        }
        .alice-ink-stroke {
          stroke-dasharray: 920;
          stroke-dashoffset: 920;
          transition: stroke-dashoffset 1.65s cubic-bezier(0.22, 1, 0.36, 1);
        }
        .alice-ink-stroke.is-drawn {
          stroke-dashoffset: 0;
        }
        .alice-ink-flourish {
          stroke-dasharray: 420;
          stroke-dashoffset: 420;
          transition: stroke-dashoffset 1.2s cubic-bezier(0.22, 1, 0.36, 1) 0.45s;
        }
        .alice-ink-flourish.is-drawn {
          stroke-dashoffset: 0;
        }
        .alice-serif-mask {
          overflow: hidden;
          display: inline-block;
        }
        .alice-serif-rise {
          display: inline-block;
          transform: translateY(110%);
          opacity: 0;
          transition: transform 0.85s cubic-bezier(0.16, 1, 0.3, 1) 250ms, opacity 0.6s ease 250ms;
        }
        .alice-serif-rise.is-in {
          transform: translateY(0%);
          opacity: 1;
        }
        .alice-inline-stationery {
          opacity: 0;
          transform: scale(0.6) translateY(10px);
          transition: opacity 0.65s cubic-bezier(0.16, 1, 0.3, 1), transform 0.75s cubic-bezier(0.16, 1, 0.3, 1);
          filter: drop-shadow(0 8px 16px rgba(18, 19, 22, 0.14));
        }
        .alice-inline-stationery.is-dealt {
          opacity: 1;
          transform: scale(1) translateY(0);
        }
        @keyframes alicePencilSketch {
          0%, 100% { transform: translate(0, 0) rotate(-6deg); }
          50% { transform: translate(8px, -3px) rotate(2deg); }
        }
        .alice-stationery-pencil {
          transform-origin: bottom left;
          animation: alicePencilSketch 2.1s ease-in-out infinite;
        }
        @keyframes aliceEraserBob {
          0%, 100% { transform: translateY(0) rotate(-12deg); }
          50% { transform: translateY(-4px) rotate(-6deg); }
        }
        .alice-stationery-eraser {
          transform-origin: center center;
          animation: aliceEraserBob 2.4s ease-in-out infinite;
        }
        @keyframes aliceScaleSlide {
          0%, 100% { transform: translateX(-3px) rotate(-2deg); }
          50% { transform: translateX(3px) rotate(-1deg); }
        }
        .alice-stationery-ruler {
          transform-origin: center center;
          animation: aliceScaleSlide 2.6s ease-in-out infinite;
        }
        @keyframes aliceSparkleFloat {
          0%, 100% { transform: scale(0.85) rotate(0deg); opacity: 0.45; }
          50% { transform: scale(1.15) rotate(18deg); opacity: 0.95; }
        }
        .alice-atelier-sparkle {
          animation: aliceSparkleFloat 3.2s ease-in-out infinite;
        }
      `}</style>

      {/* Staggered Diagonal Editorial Curtain Layers */}
      <div className={`alice-curtain-sheet back ${revealed ? 'is-revealed' : ''}`} />
      <div className={`alice-curtain-sheet mid ${revealed ? 'is-revealed' : ''}`} />
      <div className={`alice-curtain-sheet front ${revealed ? 'is-revealed' : ''}`} />
      <div
        className={`alice-paper-grain alice-stage-layer ${exiting ? 'is-exiting' : ''}`}
        aria-hidden="true"
      />

      {/* Top Editorial Header */}
      <header
        className={`alice-stage-layer flex items-center justify-between px-5 pt-5 sm:px-10 sm:pt-8 ${
          exiting ? 'is-exiting' : ''
        }`}
      >
        <div className="inline-flex items-center gap-2.5 rounded-full border border-[#14161D]/12 bg-[#FFFDF9]/85 px-3.5 py-1.5 shadow-sm backdrop-blur-sm">
          <span className="inline-block h-2 w-2 rounded-full bg-[#3B49DF]" />
          <span className="aura-mono text-[11px] sm:text-xs font-medium tracking-[0.18em] text-[#14161D] uppercase">
            ALICE • AI PROCTOR
          </span>
        </div>

        <div className="aura-mono rounded-full border border-[#D99B26]/40 bg-[#FFFDF9]/90 px-3.5 py-1.5 text-[10px] sm:text-[11px] font-medium tracking-[0.14em] text-[#8A5A08] uppercase shadow-sm">
          ✦ ZERO-VIDEO PRIVACY
        </div>
      </header>

      {/* Center Stage: Hand-Drawn Calligraphic Wordmark + Integrated Stationery */}
      <main
        className={`alice-stage-layer flex flex-1 flex-col items-center justify-center px-4 text-center ${
          exiting ? 'is-exiting' : ''
        }`}
      >
        <div
          ref={deckRef}
          id="origami-deck"
          style={{ transformStyle: 'preserve-3d', transition: 'transform 0.2s ease-out' }}
          className="relative w-full max-w-[310px] sm:max-w-[450px] rounded-[2rem] border border-[#14161D]/10 bg-[#FFFDF8]/75 px-5 pt-6 pb-4 sm:px-8 sm:pt-8 sm:pb-5 shadow-[0_20px_50px_rgba(20,22,29,0.06)] backdrop-blur-sm"
        >
          {/* Corner Drafting Stars */}
          <svg
            className="alice-atelier-sparkle pointer-events-none absolute top-4 right-5 h-4 w-4 text-[#D99B26]"
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M12 2L14.2 9.8L22 12L14.2 14.2L12 22L9.8 14.2L2 12L9.8 9.8L12 2Z" />
          </svg>
          <svg
            className="alice-atelier-sparkle pointer-events-none absolute bottom-5 left-5 h-3.5 w-3.5 text-[#3B49DF]/70"
            style={{ animationDelay: '1.4s' }}
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M12 2L14.2 9.8L22 12L14.2 14.2L12 22L9.8 14.2L2 12L9.8 9.8L12 2Z" />
          </svg>

          {/* Floating Eraser */}
          <div
            className={`alice-inline-stationery pointer-events-none absolute -top-4 left-3 sm:-top-5 sm:left-5 z-20 ${
              drawn ? 'is-dealt' : ''
            }`}
            style={{ transitionDelay: '320ms' }}
            aria-hidden="true"
          >
            <svg className="alice-stationery-eraser h-9 w-9 sm:h-11 sm:w-11" viewBox="0 0 36 36" fill="none">
              <rect
                x="5"
                y="11"
                width="26"
                height="14"
                rx="4"
                transform="rotate(-14 18 18)"
                fill="#F472B6"
                stroke="#121316"
                strokeWidth="2"
              />
              <path
                d="M17.5 8.8L26.8 6.4C28.9 5.9 31.1 7.2 31.6 9.3L33 15C33.5 17.1 32.2 19.3 30.1 19.8L20.8 22.2L17.5 8.8Z"
                fill="#60A5FA"
                stroke="#121316"
                strokeWidth="2"
                strokeLinejoin="round"
              />
              <rect
                x="12.5"
                y="9.8"
                width="7.5"
                height="14.2"
                transform="rotate(-14 16 17)"
                fill="#FFFFFF"
                stroke="#121316"
                strokeWidth="1.8"
              />
            </svg>
          </div>

          {/* Floating HB Pencil */}
          <div
            className={`alice-inline-stationery pointer-events-none absolute bottom-2 -right-2 sm:bottom-3 sm:-right-4 z-20 ${
              drawn ? 'is-dealt' : ''
            }`}
            style={{ transitionDelay: '480ms' }}
            aria-hidden="true"
          >
            <svg className="alice-stationery-pencil h-10 w-10 sm:h-12 sm:w-12" viewBox="0 0 36 36" fill="none">
              <path
                d="M24 5.5L30.5 12L12.5 30L4.5 31.5L6 23.5L24 5.5Z"
                fill="#FBBF24"
                stroke="#121316"
                strokeWidth="2"
                strokeLinejoin="round"
              />
              <path d="M21 8.5L27.5 15" stroke="#121316" strokeWidth="2" />
              <path
                d="M24 5.5L26.8 2.7C28 1.5 29.9 1.5 31.1 2.7L33.3 4.9C34.5 6.1 34.5 8 33.3 9.2L30.5 12"
                fill="#F472B6"
                stroke="#121316"
                strokeWidth="2"
                strokeLinejoin="round"
              />
              <path
                d="M6 23.5L12.5 30L4.5 31.5L6 23.5Z"
                fill="#FDE68A"
                stroke="#121316"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
              <path d="M5 28.8L7.2 31L4.5 31.5L5 28.8Z" fill="#121316" />
            </svg>
          </div>

          <svg viewBox="0 0 420 155" className="h-auto w-full overflow-visible" aria-label="Alice Calligraphy">
            <defs>
              <linearGradient id="alice-fountain-ink" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#14161D" />
                <stop offset="65%" stopColor="#1E2756" />
                <stop offset="100%" stopColor="#3B49DF" />
              </linearGradient>
              <linearGradient id="alice-gold-swash" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#3B49DF" />
                <stop offset="55%" stopColor="#D99B26" />
                <stop offset="100%" stopColor="#3B49DF" />
              </linearGradient>
            </defs>

            <path
              className={`alice-ink-stroke ${drawn ? 'is-drawn' : ''}`}
              d="M 52 104 C 66 56, 86 24, 98 24 C 108 24, 106 78, 108 104 M 62 76 C 82 72, 106 68, 124 64 C 142 58, 162 28, 166 20 C 168 16, 160 18, 156 32 C 150 54, 148 92, 162 100 C 174 106, 192 84, 198 68 C 196 84, 196 100, 206 102 C 216 104, 228 88, 236 74 C 248 62, 264 60, 270 68 C 260 62, 244 68, 242 86 C 240 100, 254 106, 272 96 C 292 86, 316 74, 322 64 C 326 58, 316 56, 308 66 C 300 76, 302 98, 322 100 C 340 102, 362 88, 378 76"
              fill="none"
              stroke="url(#alice-fountain-ink)"
              strokeWidth="4.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle
              cx="201"
              cy="46"
              r="3.6"
              fill="#D99B26"
              stroke="#14161D"
              strokeWidth="1.2"
              style={{ opacity: drawn ? 1 : 0, transition: 'opacity 0.4s ease 0.85s' }}
            />
            <path
              className={`alice-ink-flourish ${drawn ? 'is-drawn' : ''}`}
              d="M 74 122 C 155 112, 255 114, 358 124"
              fill="none"
              stroke="url(#alice-gold-swash)"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <g className="alice-stationery-ruler">
              <rect
                x="135"
                y="131"
                width="142"
                height="14"
                rx="3.5"
                fill="#FDE68A"
                stroke="#121316"
                strokeWidth="1.8"
              />
              <line x1="152" y1="131" x2="152" y2="137" stroke="#121316" strokeWidth="1.5" strokeLinecap="round" />
              <line x1="168" y1="131" x2="168" y2="135" stroke="#121316" strokeWidth="1.5" strokeLinecap="round" />
              <line x1="184" y1="131" x2="184" y2="138" stroke="#121316" strokeWidth="1.5" strokeLinecap="round" />
              <line x1="200" y1="131" x2="200" y2="135" stroke="#121316" strokeWidth="1.5" strokeLinecap="round" />
              <line x1="216" y1="131" x2="216" y2="138" stroke="#121316" strokeWidth="1.5" strokeLinecap="round" />
              <line x1="232" y1="131" x2="232" y2="135" stroke="#121316" strokeWidth="1.5" strokeLinecap="round" />
              <line x1="248" y1="131" x2="248" y2="137" stroke="#121316" strokeWidth="1.5" strokeLinecap="round" />
            </g>
          </svg>
        </div>

        {/* Editorial Serif Subtitle */}
        <div className="mt-4 sm:mt-5">
          <span className="alice-serif-mask">
            <span
              className={`alice-serif-rise italic text-2xl sm:text-4xl tracking-tight text-[#14161D] ${
                drawn ? 'is-in' : ''
              }`}
              style={{
                fontFamily: "var(--font-instrument), 'Instrument Serif', Georgia, serif",
              }}
            >
              Intelligent Online Exam Proctoring
            </span>
          </span>
        </div>
      </main>

      {/* Bottom Editorial Footer: Thin Ink Line + Serif Counter */}
      <footer
        className={`alice-stage-layer px-5 pb-5 sm:px-10 sm:pb-8 ${exiting ? 'is-exiting' : ''}`}
      >
        <div className="mx-auto max-w-2xl rounded-2xl border border-[#14161D]/10 bg-[#FFFDF9]/80 px-4 py-3 sm:px-6 sm:py-3.5 shadow-sm backdrop-blur-sm">
          <div className="mb-2 flex items-baseline justify-between">
            <span className="aura-mono text-[11px] sm:text-xs font-medium tracking-[0.14em] text-[#5E6270] uppercase">
              {getStatusCaption(pct)}
            </span>
            <div
              className="italic text-3xl sm:text-5xl leading-none text-[#14161D] tabular-nums"
              style={{
                fontFamily: "var(--font-instrument), 'Instrument Serif', Georgia, serif",
              }}
            >
              <span>{String(pct).padStart(3, '0')}</span>
              <span className="not-italic text-lg sm:text-2xl text-[#D99B26]">%</span>
            </div>
          </div>

          <div className="h-[3px] w-full overflow-hidden rounded-full bg-[#14161D]/10">
            <div
              className="h-full transition-[background-color] duration-300"
              style={{
                width: `${pct}%`,
                background:
                  pct >= 100
                    ? '#059669'
                    : 'linear-gradient(to right, #14161D, #3B49DF, #D99B26)',
              }}
            />
          </div>
        </div>
      </footer>
    </div>
  )
}
