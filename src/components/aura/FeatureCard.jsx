'use client'

import { Sparkles } from 'lucide-react'
import { EditorialCardBase } from './EditorialCardBase'
import { resolveAuraPalette } from './auraTokens'

/**
 * FeatureCard — Flagship editorial feature card with asymmetric highlight callout.
 */
export function FeatureCard({
  variant = 'blush',
  customColors,
  icon = Sparkles,
  badge = 'CORE ENGINE',
  title = 'Multi-Face Guard',
  description = 'Detects unauthorized bystanders in real time and captures structured audit timestamps.',
  metric = 'Real-time',
  metricLabel = 'continuous frame inspection',
  highlight = 'Zero server video storage · Browser native',
  delay = 0,
  className = '',
}) {
  const palette = resolveAuraPalette(variant, customColors)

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
      {highlight && (
        <div
          className="flex items-center gap-2 rounded-2xl px-3.5 py-2.5 text-xs font-medium"
          style={{
            backgroundColor: 'rgba(255,255,255,0.78)',
            color: palette.accent,
          }}
        >
          <span
            className="h-2 w-2 shrink-0 rounded-full"
            style={{ backgroundColor: palette.accent }}
          />
          <span>{highlight}</span>
        </div>
      )}
    </EditorialCardBase>
  )
}
