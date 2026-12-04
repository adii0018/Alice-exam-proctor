'use client'

import { motion, useReducedMotion } from 'framer-motion'
import { ListChecks } from 'lucide-react'
import { EditorialCardBase } from './EditorialCardBase'
import { AURA_EASE, resolveAuraPalette } from './auraTokens'

/**
 * ProcessCard — Highlights a step-driven operational phase with an animated progress track.
 */
export function ProcessCard({
  variant = 'sage',
  customColors,
  icon = ListChecks,
  badge = 'STEP 01',
  title = 'Exam Initialization',
  description = 'Configure question sets, duration rules, and proctoring sensitivity thresholds before launch.',
  metric = '01 / 03',
  metricLabel = 'teacher setup phase',
  progress = 68,
  checkpoints = ['Question bank', 'Camera rules', 'Access code'],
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
      <div className="space-y-3">
        <div className="flex items-center justify-between text-[11px] aura-mono text-[#4A6355]">
          <span>Readiness</span>
          <span>{progress}%</span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-white/80">
          <motion.div
            initial={prefersReduced ? { width: `${progress}%` } : { width: 0 }}
            whileInView={{ width: `${progress}%` }}
            viewport={{ once: true, margin: '-30px' }}
            transition={{ duration: 0.9, delay: delay + 0.15, ease: AURA_EASE }}
            className="h-full rounded-full"
            style={{ backgroundColor: palette.accent }}
          />
        </div>
        {checkpoints?.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-1">
            {checkpoints.map((cp) => (
              <span
                key={cp}
                className="aura-mono rounded-full bg-white/75 px-2.5 py-0.5 text-[10px] font-medium text-[#2E483A]"
              >
                ✓ {cp}
              </span>
            ))}
          </div>
        )}
      </div>
    </EditorialCardBase>
  )
}
