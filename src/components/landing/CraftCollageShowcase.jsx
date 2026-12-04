'use client'

import { useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { BellRing, Check, RotateCcw } from 'lucide-react'
import { AURA_EASE } from '../aura/auraTokens'
import { CLASSROOM_TOOLS } from './landingData'

/**
 * Illustrated physical SVG stationery objects displayed along the wooden desk tray.
 */
function StationeryToolIcon({ id }) {
  switch (id) {
    case 'protractor':
      return (
        <svg viewBox="0 0 80 56" className="h-14 w-20 drop-shadow-sm" aria-hidden="true">
          <path d="M10 46 A30 30 0 0 1 70 46 Z" fill="#E4EDE5" stroke="#132A1E" strokeWidth="2.2" />
          <path d="M23 46 A17 17 0 0 1 57 46" fill="none" stroke="#1F5C3E" strokeWidth="1.6" strokeDasharray="3 2" />
          <line x1="40" y1="46" x2="58" y2="26" stroke="#9E4743" strokeWidth="2" strokeLinecap="round" />
        </svg>
      )
    case 'magnifier':
      return (
        <svg viewBox="0 0 80 56" className="h-14 w-20 drop-shadow-sm" aria-hidden="true">
          <circle cx="34" cy="24" r="15" fill="#E2EDF7" stroke="#132A1E" strokeWidth="2.4" />
          <circle cx="34" cy="24" r="9" fill="#FFFFFF" opacity="0.65" />
          <line x1="45" y1="35" x2="62" y2="50" stroke="#825B34" strokeWidth="5.5" strokeLinecap="round" />
        </svg>
      )
    case 'fountainPen':
      return (
        <svg viewBox="0 0 80 56" className="h-14 w-20 drop-shadow-sm" aria-hidden="true">
          <g transform="rotate(-28 40 28)">
            <rect x="14" y="22" width="38" height="12" rx="4" fill="#F6E4E1" stroke="#132A1E" strokeWidth="2.2" />
            <polygon points="52,22 68,28 52,34" fill="#F7E396" stroke="#132A1E" strokeWidth="2" />
            <circle cx="57" cy="28" r="1.8" fill="#132A1E" />
          </g>
        </svg>
      )
    case 'bell':
      return (
        <svg viewBox="0 0 80 56" className="h-14 w-20 drop-shadow-sm" aria-hidden="true">
          <path d="M24 38 C24 22, 30 14, 40 14 C50 14, 56 22, 56 38 L61 43 L19 43 Z" fill="#F7E396" stroke="#132A1E" strokeWidth="2.2" strokeLinejoin="round" />
          <circle cx="40" cy="46" r="4" fill="#876618" stroke="#132A1E" strokeWidth="1.6" />
          <path d="M16 18 C12 22, 12 28, 16 32 M64 18 C68 22, 68 28, 64 32" fill="none" stroke="#57468B" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      )
    case 'waxSeal':
      return (
        <svg viewBox="0 0 80 56" className="h-14 w-20 drop-shadow-sm" aria-hidden="true">
          <circle cx="40" cy="28" r="18" fill="#9E4743" stroke="#132A1E" strokeWidth="2.2" />
          <circle cx="40" cy="28" r="12" fill="none" stroke="#F6E4E1" strokeWidth="1.6" strokeDasharray="3 2" />
          <path d="M34 28 L38 32 L47 23" fill="none" stroke="#FAF8F4" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )
    default:
      return (
        <svg viewBox="0 0 80 56" className="h-14 w-20 drop-shadow-sm" aria-hidden="true">
          <g transform="rotate(-12 40 28)">
            <rect x="10" y="20" width="60" height="16" rx="3" fill="#EBE7F5" stroke="#132A1E" strokeWidth="2.2" />
            <path d="M20 20 V27 M30 20 V25 M40 20 V28 M50 20 V25 M60 20 V27" stroke="#57468B" strokeWidth="1.8" strokeLinecap="round" />
          </g>
        </svg>
      )
  }
}

/**
 * Interactive chalkboard sketch stage tailored to the selected stationery tool.
 */
function ChalkboardInteractiveStage({ activeId, prefersReduced }) {
  const [gazeAngle, setGazeAngle] = useState(0)
  const [extraFace, setExtraFace] = useState(false)
  const [chalkRules, setChalkRules] = useState(['tab', 'full', 'audio'])
  const [bellPulse, setBellPulse] = useState(0)
  const [selectedBar, setSelectedBar] = useState(4)

  const toggleChalkRule = (key) => {
    setChalkRules((prev) => (prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]))
  }

  if (activeId === 'protractor') {
    const offScreen = Math.abs(gazeAngle) > 16
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between text-xs aura-mono text-[#9FD9B2]">
          <span>CHALK GAZE PROTRACTOR</span>
          <span className={offScreen ? 'text-[#F4B9B2]' : 'text-[#9FD9B2]'}>
            {gazeAngle > 0 ? `+${gazeAngle}°` : `${gazeAngle}°`} ·{' '}
            {offScreen ? 'Off-screen flagged' : 'On-desk focus'}
          </span>
        </div>

        <svg viewBox="0 0 260 120" className="h-32 w-full" aria-hidden="true">
          <path d="M40 100 A90 90 0 0 1 220 100" fill="none" stroke="rgba(255,255,255,0.28)" strokeWidth="2" strokeDasharray="5 5" />
          <path d="M75 62 Q130 24 185 62 Q130 100 75 62 Z" fill="none" stroke="#FAF8F4" strokeWidth="2.2" />
          <motion.circle
            cx={130}
            cy={62}
            r={13}
            fill={offScreen ? '#F4B9B2' : '#9FD9B2'}
            animate={{ x: gazeAngle * 0.9 }}
            transition={{ duration: prefersReduced ? 0 : 0.2 }}
          />
          <motion.circle
            cx={130}
            cy={62}
            r={5}
            fill="#132A1E"
            animate={{ x: gazeAngle * 1.05 }}
            transition={{ duration: prefersReduced ? 0 : 0.2 }}
          />
        </svg>

        <div className="flex items-center gap-3">
          <span className="aura-mono text-[10px] text-[#D2E6D9]">-25°</span>
          <input
            type="range"
            min={-25}
            max={25}
            value={gazeAngle}
            onChange={(e) => setGazeAngle(Number(e.target.value))}
            aria-label="Adjust gaze angle"
            className="h-1.5 flex-1 cursor-pointer accent-[#9FD9B2]"
          />
          <span className="aura-mono text-[10px] text-[#D2E6D9]">+25°</span>
          <button
            type="button"
            onClick={() => setGazeAngle(0)}
            aria-label="Reset gaze angle"
            className="rounded-full bg-white/10 p-1.5 text-[#FAF8F4] hover:bg-white/20"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    )
  }

  if (activeId === 'magnifier') {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <span className="aura-mono text-xs text-[#F7E396]">
            {extraFace ? '2 FACES IN FRAME — ALERT!' : '1 VERIFIED STUDENT'}
          </span>
          <button
            type="button"
            onClick={() => setExtraFace((v) => !v)}
            className="rounded-full bg-[#F7E396] px-3 py-1 text-[11px] font-bold text-[#132A1E]"
          >
            {extraFace ? 'Remove Extra Face' : 'Sketch 2nd Person'}
          </button>
        </div>

        <svg viewBox="0 0 260 118" className="h-32 w-full" aria-hidden="true">
          <circle cx="96" cy="52" r="22" fill="none" stroke="#9FD9B2" strokeWidth="2.4" />
          <path d="M64 102 C64 78, 128 78, 128 102" fill="none" stroke="#9FD9B2" strokeWidth="2.4" strokeLinecap="round" />
          {extraFace && (
            <g>
              <circle cx="164" cy="48" r="20" fill="none" stroke="#F4B9B2" strokeWidth="2.4" strokeDasharray="5 3" />
              <path d="M134 100 C134 78, 194 78, 194 100" fill="none" stroke="#F4B9B2" strokeWidth="2.4" strokeDasharray="5 3" />
            </g>
          )}
          <circle cx="130" cy="56" r="44" fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="2" />
        </svg>
      </div>
    )
  }

  if (activeId === 'fountainPen') {
    const items = [
      { id: 'tab', label: 'Tab-Switch Limit (max 3)' },
      { id: 'full', label: 'Fullscreen Exit Guard' },
      { id: 'audio', label: 'Smart Audio Calibration' },
    ]
    return (
      <div className="space-y-2.5">
        <div className="aura-mono text-xs text-[#F4B9B2]">TEACHER CHALK CHECKLIST</div>
        {items.map((item) => {
          const checked = chalkRules.includes(item.id)
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => toggleChalkRule(item.id)}
              aria-pressed={checked}
              className="flex w-full items-center justify-between rounded-xl border border-white/15 bg-black/20 px-3.5 py-2.5 text-left"
            >
              <span className="aura-script text-xl text-[#FAF8F4]">{item.label}</span>
              <span
                className={`flex h-5 w-5 items-center justify-center rounded border ${
                  checked ? 'border-[#9FD9B2] bg-[#9FD9B2] text-[#132A1E]' : 'border-white/40'
                }`}
              >
                {checked && <Check className="h-3.5 w-3.5" />}
              </span>
            </button>
          )
        })}
      </div>
    )
  }

  if (activeId === 'bell') {
    return (
      <div className="flex flex-col items-center justify-center space-y-3 py-2">
        <div className="relative flex h-24 w-24 items-center justify-center">
          <motion.span
            key={bellPulse}
            initial={prefersReduced ? { opacity: 0 } : { scale: 0.7, opacity: 0.85 }}
            animate={{ scale: 1.5, opacity: 0 }}
            transition={{ duration: 0.8 }}
            className="pointer-events-none absolute inset-0 rounded-full border-2 border-[#C9BEF2]"
          />
          <button
            type="button"
            onClick={() => setBellPulse((p) => p + 1)}
            className="relative z-10 flex h-16 w-16 items-center justify-center rounded-full bg-[#C9BEF2] text-[#132A1E] shadow-md transition-transform hover:scale-105 active:scale-95"
            aria-label="Ring alert bell"
          >
            <BellRing className="h-7 w-7" />
          </button>
        </div>
        <div className="aura-script text-xl text-[#C9BEF2]">
          {bellPulse > 0 ? `Alert dispatched #${bellPulse} in <50ms!` : 'Click bell to test live alert ripple'}
        </div>
      </div>
    )
  }

  if (activeId === 'waxSeal') {
    return (
      <div className="space-y-3 py-1">
        <div className="aura-mono text-xs text-[#A9D3F5]">ZERO-UPLOAD PRIVACY FLOW</div>
        <div className="grid grid-cols-3 items-center gap-2 text-center">
          <div className="rounded-xl border border-[#9FD9B2]/40 bg-black/20 p-3">
            <div className="aura-script text-lg text-[#9FD9B2]">Student Desk</div>
            <div className="aura-mono text-[10px] text-[#D2E6D9]">Local WebGL CV</div>
          </div>
          <div className="aura-mono text-[11px] text-[#F4B9B2]">0 MB/s raw video ✕</div>
          <div className="rounded-xl border border-[#A9D3F5]/40 bg-black/20 p-3">
            <div className="aura-script text-lg text-[#A9D3F5]">Faculty Log</div>
            <div className="aura-mono text-[10px] text-[#D2E6D9]">AES-256 Events</div>
          </div>
        </div>
      </div>
    )
  }

  const bars = [
    { label: 'Q1', val: 91 },
    { label: 'Q2', val: 95 },
    { label: 'Q3', val: 84 },
    { label: 'Q4', val: 97 },
    { label: 'Q5', val: 99 },
  ]
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between text-xs aura-mono text-[#F7E396]">
        <span>CHALK SCORE GRAPH ({bars[selectedBar].label})</span>
        <span>{bars[selectedBar].val}% integrity</span>
      </div>
      <div className="flex h-24 items-end gap-2.5 rounded-xl border border-white/15 bg-black/15 p-3">
        {bars.map((b, i) => (
          <button
            key={b.label}
            type="button"
            onClick={() => setSelectedBar(i)}
            onMouseEnter={() => setSelectedBar(i)}
            className="flex flex-1 flex-col items-center gap-1"
          >
            <div className="flex h-14 w-full items-end">
              <div
                className="w-full rounded-t-md transition-all"
                style={{
                  height: `${b.val}%`,
                  backgroundColor: i === selectedBar ? '#F7E396' : 'rgba(255,255,255,0.28)',
                }}
              />
            </div>
            <span className="aura-mono text-[10px] text-[#D2E6D9]">{b.label}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

/**
 * CraftCollageShowcase — Interactive Oak-Framed Classroom Chalkboard paired
 * with a physical wooden desk tray of 6 clickable SVG stationery tools.
 */
export default function CraftCollageShowcase() {
  const [activeId, setActiveId] = useState(CLASSROOM_TOOLS[0].id)
  const prefersReduced = useReducedMotion()
  const active = CLASSROOM_TOOLS.find((t) => t.id === activeId) || CLASSROOM_TOOLS[0]

  return (
    <section id="features" className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-20 lg:px-8">
      <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <span className="aura-mono inline-flex items-center gap-2 rounded-full border border-[#132A1E]/10 bg-white px-3.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#9E4743]">
            Interactive Chalkboard &amp; Pencil Box
          </span>
          <h2 className="mt-3 text-3xl font-extrabold tracking-[-0.03em] text-[#132A1E] sm:text-4xl">
            Pick a{' '}
            <span className="aura-calligraphy text-[1.18em] font-bold text-[#1F5C3E]">
              classroom tool
            </span>{' '}
            off the desk
          </h2>
        </div>
        <p className="aura-script max-w-md text-xl font-semibold text-[#365143]">
          No boring boxes—tap any stationery item on the wooden tray below to draw on the board!
        </p>
      </div>

      {/* Main Oak-Framed Classroom Chalkboard */}
      <div id="aura-cards" className="relative">
        <div className="rounded-[30px] border-[10px] border-[#A88358] bg-[#1B392A] p-6 text-[#FAF8F4] shadow-[0_28px_60px_-24px_rgba(19,42,30,0.45)] sm:p-10">
          <AnimatePresence mode="wait">
            <motion.div
              key={active.id}
              initial={prefersReduced ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: AURA_EASE }}
              className="grid items-center gap-8 lg:grid-cols-12"
            >
              {/* Chalkboard Left Lesson Text */}
              <div className="lg:col-span-5">
                <span
                  className="aura-mono inline-block rounded-full bg-white/10 px-3 py-1 text-[10px] font-semibold tracking-wider"
                  style={{ color: active.accent }}
                >
                  {active.chalkTag}
                </span>
                <h3 className="aura-script mt-4 text-4xl font-bold leading-none text-white sm:text-5xl">
                  {active.chalkTitle}
                </h3>
                <p className="mt-4 text-sm leading-relaxed text-[#D2E6D9] sm:text-base">
                  {active.chalkNote}
                </p>
                <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/20 px-4 py-1.5">
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: active.accent }} />
                  <span className="aura-mono text-xs font-bold text-white">{active.metric}</span>
                </div>
              </div>

              {/* Chalkboard Right Interactive Diagram */}
              <div className="rounded-2xl border border-dashed border-white/20 bg-black/15 p-5 lg:col-span-7">
                <ChalkboardInteractiveStage activeId={active.id} prefersReduced={prefersReduced} />
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Chalkboard Bottom Ledge (Chalk sticks & Duster) */}
          <div className="mt-7 flex items-center justify-between border-t-4 border-[#8C6B43] pt-3">
            <div className="flex items-center gap-2">
              <span className="h-2 w-10 rounded-full bg-[#FAF8F4]/90" />
              <span className="h-2 w-8 rounded-full bg-[#F7E396]/90" />
              <span className="h-2 w-7 rounded-full bg-[#F4B9B2]/90" />
            </div>
            <div className="flex items-center gap-2 rounded-md border border-[#8C6B43] bg-[#D8B98B] px-3 py-1">
              <span className="h-1.5 w-8 rounded-sm bg-[#365143]" />
              <span className="aura-mono text-[9px] font-bold text-[#132A1E]">DUSTER</span>
            </div>
          </div>
        </div>

        {/* Physical Wooden Desk Tray holding 6 Tactile SVG Stationery Tools */}
        <div className="mx-auto -mt-3 max-w-6xl rounded-b-[28px] border-x border-b border-[#132A1E]/15 bg-[#EFE6D5] px-4 py-5 shadow-[0_18px_36px_-18px_rgba(19,42,30,0.2)] sm:px-8">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {CLASSROOM_TOOLS.map((tool) => {
              const selected = tool.id === activeId
              return (
                <motion.button
                  key={tool.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setActiveId(tool.id)}
                  whileHover={prefersReduced ? undefined : { y: -6 }}
                  className={`flex flex-col items-center rounded-2xl px-2 py-3 text-center transition-all ${
                    selected
                      ? 'bg-[#FFFEFA] shadow-[0_12px_24px_-10px_rgba(19,42,30,0.25)] ring-2 ring-[#132A1E]/20 -translate-y-1.5'
                      : 'hover:bg-white/60'
                  }`}
                >
                  <StationeryToolIcon id={tool.id} />
                  <span className="aura-script mt-1 text-lg font-bold leading-tight text-[#132A1E]">
                    {tool.name}
                  </span>
                  <span className="aura-mono text-[10px] text-[#5C7466]">{tool.shortLabel}</span>
                </motion.button>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
