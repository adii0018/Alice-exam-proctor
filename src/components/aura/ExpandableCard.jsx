'use client'

import { useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ChevronDown, SlidersHorizontal } from 'lucide-react'
import { EditorialCardBase } from './EditorialCardBase'
import { AURA_EASE, resolveAuraPalette } from './auraTokens'

/**
 * ExpandableCard — Interactive editorial card that reveals detailed rules or specs on click.
 */
export function ExpandableCard({
  variant = 'cream',
  customColors,
  icon = SlidersHorizontal,
  badge = 'INTERACTIVE',
  title = 'Adaptive Rule Thresholds',
  description = 'Educators calibrate gaze sensitivity, tab-switch limits, and audio risk alerts per exam.',
  metric = '4 guards',
  metricLabel = 'click card to inspect rules',
  defaultExpanded = false,
  details = [
    { key: 'Tab Switch', val: 'Max 3 warnings before high-risk flag' },
    { key: 'Multi-Face', val: 'Instant alert on 2+ detected faces' },
    { key: 'Fullscreen', val: 'Auto-lock exit listener active' },
  ],
  delay = 0,
  className = '',
}) {
  const [expanded, setExpanded] = useState(defaultExpanded)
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
      metricLabel={expanded ? 'click to collapse details' : metricLabel}
      countUp={false}
      delay={delay}
      className={className}
    >
      <div className="rounded-2xl bg-white/75 p-3">
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          aria-expanded={expanded}
          className="flex w-full items-center justify-between text-left text-xs font-semibold text-[#132A1E] focus:outline-none"
        >
          <span className="aura-mono uppercase tracking-wider text-[11px]" style={{ color: palette.accent }}>
            {expanded ? 'Hide Parameters' : 'Inspect Rule Spec'}
          </span>
          <motion.span
            animate={{ rotate: expanded ? 180 : 0 }}
            transition={{ duration: prefersReduced ? 0 : 0.25, ease: AURA_EASE }}
            style={{ color: palette.accent }}
          >
            <ChevronDown className="h-4 w-4" />
          </motion.span>
        </button>

        <AnimatePresence initial={false}>
          {expanded && (
            <motion.div
              initial={prefersReduced ? { opacity: 1 } : { height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={prefersReduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
              transition={{ duration: 0.28, ease: AURA_EASE }}
              className="overflow-hidden"
            >
              <div className="mt-3 space-y-2 border-t border-[#132A1E]/10 pt-2.5">
                {details.map((item) => (
                  <div key={item.key} className="flex flex-col gap-0.5 text-xs">
                    <span className="aura-mono text-[10px] font-semibold text-[#132A1E]">
                      {item.key}
                    </span>
                    <span className="text-[11px] text-[#4A6355]">{item.val}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </EditorialCardBase>
  )
}
