'use client'

import { motion, useReducedMotion } from 'framer-motion'
import { Activity } from 'lucide-react'
import { EditorialCardBase } from './EditorialCardBase'
import { resolveAuraPalette } from './auraTokens'

/**
 * StatusCard — Live system telemetry card with pulsing indicator and channel health pills.
 */
export function StatusCard({
  variant = 'sage',
  customColors,
  icon = Activity,
  badge = 'LIVE STATUS',
  title = 'WebSocket Alert Stream',
  description = 'Instant violation events stream directly from student sessions to the teacher monitor.',
  metric = '<50ms',
  metricLabel = 'event dispatch latency',
  channels = [
    { name: 'Face Engine', state: 'Ready' },
    { name: 'Audio Guard', state: 'Active' },
    { name: 'WS Channel', state: 'Synced' },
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
      <div className="space-y-2 rounded-2xl bg-white/75 p-3.5">
        {channels.map((ch) => (
          <div key={ch.name} className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-2 font-medium text-[#1F3B2C]">
              <motion.span
                className="inline-block h-2 w-2 rounded-full"
                style={{ backgroundColor: palette.accent }}
                animate={prefersReduced ? undefined : { opacity: [0.45, 1, 0.45] }}
                transition={{ repeat: Infinity, duration: 1.8, ease: 'easeInOut' }}
              />
              <span>{ch.name}</span>
            </div>
            <span
              className="aura-mono rounded-full px-2 py-0.5 text-[10px] font-medium"
              style={{ backgroundColor: palette.accentSoft, color: palette.accent }}
            >
              {ch.state}
            </span>
          </div>
        ))}
      </div>
    </EditorialCardBase>
  )
}
