'use client'

import { motion, useReducedMotion } from 'framer-motion'
import { BrainCircuit } from 'lucide-react'
import { EditorialCardBase } from './EditorialCardBase'
import { resolveAuraPalette } from './auraTokens'

/**
 * IntelligenceCard — AI & Computer Vision card featuring an animated SVG landmark wave illustration.
 */
export function IntelligenceCard({
  variant = 'lavender',
  customColors,
  icon = BrainCircuit,
  badge = 'VISION AI',
  title = '468-Point Gaze Mesh',
  description = 'Tracks subtle iris and head-pose deviations in-browser to flag off-screen focus loss.',
  metric = '468',
  metricLabel = 'tracked facial landmarks',
  delay = 0,
  className = '',
}) {
  const palette = resolveAuraPalette(variant, customColors)
  const prefersReduced = useReducedMotion()

  const nodes = [
    { cx: 28, cy: 26 },
    { cx: 64, cy: 14 },
    { cx: 102, cy: 28 },
    { cx: 140, cy: 16 },
    { cx: 176, cy: 24 },
  ]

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
      iconMotion="spin"
      delay={delay}
      className={className}
    >
      <div className="relative overflow-hidden rounded-2xl bg-white/75 px-4 py-3">
        <svg viewBox="0 0 204 44" className="h-11 w-full" aria-hidden="true">
          <motion.path
            d="M 10 26 Q 45 6, 64 14 T 102 28 T 140 16 T 194 24"
            fill="none"
            stroke={palette.accent}
            strokeWidth="1.75"
            strokeDasharray="4 4"
            opacity="0.55"
            animate={prefersReduced ? undefined : { strokeDashoffset: [0, -16] }}
            transition={{ repeat: Infinity, duration: 2.4, ease: 'linear' }}
          />
          {nodes.map((node, idx) => (
            <motion.circle
              key={idx}
              cx={node.cx}
              cy={node.cy}
              r={4}
              fill={palette.accent}
              style={{ transformOrigin: `${node.cx}px ${node.cy}px` }}
              animate={
                prefersReduced
                  ? undefined
                  : { scale: [0.9, 1.3, 0.9], opacity: [0.65, 1, 0.65] }
              }
              transition={{
                repeat: Infinity,
                duration: 2.2,
                delay: idx * 0.25,
                ease: 'easeInOut',
              }}
            />
          ))}
        </svg>
        <div className="mt-1 flex items-center justify-between text-[10px] aura-mono text-[#5C7466]">
          <span>Head pose · Iris vector</span>
          <span>On-device TF.js</span>
        </div>
      </div>
    </EditorialCardBase>
  )
}
