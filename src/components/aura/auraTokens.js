/**
 * AURA 2.0 Design System — Pastel Editorial Tokens
 * Shared color palettes, typography tokens, and motion presets.
 */

export const AURA_TYPOGRAPHY = {
  ink: '#132A1E',          // Dark forest-green primary text
  inkSecondary: '#365143', // Muted forest-green body copy
  inkMuted: '#5C7466',     // Monospace / caption forest-green
  canvas: '#FAF8F4',       // Warm off-white page background
  canvasAlt: '#F3EFE6',    // Warm sandstone secondary surface
  border: 'rgba(19, 42, 30, 0.085)',
  divider: 'rgba(19, 42, 30, 0.1)',
}

export const AURA_PALETTES = {
  cream: {
    name: 'cream',
    bg: '#F5EFE6',
    bgHover: '#F1E9DD',
    accent: '#825B34',
    accentSoft: 'rgba(130, 91, 52, 0.12)',
    border: 'rgba(130, 91, 52, 0.14)',
    pillBg: '#FFFFFF',
    pillText: '#5F4327',
    chartFill: '#C59B6D',
  },
  sage: {
    name: 'sage',
    bg: '#E4EDE5',
    bgHover: '#DCE8DD',
    accent: '#1F5C3E',
    accentSoft: 'rgba(31, 92, 62, 0.12)',
    border: 'rgba(31, 92, 62, 0.14)',
    pillBg: '#FFFFFF',
    pillText: '#1D4D35',
    chartFill: '#4F946E',
  },
  blush: {
    name: 'blush',
    bg: '#F6E4E1',
    bgHover: '#F2DBD7',
    accent: '#9E4743',
    accentSoft: 'rgba(158, 71, 67, 0.12)',
    border: 'rgba(158, 71, 67, 0.14)',
    pillBg: '#FFFFFF',
    pillText: '#7D3532',
    chartFill: '#C97B76',
  },
  lavender: {
    name: 'lavender',
    bg: '#EBE7F5',
    bgHover: '#E4DEF2',
    accent: '#57468B',
    accentSoft: 'rgba(87, 70, 139, 0.12)',
    border: 'rgba(87, 70, 139, 0.14)',
    pillBg: '#FFFFFF',
    pillText: '#473973',
    chartFill: '#8B79C4',
  },
  butter: {
    name: 'butter',
    bg: '#F7F0D6',
    bgHover: '#F3E9C8',
    accent: '#876618',
    accentSoft: 'rgba(135, 102, 24, 0.12)',
    border: 'rgba(135, 102, 24, 0.14)',
    pillBg: '#FFFFFF',
    pillText: '#6B5012',
    chartFill: '#C79F42',
  },
  powderBlue: {
    name: 'powderBlue',
    bg: '#E2EDF7',
    bgHover: '#D8E7F4',
    accent: '#285A84',
    accentSoft: 'rgba(40, 90, 132, 0.12)',
    border: 'rgba(40, 90, 132, 0.14)',
    pillBg: '#FFFFFF',
    pillText: '#214A6D',
    chartFill: '#5C91BE',
  },
}

export function resolveAuraPalette(variant = 'sage', customColors = {}) {
  const base = AURA_PALETTES[variant] || AURA_PALETTES.sage
  return {
    ...base,
    ...(customColors.bg ? { bg: customColors.bg } : {}),
    ...(customColors.accent ? { accent: customColors.accent } : {}),
    ...(customColors.border ? { border: customColors.border } : {}),
  }
}

export const AURA_EASE = [0.22, 1, 0.36, 1]
