'use client'

import { forwardRef, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowRight, Check, PenTool, Sparkles, Stamp } from 'lucide-react'
import { AURA_EASE } from '../aura/auraTokens'
import { SUBJECT_DESKS } from './landingData'

const FloatingStickyNote = forwardRef(function FloatingStickyNote(
  { title, val, bg, ink, className = '' },
  ref
) {
  return (
    <div
      ref={ref}
      className={`hidden sm:block absolute z-20 rounded-2xl border border-[#132A1E]/10 shadow-[0_12px_26px_-10px_rgba(19,42,30,0.18)] ${className}`}
      style={{ backgroundColor: bg }}
    >
      <span className="washi-tape pointer-events-none absolute -top-2 left-1/2 h-3.5 w-12 -translate-x-1/2 rotate-2 rounded-sm border border-[#132A1E]/10 bg-white/60" />
      <div className="aura-mono text-[9px] uppercase tracking-wider text-[#5C7466]">{title}</div>
      <div className="aura-script mt-0.5 text-xl font-bold leading-tight" style={{ color: ink }}>
        {val}
      </div>
    </div>
  )
})

function StationeryDoodle({ prefersReduced }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#132A1E]/18 bg-[#FAF6EE]/70 p-3 sm:col-span-5">
      <svg viewBox="0 0 140 96" className="h-24 w-full" aria-hidden="true">
        <path
          d="M22 76 A48 48 0 0 1 118 76 Z"
          fill="#E4EDE5"
          stroke="#1F5C3E"
          strokeWidth="2"
        />
        <path
          d="M42 76 A28 28 0 0 1 98 76"
          fill="none"
          stroke="#1F5C3E"
          strokeWidth="1.4"
          strokeDasharray="3 3"
        />
        <g transform="rotate(-24 70 46)">
          <rect
            x="26"
            y="38"
            width="74"
            height="12"
            rx="3"
            fill="#F7E396"
            stroke="#132A1E"
            strokeWidth="1.8"
          />
          <polygon
            points="100,38 116,44 100,50"
            fill="#F5EFE6"
            stroke="#132A1E"
            strokeWidth="1.8"
          />
          <polygon points="110,41.8 116,44 110,46.2" fill="#132A1E" />
          <rect
            x="20"
            y="38"
            width="9"
            height="12"
            rx="2"
            fill="#F6E4E1"
            stroke="#132A1E"
            strokeWidth="1.8"
          />
        </g>
        <motion.path
          d="M16 20 L38 12 L28 30 L24 22 Z"
          fill="#E2EDF7"
          stroke="#285A84"
          strokeWidth="1.6"
          animate={prefersReduced ? undefined : { y: [0, -4, 0], x: [0, 3, 0] }}
          transition={{ repeat: Infinity, duration: 3, ease: 'easeInOut' }}
        />
      </svg>
      <span className="aura-script text-sm font-bold text-[#1F5C3E]">
        Sketch · Focus · Submit
      </span>
    </div>
  )
}

/**
 * EditorialHero — School-Life Art & Craft hero combining expressive calligraphy
 * with an interactive spiral-bound exam sheet diorama.
 */
