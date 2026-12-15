import { forwardRef, useEffect, useId, useRef, useState } from 'react'
import { motion, useInView, useMotionValue, useReducedMotion, useSpring } from 'motion/react'
import { cn } from '@/lib/utils'

export { cn }

/**
 * Magic UI BorderBeam — Refined platinum/emerald hairline light trace.
 */
export function BorderBeam({
  className = '',
  size = 110,
  delay = 0,
  duration = 8,
  colorFrom = 'rgba(255,255,255,0.65)',
  colorTo = 'rgba(52,211,153,0.7)',
  reverse = false,
  initialOffset = 0,
  borderWidth = 1,
}) {
  const prefersReduced = useReducedMotion()
  if (prefersReduced) return null

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 rounded-[inherit] border-transparent"
      style={{
        borderWidth: `${borderWidth}px`,
        borderStyle: 'solid',
        WebkitMask: 'linear-gradient(#fff 0 0) padding-box, linear-gradient(#fff 0 0)',
        WebkitMaskComposite: 'xor',
        maskComposite: 'exclude',
      }}
    >
      <motion.div
        className={cn('absolute aspect-square', className)}
        style={{
          width: size,
          offsetPath: `rect(0 auto auto 0 round ${size}px)`,
          background: `linear-gradient(to left, ${colorFrom}, ${colorTo}, transparent)`,
        }}
        initial={{ offsetDistance: `${initialOffset}%` }}
        animate={{
          offsetDistance: reverse
            ? [`${100 - initialOffset}%`, `${-initialOffset}%`]
            : [`${initialOffset}%`, `${100 + initialOffset}%`],
        }}
        transition={{
          repeat: Infinity,
          ease: 'linear',
          duration,
          delay: -delay,
        }}
      />
    </div>
  )
}

/**
 * Magic UI ShimmerButton — Minimalist obsidian & platinum shimmer action.
 */
export const ShimmerButton = forwardRef(function ShimmerButton(
  {
    shimmerColor = 'rgba(255, 255, 255, 0.75)',
    shimmerSize = '0.07em',
    shimmerDuration = '3.2s',
    borderRadius = '9999px',
    background = 'linear-gradient(180deg, #18181B 0%, #09090B 100%)',
    className = '',
    children,
    ...props
  },
  ref
) {
  return (
    <button
      ref={ref}
      style={{
        '--spread': '85deg',
        '--shimmer-color': shimmerColor,
        '--radius': borderRadius,
        '--speed': shimmerDuration,
        '--cut': shimmerSize,
        '--bg': background,
        borderRadius: 'var(--radius)',
        background: 'var(--bg)',
      }}
      className={cn(
        'group relative z-0 inline-flex cursor-pointer items-center justify-center overflow-hidden border border-white/15 px-6 py-3 text-sm font-medium whitespace-nowrap text-zinc-50 shadow-[0_14px_34px_-12px_rgba(0,0,0,0.85)] transition-transform duration-300 ease-out hover:-translate-y-0.5 active:translate-y-px',
        className
      )}
      {...props}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-30 overflow-visible blur-[2px]"
        style={{ containerType: 'size' }}
      >
        <div className="animate-shimmer-slide absolute inset-0 aspect-square h-[100cqh]">
          <div
            className="animate-spin-around absolute -inset-full w-auto"
            style={{
              background:
                'conic-gradient(from calc(270deg - (var(--spread) * 0.5)), transparent 0, var(--shimmer-color) var(--spread), transparent var(--spread))',
            }}
          />
        </div>
      </div>

      <span className="relative z-10 inline-flex items-center gap-2">{children}</span>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit] shadow-[inset_0_-8px_12px_rgba(255,255,255,0.08)] transition-all duration-300 group-hover:shadow-[inset_0_-6px_16px_rgba(255,255,255,0.16)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -z-20 rounded-[inherit]"
        style={{ inset: 'var(--cut)', background: 'var(--bg)' }}
      />
    </button>
  )
})

/**
 * Magic UI DotPattern — Subtle architectural grid dots.
 */
export function DotPattern({ width = 24, height = 24, cr = 0.9, className = '' }) {
  const id = useId()
  return (
    <svg aria-hidden="true" className={cn('pointer-events-none absolute inset-0 h-full w-full', className)}>
      <defs>
        <pattern
          id={id}
          width={width}
          height={height}
          patternUnits="userSpaceOnUse"
          patternContentUnits="userSpaceOnUse"
        >
          <circle cx={width / 2} cy={height / 2} r={cr} fill="currentColor" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  )
}

/**
 * Magic UI Marquee — Quiet typographic ticker.
 */
export function Marquee({ className = '', reverse = false, pauseOnHover = true, children, repeat = 4 }) {
  return (
    <div
      className={cn('group flex overflow-hidden p-2 [--duration:42s] [--gap:2.5rem]', className)}
      style={{ gap: 'var(--gap)' }}
    >
      {Array.from({ length: repeat }).map((_, idx) => (
        <div
          key={idx}
          className={cn(
            'animate-magic-marquee flex shrink-0 flex-row items-center justify-around',
            pauseOnHover && 'group-hover:[animation-play-state:paused]'
          )}
          style={{
            gap: 'var(--gap)',
            animationDirection: reverse ? 'reverse' : 'normal',
          }}
        >
          {children}
        </div>
      ))}
    </div>
  )
}

