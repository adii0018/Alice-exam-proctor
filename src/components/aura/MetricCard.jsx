'use client'

import { motion, useReducedMotion } from 'framer-motion'
import { Gauge } from 'lucide-react'
import { EditorialCardBase } from './EditorialCardBase'
import { AURA_EASE, resolveAuraPalette } from './auraTokens'

/**
 * MetricCard — Emphasizes a quantitative metric with count-up animation and an animated SVG sparkline.
 */
export function MetricCard({
  variant = 'butter',
  customColors,
  icon = Gauge,
  badge = 'TELEMETRY',
  title = 'Face Detection Precision',
  description = 'BlazeFace and facial landmark inference runs locally per frame for immediate verification.',
  metric = '99.9%',
  metricLabel = 'verified frame precision',
  sparkline = [72, 78, 76, 84, 89, 94, 98, 99],
  delta = 'Client-side',
  delay = 0,
  className = '',
}) {
  const palette = resolveAuraPalette(variant, customColors)
  const prefersReduced = useReducedMotion()

  const max = Math.max(...sparkline, 100)
  const min = Math.min(...sparkline, 0)
  const range = max - min || 1
  const points = sparkline
    .map((v, i) => {
      const x = (i / Math.max(sparkline.length - 1, 1)) * 180
      const y = 38 - ((v - min) / range) * 28
      return `${x.toFixed(1)},${y.toFixed(1)}`
    })
    .join(' ')

  return (
    <EditorialCardBase
      variant={variant}
      customColors={customColors}
      icon={icon}
      badge={badge}
      title={title}
      description={description}
      metric={metric}
      metricLabel={metricLabel}
      iconMotion="pulse"
      delay={delay}
      className={className}
    >
      <div className="flex items-center justify-between gap-4 rounded-2xl bg-white/75 px-3.5 py-2.5">
        <svg viewBox="0 0 180 42" className="h-10 w-full overflow-visible" aria-hidden="true">
          <motion.polyline
            fill="none"
            stroke={palette.accent}
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={points}
            initial={prefersReduced ? { pathLength: 1 } : { pathLength: 0 }}
            whileInView={{ pathLength: 1 }}
            viewport={{ once: true, margin: '-20px' }}
            transition={{ duration: 1.1, delay: delay + 0.1, ease: AURA_EASE }}
          />
        </svg>
        {delta && (
          <span
            className="aura-mono shrink-0 rounded-full px-2.5 py-1 text-[10px] font-semibold"
            style={{ backgroundColor: palette.accentSoft, color: palette.accent }}
          >
            {delta}
          </span>
        )}
      </div>
    </EditorialCardBase>
  )
}
