'use client'

import { ShieldCheck } from 'lucide-react'
import { EditorialCardBase } from './EditorialCardBase'
import { resolveAuraPalette } from './auraTokens'

/**
 * ServiceCard — Asymmetric capability card with micro-tags and SLA/runtime footer.
 */
export function ServiceCard({
  variant = 'cream',
  customColors,
  icon = ShieldCheck,
  badge = 'SERVICE',
  title = 'Encrypted Session Guard',
  description = 'Exam sessions protect student data with TLS transport and AES-256 encryption at rest.',
  metric = 'AES-256',
  metricLabel = 'end-to-end session security',
  tags = ['TLS 1.2+', 'GDPR Ready', 'Zero Video Upload'],
  slaText = 'Active protection',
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
      <div className="rounded-2xl bg-white/70 p-3.5">
        <div className="flex flex-wrap gap-1.5">
          {tags.map((tag) => (
            <span
              key={tag}
              className="aura-mono rounded-lg px-2.5 py-1 text-[11px] font-medium"
              style={{
                backgroundColor: palette.accentSoft,
                color: palette.accent,
              }}
            >
              {tag}
            </span>
          ))}
        </div>
        {slaText && (
          <div className="mt-2.5 flex items-center gap-2 text-[11px] aura-mono text-[#4A6355]">
            <span
              className="inline-block h-1.5 w-1.5 rounded-full"
              style={{ backgroundColor: palette.accent }}
            />
            <span>{slaText}</span>
          </div>
        )}
      </div>
    </EditorialCardBase>
  )
}