export default function EditorialHero() {
  const [activeId, setActiveId] = useState(SUBJECT_DESKS[0].id)
  const [stamped, setStamped] = useState(true)
  const deskRef = useRef(null)
  const floatLeftRef = useRef(null)
  const floatRightRef = useRef(null)
  const prefersReduced = useReducedMotion()

  const active = SUBJECT_DESKS.find((d) => d.id === activeId) || SUBJECT_DESKS[0]

  useEffect(() => {
    if (prefersReduced || !deskRef.current) return
    gsap.registerPlugin(ScrollTrigger)

    const ctx = gsap.context(() => {
      gsap.to(deskRef.current, {
        y: -24,
        ease: 'none',
        scrollTrigger: { trigger: deskRef.current, start: 'top 20%', end: 'bottom top', scrub: 0.6 },
      })
      if (floatLeftRef.current) {
        gsap.to(floatLeftRef.current, {
          y: -18,
          rotation: -5,
          ease: 'none',
          scrollTrigger: { trigger: deskRef.current, start: 'top 30%', end: 'bottom top', scrub: 0.8 },
        })
      }
      if (floatRightRef.current) {
        gsap.to(floatRightRef.current, {
          y: 16,
          rotation: 5,
          ease: 'none',
          scrollTrigger: { trigger: deskRef.current, start: 'top 30%', end: 'bottom top', scrub: 0.8 },
        })
      }
    }, deskRef)

    return () => ctx.revert()
  }, [prefersReduced])

  const triggerStamp = () => {
    setStamped(false)
    setTimeout(() => setStamped(true), 80)
  }

  return (
    <section className="relative overflow-hidden pt-28 pb-16 sm:pt-36 sm:pb-24">
      <div className="aura-grid-pattern pointer-events-none absolute inset-0 opacity-75" />
      <div
        className="pointer-events-none absolute -top-20 -left-16 h-96 w-96 rounded-full blur-3xl"
        style={{ background: 'radial-gradient(circle, rgba(247,240,214,0.85) 0%, transparent 70%)' }}
      />
      <div
        className="pointer-events-none absolute top-24 right-0 h-96 w-96 rounded-full blur-3xl"
        style={{ background: 'radial-gradient(circle, rgba(228,237,229,0.9) 0%, transparent 70%)' }}
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Left: Calligraphy + Craft Stationery Headline */}
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: AURA_EASE }}
            className="lg:col-span-6"
          >
            <div className="relative inline-flex items-center gap-2.5 rounded-2xl border border-[#132A1E]/12 bg-[#F7F0D6] px-4 py-2 shadow-sm -rotate-1">
              <span className="washi-tape pointer-events-none absolute -top-2.5 left-6 h-4 w-12 -rotate-3 rounded-sm border border-[#132A1E]/10 bg-[#E4EDE5]/80" />
              <PenTool className="h-3.5 w-3.5 text-[#876618]" />
              <span className="aura-script text-lg font-bold leading-none text-[#132A1E]">
                Handcrafted for schools &amp; universities
              </span>
            </div>

            <h1 className="mt-6 text-4xl font-extrabold leading-[1.08] tracking-[-0.03em] text-[#132A1E] sm:text-5xl lg:text-[3.55rem]">
              Fair online exams,{' '}
              <span className="relative inline-block">
                <span className="aura-calligraphy relative z-10 px-1 text-[1.16em] font-bold text-[#1F5C3E]">
                  crafted with care
                </span>
                <svg
                  viewBox="0 0 280 24"
                  className="pointer-events-none absolute -bottom-1 left-0 h-5 w-full"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <motion.path
                    d="M4 15 Q 75 6, 140 14 T 276 11"
                    fill="none"
                    stroke="#F7E396"
                    strokeWidth="12"
                    strokeLinecap="round"
                    initial={prefersReduced ? { pathLength: 1 } : { pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.9, delay: 0.25, ease: AURA_EASE }}
                  />
                </svg>
              </span>{' '}
              for every classroom.
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#365143] sm:text-[1.05rem]">
              Alice brings the warmth of a trusted exam hall to the web—combining browser-native
              vision, calm student focus checks, and live teacher alerts without uploading raw
              student video.
            </p>

            <div className="mt-4 inline-flex items-center gap-2 text-[#57468B]">
              <svg width="36" height="20" viewBox="0 0 36 20" fill="none" aria-hidden="true">
                <path
                  d="M2 14 C 12 2, 24 2, 32 10 M27 5 L33 10 L26 14"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span className="aura-script text-xl font-semibold">
                Try clicking the subject tabs on the exam sheet!
              </span>
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                href="/auth"
                className="group inline-flex items-center gap-2 rounded-full bg-[#132A1E] px-6 py-3.5 text-sm font-semibold text-[#FAF8F4] shadow-[0_14px_28px_-10px_rgba(19,42,30,0.35)] transition-all hover:-translate-y-0.5 hover:bg-[#1E402E]"
              >
                <span>Enter Exam Desk</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </Link>

              <a
                href="#craft-notebook"
                className="inline-flex items-center gap-2 rounded-full border border-[#132A1E]/15 bg-white px-6 py-3.5 text-sm font-semibold text-[#132A1E] shadow-sm transition-all hover:bg-[#F3EFE6]"
              >
                <Sparkles className="h-4 w-4 text-[#1F5C3E]" />
                <span>Explore Open Notebook</span>
              </a>
            </div>
          </motion.div>

          {/* Right: School Desk & Spiral Exam Sheet Diorama */}
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.15, ease: AURA_EASE }}
            className="relative lg:col-span-6"
          >
            <FloatingStickyNote
              ref={floatLeftRef}
              {...active.stickyNotes[0]}
              className="-left-6 -bottom-5 w-40 -rotate-3 p-3 will-change-transform"
            />
            <FloatingStickyNote
              ref={floatRightRef}
              {...active.stickyNotes[1]}
              className="-right-4 -bottom-6 w-44 rotate-3 p-3.5 will-change-transform"
            />

            <div
              ref={deskRef}
              className="relative rounded-[34px] border border-[#132A1E]/12 bg-[#EDE5D6] p-4 sm:p-6 shadow-[0_28px_60px_-22px_rgba(19,42,30,0.22)] will-change-transform"
            >
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2 pl-2">
                <div className="flex flex-wrap gap-1.5">
                  {SUBJECT_DESKS.map((tab) => {
                    const isSelected = tab.id === activeId
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => {
                          setActiveId(tab.id)
                          triggerStamp()
                        }}
                        style={{
                          backgroundColor: isSelected ? tab.tabBg : 'rgba(255,255,255,0.65)',
                          color: isSelected ? tab.tabInk : '#4A6355',
                        }}
                        className={`rounded-t-2xl rounded-b-lg border border-[#132A1E]/10 px-3.5 py-1.5 text-xs font-bold transition-all ${
                          isSelected ? '-translate-y-0.5 shadow-sm' : 'hover:bg-white'
                        }`}
                      >
                        {tab.tabLabel}
                      </button>
                    )
                  })}
                </div>

                <button
                  type="button"
                  onClick={triggerStamp}
                  className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-[11px] font-bold text-[#132A1E] shadow-sm transition-transform hover:scale-105 active:scale-95"
                >
                  <Stamp className="h-3.5 w-3.5 text-[#9E4743]" />
                  <span>Stamp Sheet</span>
                </button>
              </div>

              <div className="relative overflow-hidden rounded-[26px] border border-[#132A1E]/12 bg-[#FFFEFA] shadow-inner">
                <div className="flex items-center justify-around border-b border-[#132A1E]/10 bg-[#FAF6EE] px-6 py-2.5">
                  {Array.from({ length: 9 }).map((_, idx) => (
                    <span
                      key={idx}
                      className="h-3.5 w-3.5 rounded-full border-2 border-[#365143]/40 bg-[#EDE5D6] shadow-inner"
                    />
                  ))}
                </div>

                <div className="pointer-events-none absolute top-10 bottom-0 left-10 w-[1.5px] bg-[#D97C78]/40" />

                <div className="notebook-lined relative px-6 py-5 pl-14 sm:px-8 sm:py-6 sm:pl-16">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={active.id}
                      initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
                      transition={{ duration: 0.25, ease: AURA_EASE }}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <div className="aura-mono text-[10px] uppercase tracking-wider text-[#5C7466]">
                            ALICE EXAM SHEET · LIVE CHECK
                          </div>
                          <h3 className="mt-1 text-base font-extrabold text-[#132A1E] sm:text-lg">
                            {active.paperTitle}
                          </h3>
                        </div>

                        <AnimatePresence>
                          {stamped && (
                            <motion.div
                              initial={
                                prefersReduced
                                  ? { opacity: 1 }
                                  : { scale: 1.7, opacity: 0, rotate: -14 }
                              }
                              animate={{ scale: 1, opacity: 1, rotate: -6 }}
                              transition={{ type: 'spring', stiffness: 280, damping: 18 }}
                              className="rounded-xl border-2 border-[#1F5C3E] bg-[#E4EDE5]/75 px-3 py-1 text-center"
                            >
                              <div className="aura-mono text-[11px] font-extrabold tracking-widest text-[#1F5C3E]">
                                {active.stampText}
                              </div>
                              <div className="aura-mono text-[8px] font-semibold text-[#1F5C3E]">
                                {active.stampSub}
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>

                      <p className="aura-script mt-3 text-xl font-semibold text-[#285A84]">
                        “{active.handwrittenNote}”
                      </p>

                      <div className="mt-4 grid items-center gap-4 sm:grid-cols-12">
                        <div className="space-y-2 sm:col-span-7">
                          {active.questions.map((item) => (
                            <div
                              key={item.q}
                              className="flex items-center justify-between rounded-xl border border-[#132A1E]/8 bg-[#FAF8F4]/90 px-3 py-2"
                            >
                              <span className="text-xs font-semibold text-[#132A1E]">{item.q}</span>
                              <span className="inline-flex items-center gap-1 text-[10px] aura-mono font-semibold text-[#1F5C3E]">
                                <Check className="h-3 w-3" />
                                {item.status}
                              </span>
                            </div>
                          ))}
                        </div>

                        <StationeryDoodle prefersReduced={prefersReduced} />
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