/**
 * Magic UI NumberTicker — Tabular spring counter triggered in view.
 */
export function NumberTicker({
  value,
  startValue = 0,
  delay = 0,
  decimalPlaces = 0,
  prefix = '',
  suffix = '',
  className = '',
}) {
  const ref = useRef(null)
  const prefersReduced = useReducedMotion()
  const motionValue = useMotionValue(prefersReduced ? value : startValue)
  const springValue = useSpring(motionValue, { damping: 55, stiffness: 120 })
  const isInView = useInView(ref, { once: true, margin: '-40px' })

  useEffect(() => {
    if (prefersReduced) {
      motionValue.set(value)
      return
    }
    if (!isInView) return
    const timer = setTimeout(() => motionValue.set(value), delay * 1000)
    return () => clearTimeout(timer)
  }, [isInView, delay, value, motionValue, prefersReduced])

  useEffect(() => {
    return springValue.on('change', (latest) => {
      if (ref.current) {
        const clamped = Math.max(0, latest)
        const formatted = Intl.NumberFormat('en-US', {
          minimumFractionDigits: decimalPlaces,
          maximumFractionDigits: decimalPlaces,
        }).format(Number(clamped.toFixed(decimalPlaces)))
        ref.current.textContent = `${prefix}${formatted}${suffix}`
      }
    })
  }, [springValue, decimalPlaces, prefix, suffix])

  return (
    <span ref={ref} className={cn('inline-block tabular-nums', className)}>
      {prefix}
      {prefersReduced ? value : startValue}
      {suffix}
    </span>
  )
}

/**
 * Magic UI AnimatedBeam — SVG optical signal line between DOM nodes.
 */
export function AnimatedBeam({
  containerRef,
  fromRef,
  toRef,
  curvature = 0,
  reverse = false,
  duration = 3.2,
  delay = 0,
  pathColor = 'rgba(255, 255, 255, 0.1)',
  pathWidth = 1.5,
  gradientStartColor = '#34D399',
  gradientStopColor = '#E4E4E7',
  startXOffset = 0,
  startYOffset = 0,
  endXOffset = 0,
  endYOffset = 0,
}) {
  const id = useId()
  const prefersReduced = useReducedMotion()
  const [pathD, setPathD] = useState('')
  const [svgDimensions, setSvgDimensions] = useState({ width: 0, height: 0 })

  useEffect(() => {
    const updatePath = () => {
      if (!containerRef.current || !fromRef.current || !toRef.current) return
      const containerRect = containerRef.current.getBoundingClientRect()
      const rectA = fromRef.current.getBoundingClientRect()
      const rectB = toRef.current.getBoundingClientRect()

      setSvgDimensions({ width: containerRect.width, height: containerRect.height })

      const startX = rectA.left - containerRect.left + rectA.width / 2 + startXOffset
      const startY = rectA.top - containerRect.top + rectA.height / 2 + startYOffset
      const endX = rectB.left - containerRect.left + rectB.width / 2 + endXOffset
      const endY = rectB.top - containerRect.top + rectB.height / 2 + endYOffset

      const controlY = (startY + endY) / 2 - curvature
      setPathD(`M ${startX},${startY} Q ${(startX + endX) / 2},${controlY} ${endX},${endY}`)
    }

    updatePath()
    const observer = new ResizeObserver(updatePath)
    if (containerRef.current) observer.observe(containerRef.current)
    window.addEventListener('resize', updatePath)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', updatePath)
    }
  }, [containerRef, fromRef, toRef, curvature, startXOffset, startYOffset, endXOffset, endYOffset])

  if (!pathD) return null

  return (
    <svg
      fill="none"
      width={svgDimensions.width}
      height={svgDimensions.height}
      viewBox={`0 0 ${svgDimensions.width} ${svgDimensions.height}`}
      className="pointer-events-none absolute inset-0"
      aria-hidden="true"
    >
      <path d={pathD} stroke={pathColor} strokeWidth={pathWidth} strokeLinecap="round" />
      <path d={pathD} strokeWidth={pathWidth} stroke={`url(#${id})`} strokeLinecap="round" />
      <defs>
        <motion.linearGradient
          id={id}
          gradientUnits="userSpaceOnUse"
          initial={{ x1: '0%', x2: '0%', y1: '0%', y2: '0%' }}
          animate={
            prefersReduced
              ? { x1: '0%', x2: '100%', y1: '0%', y2: '0%' }
              : reverse
                ? { x1: ['90%', '-10%'], x2: ['100%', '0%'], y1: ['0%', '0%'], y2: ['0%', '0%'] }
                : { x1: ['10%', '110%'], x2: ['0%', '100%'], y1: ['0%', '0%'], y2: ['0%', '0%'] }
          }
          transition={{
            delay,
            duration,
            ease: [0.16, 1, 0.3, 1],
            repeat: Infinity,
          }}
        >
          <stop stopColor={gradientStartColor} stopOpacity="0" />
          <stop stopColor={gradientStartColor} />
          <stop offset="50%" stopColor={gradientStopColor} />
          <stop offset="100%" stopColor={gradientStopColor} stopOpacity="0" />
        </motion.linearGradient>
      </defs>
    </svg>
  )
}
