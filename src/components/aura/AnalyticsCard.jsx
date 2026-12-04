'use client'

import { useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { BarChart3 } from 'lucide-react'
import { EditorialCardBase } from './EditorialCardBase'
import { AURA_EASE, resolveAuraPalette } from './auraTokens'

/**
 * AnalyticsCard — Interactive mini bar chart with hover inspection and animated count-up metric.
 */
export function AnalyticsCard({
  variant = 'blush',
  customColors,
  icon = BarChart3,
  badge = 'ANALYTICS',
  title = 'Integrity Score Trends',
  description = 'Post-exam violation timelines summarize gaze, audio, and tab focus signals cleanly.',
  metric = '96.4%',
  metricLabel = 'clean session baseline',
  bars = [
    { label: 'M1', value: 88 },
    { label: 'M2', value: 92 },
    { label: 'M3', value: 79 },
    { label: 'M4', value: 95 },
    { label: 'M5', value: 98 },
    { label: 'M6', value: 96 },
  ],
  delay = 0,
  className = '',
}) {
  const palette = resolveAuraPalette(variant, customColors)
  const prefersReduced = useReducedMotion()
  const [activeBar, setActiveBar] = useState(bars.length - 1)

  const current = bars[activeBar] || bars[0]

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
      delay={delay}
      className={className}
    >
      <div className="rounded-2xl bg-white/75 p-3.5">
        <div className="mb-2 flex items-center justify-between text-[11px] aura-mono text-[#4A6355]">
          <span>Signal Window ({current?.label})</span>
          <span className="font-semibold" style={{ color: palette.accent }}>
            {current?.value}% integrity
          </span>
        </div>
        <div className="flex h-14 items-end gap-2">
          {bars.map((bar, idx) => {
            const isSelected = idx === activeBar
            return (
              <button
                key={bar.label}
                type="button"
                onMouseEnter={() => setActiveBar(idx)}
                onFocus={() => setActiveBar(idx)}
                onClick={() => setActiveBar(idx)}
                className="group flex flex-1 flex-col items-center gap-1 focus:outline-none"
                aria-label={`${bar.label}: ${bar.value}%`}
              >
                <div className="flex h-10 w-full items-end">
                  <motion.div
                    initial={prefersReduced ? { height: `${bar.value}%` } : { height: '10%' }}
                    whileInView={{ height: `${bar.value}%` }}
                    viewport={{ once: true, margin: '-20px' }}
                    transition={{ duration: 0.65, delay: delay + idx * 0.06, ease: AURA_EASE }}
                    className="w-full rounded-t-md transition-opacity duration-200"
                    style={{
                      backgroundColor: isSelected ? palette.accent : palette.chartFill,
                      opacity: isSelected ? 1 : 0.45,
                    }}
                  />
                </div>
                <span className="aura-mono text-[9px] text-[#5C7466]">{bar.label}</span>
              </button>
            )
          })}
        </div>
      </div>
    </EditorialCardBase>
  )
}
