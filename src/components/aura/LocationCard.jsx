'use client'

import { motion, useReducedMotion } from 'framer-motion'
import { MapPin } from 'lucide-react'
import { EditorialCardBase } from './EditorialCardBase'
import { resolveAuraPalette } from './auraTokens'

/**
 * LocationCard — Highlights execution environment / edge-browser locality with an animated SVG radar ring.
 */
export function LocationCard({
  variant = 'powderBlue',
  customColors,
  icon = MapPin,
  badge = 'EDGE NODE',
  title = 'On-Device Processing',
  description = 'Computer vision runs directly inside the student browser—no raw video leaves the device.',
  metric = '100%',
  metricLabel = 'local browser inference',
  locationLabel = 'Client Browser · Zero Raw Stream',
  subLocations = ['WebGL Runtime', 'Local Memory'],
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
      delay={delay}
      className={className}
    >
      <div className="flex items-center gap-3.5 rounded-2xl bg-white/75 p-3.5">
        <div className="relative flex h-12 w-12 shrink-0 items-center justify-center">
          {!prefersReduced && (
            <motion.span
              className="absolute inset-0 rounded-full border"
              style={{ borderColor: palette.accent }}
              animate={{ scale: [0.65, 1.15], opacity: [0.7, 0] }}
              transition={{ repeat: Infinity, duration: 2.2, ease: 'easeOut' }}
            />
          )}
          <span
            className="flex h-7 w-7 items-center justify-center rounded-full"
            style={{ backgroundColor: palette.accentSoft, color: palette.accent }}
          >
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: palette.accent }}
            />
          </span>
        </div>

        <div className="min-w-0 flex-1">
          <div className="truncate text-xs font-semibold text-[#132A1E]">{locationLabel}</div>
          <div className="mt-1 flex flex-wrap gap-1.5">
            {subLocations.map((loc) => (
              <span
                key={loc}
                className="aura-mono rounded-md bg-white px-2 py-0.5 text-[10px] text-[#4A6355]"
              >
                {loc}
              </span>
            ))}
          </div>
        </div>
      </div>
    </EditorialCardBase>
  )
}
