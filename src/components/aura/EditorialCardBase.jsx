'use client'

import { useEffect, useRef, useState } from 'react'
import { motion, useInView, useReducedMotion } from 'framer-motion'
import { AURA_EASE, AURA_TYPOGRAPHY, resolveAuraPalette } from './auraTokens'

/**
 * Animated count-up display for numeric metrics when entering the viewport.
 * Respects prefers-reduced-motion.
 */
export function CountUpValue({ value, duration = 1100, className = '' }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-40px' })
  const prefersReduced = useReducedMotion()

  const raw = String(value ?? '')
  const match = raw.match(/^([^0-9.-]*)(\d+(?:\.\d+)?)(.*)$/)
  const prefix = match ? match[1] : ''
  const targetNum = match ? parseFloat(match[2]) : null
  const decimals = match && match[2].includes('.') ? match[2].split('.')[1].length : 0
  const suffix = match ? match[3] : ''

  const [displayNum, setDisplayNum] = useState(() =>
    prefersReduced || targetNum === null ? targetNum : 0
  )

  useEffect(() => {
    if (!inView || targetNum === null) return
    if (prefersReduced) {
      setDisplayNum(targetNum)
      return
    }

    let rafId = null
    const start = performance.now()
    const step = (now) => {
      const elapsed = now - start
      const progress = Math.min(elapsed / duration, 1)
      // Ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3)
      setDisplayNum(targetNum * eased)
      if (progress < 1) {
        rafId = requestAnimationFrame(step)
      } else {
        setDisplayNum(targetNum)
      }
    }
    rafId = requestAnimationFrame(step)
    return () => {
      if (rafId) cancelAnimationFrame(rafId)
    }
  }, [inView, targetNum, duration, prefersReduced])

  if (targetNum === null) {
    return (
      <span ref={ref} className={className}>
        {raw}
      </span>
    )
  }

  const formatted =
    displayNum !== null
      ? decimals > 0
        ? displayNum.toFixed(decimals)
        : Math.round(displayNum).toLocaleString()
      : '0'

  return (
    <span ref={ref} className={className}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  )
}

/**
 * EditorialCardBase — Shared structural shell for all AURA 2.0 Pastel Editorial Cards.
 * Preserves consistent card heights, rounded corners (28px), thin borders,
 * top icon/pill header, expressive middle typography, and bottom divider footer.
 */
export function EditorialCardBase({
  variant = 'sage',
  customColors,
  icon: Icon,
  badge,
  title,
  description,
  metric,
  metricLabel,
  countUp = true,
  children,
  headerSlot,
  footerSlot,
  className = '',
  delay = 0,
  onClick,
  iconMotion = 'nudge',
}) {
  const palette = resolveAuraPalette(variant, customColors)
  const prefersReduced = useReducedMotion()
  const [hovered, setHovered] = useState(false)

  const iconHoverVariant = prefersReduced
    ? {}
    : iconMotion === 'spin'
      ? { rotate: hovered ? 18 : 0, scale: hovered ? 1.06 : 1 }
      : iconMotion === 'pulse'
        ? { scale: hovered ? 1.12 : 1 }
        : { y: hovered ? -2 : 0, rotate: hovered ? -6 : 0 }

  return (
    <motion.article
      whileHover={prefersReduced ? undefined : { y: -4 }}
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      onClick={onClick}
      style={{
        backgroundColor: hovered ? palette.bgHover : palette.bg,
        border: `1px solid ${palette.border}`,
        boxShadow: hovered
          ? '0 18px 36px -14px rgba(19, 42, 30, 0.12), 0 4px 12px -2px rgba(19, 42, 30, 0.05)'
          : '0 8px 24px -12px rgba(19, 42, 30, 0.07), 0 1px 4px rgba(19, 42, 30, 0.03)',
      }}
      className={`group relative flex h-full flex-col justify-between rounded-[28px] p-6 sm:p-7 transition-colors duration-300 ${
        onClick ? 'cursor-pointer' : ''
      } ${className}`}
    >
      {/* Top Row: White Icon Container (left) + White Monospace Pill (right) */}
      <div>
        <div className="flex items-center justify-between gap-3">
          {Icon ? (
            <motion.div
              animate={iconHoverVariant}
              transition={{ duration: 0.28, ease: AURA_EASE }}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white shadow-[0_2px_10px_rgba(19,42,30,0.06)]"
              style={{ color: palette.accent }}
            >
              <Icon className="h-5 w-5" strokeWidth={2} />
            </motion.div>
          ) : (
            <div />
          )}

          {badge && (
            <span
              className="aura-mono inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-[11px] font-medium tracking-wide shadow-[0_1px_4px_rgba(19,42,30,0.05)]"
              style={{ color: palette.pillText }}
            >
              {badge}
            </span>
          )}
        </div>

        {headerSlot}

        {/* Middle: Expressive Heading + Concise Paragraph */}
        <div className="mt-5">
          <h3
            className="text-xl font-bold leading-snug tracking-[-0.02em] sm:text-[1.35rem]"
            style={{ color: AURA_TYPOGRAPHY.ink }}
          >
            {title}
          </h3>
          {description && (
            <p
              className="mt-2 text-sm leading-relaxed"
              style={{ color: AURA_TYPOGRAPHY.inkSecondary }}
            >
              {description}
            </p>
          )}
        </div>

        {/* Creative Variation Body Slot */}
        {children && <div className="mt-5">{children}</div>}
      </div>

      {/* Bottom: Thin Divider + Large Metric (left) + Compact Monospace Description (right) */}
      {(metric !== undefined || metricLabel || footerSlot) && (
        <div
          className="mt-6 border-t pt-4"
          style={{ borderColor: AURA_TYPOGRAPHY.divider }}
        >
          {footerSlot || (
            <div className="flex items-end justify-between gap-3">
              <div
                className="text-2xl font-extrabold leading-none tracking-[-0.03em] sm:text-[1.7rem]"
                style={{ color: AURA_TYPOGRAPHY.ink }}
              >
                {countUp ? <CountUpValue value={metric} /> : metric}
              </div>
              {metricLabel && (
                <span
                  className="aura-mono max-w-[58%] text-right text-[11px] leading-tight"
                  style={{ color: AURA_TYPOGRAPHY.inkMuted }}
                >
                  {metricLabel}
                </span>
              )}
            </div>
          )}
        </div>
      )}
    </motion.article>
  )
}
