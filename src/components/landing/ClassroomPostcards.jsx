'use client'

import { motion, useReducedMotion } from 'framer-motion'
import { AURA_EASE } from '../aura/auraTokens'
import { POSTCARDS } from './landingData'

/**
 * ClassroomPostcards — Hanging hallway postcards clipped to a dashed twine
 * with wooden clothespins and calligraphic educator/student signatures.
 */
export default function ClassroomPostcards() {
  const prefersReduced = useReducedMotion()

  return (
    <section className="relative mx-auto max-w-7xl px-4 pb-24 pt-10 sm:px-6 lg:px-8">
      <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="aura-mono inline-flex items-center gap-2 rounded-full border border-[#132A1E]/10 bg-white px-3.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#1F5C3E]">
            Classroom Postcards
          </span>
          <h2 className="mt-4 text-3xl font-extrabold tracking-[-0.03em] text-[#132A1E] sm:text-4xl">
            Notes hung along the{' '}
            <span className="aura-calligraphy text-[1.18em] font-bold text-[#1F5C3E]">
              hallway wall
            </span>
          </h2>
        </div>
        <span className="aura-script text-xl font-semibold text-[#5C7466]">
          Signed with love by students &amp; educators
        </span>
      </div>

      <div className="relative">
        <svg
          viewBox="0 0 1200 44"
          className="pointer-events-none hidden md:block w-full h-11 -mb-4"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M0 10 Q 300 42, 600 18 T 1200 14"
            fill="none"
            stroke="#825B34"
            strokeWidth="2"
            strokeDasharray="6 4"
            opacity="0.45"
          />
        </svg>

        <div className="grid gap-7 md:grid-cols-3">
          {POSTCARDS.map((card) => (
            <motion.blockquote
              key={card.author}
              whileHover={prefersReduced ? undefined : { rotate: 0, y: -6 }}
              transition={{ duration: 0.25, ease: AURA_EASE }}
              style={{
                backgroundColor: card.bg,
                rotate: prefersReduced ? 0 : card.tilt,
              }}
              className="relative flex h-full flex-col justify-between rounded-[28px] border border-[#132A1E]/10 p-7 pt-8 shadow-[0_16px_34px_-16px_rgba(19,42,30,0.16)]"
            >
              <div
                aria-hidden="true"
                className="absolute -top-3.5 left-1/2 flex h-7 w-4 -translate-x-1/2 items-center justify-center rounded-sm border border-[#132A1E]/20 bg-[#D8B98B] shadow-sm"
              >
                <span
                  className="h-1.5 w-2.5 rounded-full"
                  style={{ backgroundColor: card.clipColor }}
                />
              </div>

              <div>
                <span className="aura-mono inline-block rounded-full bg-white px-3 py-1 text-[10px] font-semibold text-[#1F5C3E] shadow-sm">
                  {card.tag}
                </span>
                <p className="mt-5 text-base font-medium leading-relaxed text-[#132A1E]">
                  “{card.quote}”
                </p>
              </div>

              <footer className="mt-6 border-t border-[#132A1E]/12 pt-4">
                <div className="aura-calligraphy text-2xl font-bold text-[#132A1E]">
                  {card.author}
                </div>
                <div className="aura-mono text-[11px] text-[#5C7466]">{card.role}</div>
              </footer>
            </motion.blockquote>
          ))}
        </div>
      </div>
    </section>
  )
}
