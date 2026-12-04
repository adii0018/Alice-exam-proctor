'use client'

import { motion, useReducedMotion } from 'framer-motion'
import { ArrowRight, GitBranch } from 'lucide-react'
import { EditorialCardBase } from './EditorialCardBase'
import { resolveAuraPalette } from './auraTokens'

/**
 * WorkflowCard — Connected multi-stage node pipeline with subtle animated pulse indicators.
 */
export function WorkflowCard({
  variant = 'lavender',
  customColors,
  icon = GitBranch,
  badge = 'WORKFLOW',
  title = 'Automated Flag Pipeline',
  description = 'Suspicious signals pass through temporal filtering before triggering a teacher alert.',
  metric = '4-stage',
  metricLabel = 'false-positive reduction flow',
  stages = ['Capture', 'Filter', 'Score', 'Alert'],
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
      <div className="flex items-center justify-between gap-1 rounded-2xl bg-white/75 p-3">
        {stages.map((stage, idx) => (
          <div key={stage} className="flex items-center gap-1">
            <motion.div
              whileHover={prefersReduced ? undefined : { scale: 1.05 }}
              className="aura-mono rounded-xl px-2 py-1.5 text-[10px] font-semibold"
              style={{
                backgroundColor: idx === stages.length - 1 ? palette.accent : palette.accentSoft,
                color: idx === stages.length - 1 ? '#FFFFFF' : palette.accent,
              }}
            >
              {stage}
            </motion.div>
            {idx < stages.length - 1 && (
              <ArrowRight className="h-3 w-3 shrink-0 text-[#5C7466]" />
            )}
          </div>
        ))}
      </div>
    </EditorialCardBase>
  )
}
