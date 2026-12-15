import { useRef } from 'react'
import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from 'motion/react'

function wrap(min, max, v) {
  const rangeSize = max - min
  return ((((v - min) % rangeSize) + rangeSize) % rangeSize) + min
}

function VelocityRow({ children, baseVelocity = 1.4, className = '' }) {
  const baseX = useMotionValue(0)
  const { scrollY } = useScroll()
  const scrollVelocity = useVelocity(scrollY)
  const smoothVelocity = useSpring(scrollVelocity, { damping: 55, stiffness: 320 })
  const velocityFactor = useTransform(smoothVelocity, [0, 1400], [0, 2.5], { clamp: false })

  const directionFactor = useRef(1)
  const prefersReduced = useReducedMotion()

  useAnimationFrame((_, delta) => {
    if (prefersReduced) return
    const dt = Math.min(delta, 32) / 1000
    let moveBy = directionFactor.current * baseVelocity * dt
    const v = velocityFactor.get()
    if (v < 0) directionFactor.current = -1
    else if (v > 0) directionFactor.current = 1

    moveBy += directionFactor.current * moveBy * Math.min(Math.abs(v), 2.5)
    baseX.set(baseX.get() + moveBy)
  })

  const x = useTransform(baseX, (v) => `${wrap(-25, 0, v)}%`)

  return (
    <div className="overflow-hidden whitespace-nowrap select-none">
      <motion.div
        style={prefersReduced ? undefined : { x }}
        className={`inline-flex items-center gap-8 will-change-transform ${className}`}
      >
        {Array.from({ length: 4 }).map((_, idx) => (
          <span key={idx} className="inline-flex items-center gap-8">
            {children}
          </span>
        ))}
      </motion.div>
    </div>
  )
}

/**
 * React Bits ScrollVelocityText — GPU-composited kinetic ribbon without skew paint thrash.
 */
export default function ScrollVelocityText({ items = [] }) {
  return (
    <div className="space-y-2.5 py-5 overflow-hidden">
      <VelocityRow baseVelocity={-1.6}>
        {items.map((text, idx) => (
          <span
            key={`a-${idx}`}
            className="text-xl font-semibold tracking-[-0.03em] text-zinc-700 sm:text-3xl"
          >
            {text}
            <span className="ml-8 text-purple-400/50">·</span>
          </span>
        ))}
      </VelocityRow>

      <VelocityRow baseVelocity={1.6}>
        {items.map((text, idx) => (
          <span
            key={`b-${idx}`}
            className="alice-instrument italic text-xl tracking-[-0.01em] text-zinc-500 sm:text-3xl"
          >
            {text}
            <span className="ml-8 not-italic text-zinc-600">/</span>
          </span>
        ))}
      </VelocityRow>
    </div>
  )
}
