'use client'

import { motion, useReducedMotion } from 'framer-motion'
import { Clock } from 'lucide-react'
import { EditorialCardBase } from './EditorialCardBase'
import { AURA_EASE, resolveAuraPalette } from './auraTokens'

/**
 * TimelineCard — Viewport-animated sequential timeline steps inside an editorial card.
 */
export function TimelineCard({
  variant = 'powderBlue',
  customColors,
  icon = Clock,
  badge = 'TIMELINE',
  title = 'Live Session Lifecycle',
  description = 'Every exam flows through verified pre-flight checks, active telemetry, and audit export.',
  metric = '3 stages',
  metricLabel = 'automated exam audit trail',
  steps = [
    { time: 'T-02m', label: 'Camera & mic calibration' },
    { time: 'LIVE', label: 'Continuous gaze & audio scoring' },
    { time: 'END', label: 'Integrity timeline & PDF export' },
  ],
  delay = 0,
  className = '',
}) {
  const palette = resolveAuraPalette(variant, customColors)
  const prefersReduced = useReducedMotion()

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
      countUp={false}
      delay={delay}
      className={className}
    >
      <div className="space-y-2.5">
        {steps.map((step, index) => (
          <motion.div
            key={step.label}
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0, x: -10 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-20px' }}
            transition={{ duration: 0.4, delay: delay + 0.1 + index * 0.12, ease: AURA_EASE }}
            className="flex items-center gap-3 rounded-xl bg-white/75 px-3 py-2"
          >
            <span
              className="aura-mono shrink-0 rounded-md px-2 py-0.5 text-[10px] font-semibold"
              style={{ backgroundColor: palette.accentSoft, color: palette.accent }}
            >
              {step.time}
            </span>
            <span className="text-xs font-medium text-[#1F3B2C]">{step.label}</span>
          </motion.div>
        ))}
      </div>
    </EditorialCardBase>
  )
}
