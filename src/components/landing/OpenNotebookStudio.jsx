'use client'

import { useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { BookOpenCheck, Eye, Lock, MonitorOff, Users } from 'lucide-react'
import { AURA_EASE } from '../aura/auraTokens'
import { NOTEBOOK_SCENARIOS } from './landingData'

const SCENARIO_ICONS = {
  tab: MonitorOff,
  gaze: Eye,
  friend: Users,
  clean: Lock,
}

const SKETCH_CONTENT = {
  tab: (
    <>
      <rect x="26" y="18" width="110" height="62" rx="10" fill="#FFFEFA" stroke="#132A1E" strokeWidth="2" />
      <line x1="26" y1="34" x2="136" y2="34" stroke="#132A1E" strokeWidth="1.5" />
      <rect x="86" y="28" width="108" height="58" rx="10" fill="#F6E4E1" stroke="#9E4743" strokeWidth="2" strokeDasharray="4 3" />
      <path d="M126 52 L152 52 M144 45 L152 52 L144 59" stroke="#9E4743" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  gaze: (
    <>
      <path d="M40 48 Q110 12 180 48 Q110 84 40 48 Z" fill="#EBE7F5" stroke="#57468B" strokeWidth="2" />
      <circle cx="128" cy="48" r="14" fill="#FFFFFF" stroke="#57468B" strokeWidth="2" />
      <circle cx="134" cy="48" r="6" fill="#57468B" />
      <path d="M150 48 L192 34" stroke="#57468B" strokeWidth="2" strokeDasharray="4 4" strokeLinecap="round" />
    </>
  ),
  friend: (
    <>
      <circle cx="82" cy="42" r="18" fill="#E4EDE5" stroke="#1F5C3E" strokeWidth="2" />
      <path d="M54 80 C54 64, 110 64, 110 80" fill="none" stroke="#1F5C3E" strokeWidth="2" strokeLinecap="round" />
      <circle cx="138" cy="38" r="16" fill="#F7F0D6" stroke="#876618" strokeWidth="2" strokeDasharray="4 3" />
      <path d="M114 78 C114 64, 162 64, 162 78" fill="none" stroke="#876618" strokeWidth="2" strokeDasharray="4 3" strokeLinecap="round" />
    </>
  ),
  clean: (
    <>
      <path d="M110 14 L152 30 V52 C152 72 132 84 110 90 C88 84 68 72 68 52 V30 Z" fill="#E4EDE5" stroke="#1F5C3E" strokeWidth="2" />
      <path d="M94 50 L105 61 L128 38" fill="none" stroke="#1F5C3E" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
}

/**
 * OpenNotebookStudio — Interactive two-page spiral classroom notebook
 * pairing sticky-note student scenarios with teacher gradebook telemetry.
 */
export default function OpenNotebookStudio() {
  const [selectedId, setSelectedId] = useState(NOTEBOOK_SCENARIOS[0].id)
  const prefersReduced = useReducedMotion()
  const active = NOTEBOOK_SCENARIOS.find((s) => s.id === selectedId) || NOTEBOOK_SCENARIOS[0]

  return (
    <section id="craft-notebook" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
      <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <span className="aura-mono inline-flex items-center gap-2 rounded-full border border-[#132A1E]/10 bg-white px-3.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#1F5C3E]">
            <BookOpenCheck className="h-3.5 w-3.5" />
            Interactive Classroom Notebook
          </span>
          <h2 className="mt-4 text-3xl font-extrabold tracking-[-0.03em] text-[#132A1E] sm:text-4xl">
            Flip through a{' '}
            <span className="aura-calligraphy text-[1.18em] font-bold text-[#1F5C3E]">
              real exam story
            </span>
          </h2>
        </div>
        <p className="aura-script max-w-md text-xl font-semibold text-[#365143]">
          Pick any sticky note on the left page to see how the teacher’s gradebook reacts on the
          right!
        </p>
      </div>

      <div
        id="live-studio"
        className="relative grid overflow-hidden rounded-[34px] border-2 border-[#132A1E]/12 bg-[#FFFEFA] shadow-[0_28px_65px_-24px_rgba(19,42,30,0.2)] lg:grid-cols-12"
      >
        {/* Left Page */}
        <div className="notebook-lined relative border-b border-[#132A1E]/10 p-6 sm:p-9 lg:col-span-6 lg:border-b-0 lg:border-r">
          <div className="aura-mono text-[10px] font-semibold uppercase tracking-wider text-[#5C7466]">
            Page 01 · Student Desk Scenarios
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3">
            {NOTEBOOK_SCENARIOS.map((item, idx) => {
              const Icon = SCENARIO_ICONS[item.id]
              const isSelected = item.id === selectedId
              return (
                <motion.button
                  key={item.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setSelectedId(item.id)}
                  whileHover={prefersReduced ? undefined : { y: -3, rotate: 0 }}
                  style={{
                    backgroundColor: item.stickyBg,
                    rotate: isSelected ? 0 : idx % 2 === 0 ? -1.5 : 1.5,
                  }}
                  className={`relative rounded-2xl border p-3.5 text-left transition-shadow ${
                    isSelected
                      ? 'border-[#132A1E] shadow-[0_12px_24px_-10px_rgba(19,42,30,0.22)] ring-2 ring-[#132A1E]/15'
                      : 'border-[#132A1E]/10 opacity-85 hover:opacity-100'
                  }`}
                >
                  <span className="washi-tape pointer-events-none absolute -top-2 left-1/2 h-3 w-10 -translate-x-1/2 rounded-sm bg-white/75" />
                  <div className="flex items-center justify-between">
                    <Icon className="h-4 w-4" style={{ color: item.stickyInk }} />
                    {isSelected && (
                      <span className="aura-mono text-[9px] font-bold uppercase text-[#132A1E]">
                        Active
                      </span>
                    )}
                  </div>
                  <div
                    className="aura-script mt-2 text-xl font-bold leading-tight"
                    style={{ color: item.stickyInk }}
                  >
                    {item.stickyTitle}
                  </div>
                </motion.button>
              )
            })}
          </div>

          <div className="mt-6 rounded-2xl border border-dashed border-[#132A1E]/20 bg-[#FAF6EE]/80 p-4">
            <AnimatePresence mode="wait">
              <motion.div
                key={active.id}
                initial={prefersReduced ? { opacity: 1 } : { opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.25, ease: AURA_EASE }}
              >
                <svg viewBox="0 0 220 96" className="h-24 w-full" aria-hidden="true">
                  {SKETCH_CONTENT[active.id]}
                </svg>
                <p className="mt-2 text-center text-xs font-semibold text-[#365143]">
                  {active.studentEvent}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Center Spiral Rings */}
        <div
          aria-hidden="true"
          className="pointer-events-none hidden lg:flex absolute inset-y-6 left-1/2 z-20 -translate-x-1/2 flex-col justify-around"
        >
          {Array.from({ length: 10 }).map((_, idx) => (
            <span
              key={idx}
              className="h-3.5 w-7 rounded-full border-2 border-[#365143]/50 bg-[#EDE5D6] shadow-sm"
            />
          ))}
        </div>

        {/* Right Page */}
        <div className="relative flex flex-col justify-between bg-[#FAF7F0] p-6 sm:p-9 lg:col-span-6 lg:pl-12">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="aura-mono text-[10px] font-semibold uppercase tracking-wider text-[#5C7466]">
                Page 02 · Teacher’s Gradebook Log
              </span>

              <AnimatePresence mode="wait">
                <motion.span
                  key={active.stamp}
                  initial={
                    prefersReduced ? { opacity: 1 } : { scale: 1.4, opacity: 0, rotate: -10 }
                  }
                  animate={{ scale: 1, opacity: 1, rotate: -3 }}
                  exit={{ opacity: 0 }}
                  transition={{ type: 'spring', stiffness: 260, damping: 18 }}
                  style={{
                    color: active.stampColor,
                    borderColor: active.stampColor,
                    backgroundColor: active.stampBg,
                  }}
                  className="aura-mono rounded-xl border-2 px-3 py-1 text-[11px] font-extrabold tracking-widest"
                >
                  {active.stamp}
                </motion.span>
              </AnimatePresence>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={active.id}
                initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -10 }}
                transition={{ duration: 0.25, ease: AURA_EASE }}
                className="mt-6"
              >
                <div className="aura-calligraphy text-2xl font-bold text-[#132A1E]">
                  Teacher’s Margin Note:
                </div>
                <p className="aura-script mt-2 text-2xl font-semibold leading-snug text-[#1F5C3E]">
                  “{active.teacherNote}”
                </p>
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="mt-8 rounded-[24px] border-4 border-[#B89B72] bg-[#1C3B2B] p-5 text-[#FAF8F4] shadow-md">
            <div className="flex items-center justify-between">
              <span className="aura-script text-xl font-bold text-[#F7E396]">
                Classroom Chalkboard Meter
              </span>
              <span className="aura-mono text-sm font-bold text-[#9FD9B2]">
                {active.score} / 100
              </span>
            </div>
            <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-white/15">
              <motion.div
                key={active.score}
                initial={prefersReduced ? { width: `${active.score}%` } : { width: 0 }}
                animate={{ width: `${active.score}%` }}
                transition={{ duration: 0.6, ease: AURA_EASE }}
                className="h-full rounded-full bg-[#9FD9B2]"
              />
            </div>
            <div className="mt-2.5 flex items-center justify-between text-[11px] aura-mono text-[#D2E6D9]">
              <span>Scenario: {active.stickyTitle}</span>
              <span>On-device verified</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
