import { useEffect, useRef, useState } from 'react'
import CircularText from '@/components/reactbits/official/CircularText'
import ShinyText from '@/components/reactbits/official/ShinyText'
import DecryptedText from '@/components/reactbits/DecryptedText'

/**
 * FullPageLoader — Fast (~1.05s) React Bits calibration preloader featuring
 * CircularText rotating seal, DecryptedText telemetry status, and ShinyText wordmark.
 */
export default function FullPageLoader({ onComplete }) {
  const [visible, setVisible] = useState(true)
  const [exiting, setExiting] = useState(false)
  const [pct, setPct] = useState(0)

  const onCompleteRef = useRef(onComplete)
  onCompleteRef.current = onComplete

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced) {
      setPct(100)
      const quick = setTimeout(() => {
        setVisible(false)
        window.dispatchEvent(new CustomEvent('alice:preloaderComplete'))
        onCompleteRef.current?.()
      }, 120)
      return () => clearTimeout(quick)
    }

    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const restoreOverflow = () => {
      document.body.style.overflow = prevOverflow && prevOverflow !== 'hidden' ? prevOverflow : ''
    }

    let rafId = null
    const timers = []
    const duration = 920
    const start = performance.now()
    const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3)

    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1)
      setPct(Math.round(easeOutCubic(progress) * 100))

      if (progress < 1) {
        rafId = requestAnimationFrame(tick)
      } else {
        setPct(100)
        timers.push(
          setTimeout(() => {
            setExiting(true)
            timers.push(
              setTimeout(() => {
                restoreOverflow()
                setVisible(false)
                window.dispatchEvent(new CustomEvent('alice:preloaderComplete'))
                onCompleteRef.current?.()
              }, 340)
            )
          }, 110)
        )
      }
    }

    rafId = requestAnimationFrame(tick)

    return () => {
      if (rafId) cancelAnimationFrame(rafId)
      timers.forEach((id) => clearTimeout(id))
      restoreOverflow()
    }
  }, [])

  if (!visible) return null

  return (
    <div
      role="status"
      aria-label="Loading Alice Exam Proctor"
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-between overflow-hidden bg-[#030605] px-6 py-8 text-[#f2f4f3] transition-all duration-300 ease-out sm:px-12 sm:py-10 ${
        exiting ? 'pointer-events-none -translate-y-4 opacity-0' : 'translate-y-0 opacity-100'
      }`}
    >
      {/* Ambient Jade Aurora Core */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 65% 50% at 50% 48%, rgba(82, 229, 171, 0.14) 0%, rgba(13, 103, 78, 0.08) 42%, rgba(3, 6, 5, 1) 76%)',
        }}
      />

      {/* Top Monospace Rail */}
      <div className="relative z-10 flex w-full max-w-6xl items-center justify-between font-mono text-[10px] tracking-[0.2em] text-zinc-500 uppercase sm:text-[11px]">
        <span>Alice Exam Proctor</span>
        <span className="text-[#52e5ab]/80">0 MB Video Guarantee</span>
      </div>

      {/* Center React Bits CircularText Seal + ShinyText + Progress */}
      <div className="relative z-10 flex w-full max-w-sm flex-col items-center text-center">
        <CircularText
          text="468-PT VISION • ZERO VIDEO UPLOAD • "
          spinDuration={10}
          onHover="speedUp"
          size={132}
          fontSize={9.5}
          fontWeight={600}
          letterSpacing={0.1}
          color="rgba(242, 244, 243, 0.78)"
          ring
          ringColor="rgba(82, 229, 171, 0.28)"
          hoverTilt={0}
        >
          <svg width="26" height="26" viewBox="0 0 100 100" fill="none" aria-hidden="true">
            <path
              d="M50 14 C50 14 81 30 81 58 C81 74 67 86 50 86 C50 86 50 52 50 14 Z"
              fill="#F2F4F3"
            />
            <path
              d="M50 14 C50 14 19 30 19 58 C19 74 33 86 50 86 C50 86 50 52 50 14 Z"
              fill="#52E5AB"
            />
          </svg>
        </CircularText>

        <div className="mt-7">
          <ShinyText
            text="ALICE EXAM PROCTOR"
            color="#d4d4d8"
            shineColor="#7eedc2"
            speed={2.2}
            className="text-xl font-medium tracking-[-0.03em] sm:text-2xl"
          />
        </div>

        <div className="mt-2">
          <DecryptedText
            text="CALIBRATING ON-DEVICE SANDBOX"
            speed={26}
            maxIterations={10}
            className="font-mono text-[10px] tracking-[0.18em] text-[#7eedc2]/80 uppercase"
          />
        </div>

        {/* Crisp Jade Progress Hairline */}
        <div className="mt-7 w-full">
          <div className="mb-2 flex items-center justify-between font-mono text-[11px] text-zinc-400">
            <span>WASM · WebAudio</span>
            <span className="tabular-nums text-[#52e5ab]">{String(pct).padStart(3, '0')}%</span>
          </div>
          <div className="h-[2px] w-full overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-[#52e5ab] shadow-[0_0_12px_#52e5ab] transition-[width] duration-75"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Bottom Monospace Footer */}
      <div className="relative z-10 flex w-full max-w-6xl items-center justify-between font-mono text-[10px] tracking-[0.18em] text-zinc-600 uppercase">
        <span>AES-256 Telemetry</span>
        <span>&lt;50ms Faculty Sync</span>
      </div>
    </div>
  )
}
