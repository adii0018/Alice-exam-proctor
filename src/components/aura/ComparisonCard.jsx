'use client'

import { motion, useReducedMotion } from 'framer-motion'
import { Scale } from 'lucide-react'
import { EditorialCardBase } from './EditorialCardBase'
import { AURA_EASE, resolveAuraPalette } from './auraTokens'

/**
 * ComparisonCard — Dual-bar comparison showing Alice On-Device AI vs legacy cloud streaming.
 */
export function ComparisonCard({
  variant = 'butter',
  customColors,
  icon = Scale,
  badge = 'COMPARISON',
  title = 'Edge AI vs Cloud Stream',
  description = 'Processing frames locally eliminates bandwidth spikes while improving privacy guarantees.',
  metric = '0 MB/s',
  metricLabel = 'raw video uploaded to server',
  items = [
    { label: 'Alice Local Inference', pct: 96, tag: 'On-device' },
    { label: 'Legacy Video Upload', pct: 34, tag: 'Heavy stream' },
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
      <div className="space-y-3 rounded-2xl bg-white/75 p-3.5">
        {items.map((item, idx) => (
          <div key={item.label} className="space-y-1.5">
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-semibold text-[#132A1E]">{item.label}</span>
              <span className="aura-mono text-[10px] text-[#5C7466]">{item.tag}</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-[#132A1E]/10">
              <motion.div
                initial={prefersReduced ? { width: `${item.pct}%` } : { width: 0 }}
                whileInView={{ width: `${item.pct}%` }}
                viewport={{ once: true, margin: '-20px' }}
                transition={{ duration: 0.85, delay: delay + idx * 0.15, ease: AURA_EASE }}
                className="h-full rounded-full"
                style={{
                  backgroundColor: idx === 0 ? palette.accent : '#9CAEA3',
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </EditorialCardBase>
  )
}
