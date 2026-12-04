'use client'

import { useState } from 'react'
import Link from 'next/link'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import {
  ArrowUpRight,
  BookOpen,
  Camera,
  Check,
  ClipboardCheck,
  GraduationCap,
  LayoutDashboard,
  Radio,
  ShieldCheck,
  Users,
} from 'lucide-react'
import { AURA_EASE } from '../aura/auraTokens'
import { STUDENT_CHECKS, TEACHER_RULES } from './landingData'

const ROLE_CONFIG = {
  student: {
    badge: 'STUDENT ADMIT PASS',
    icon: GraduationCap,
    accent: '#1F5C3E',
    bg: '#E4EDE5',
    title: 'Calm, privacy-first exams—',
    subtitle: 'no creepy video uploads, ever.',
    description:
      'Join with your quiz code, complete a quick pre-flight calibration, and write your exam cleanly. All vision checks stay strictly inside your own browser.',
    ctaLabel: 'Join Exam as Student',
    features: [
      { icon: Camera, title: '2-Min Setup', desc: 'Guided camera & mic check.' },
      { icon: ShieldCheck, title: 'On-Device AI', desc: 'Zero raw video leaves desk.' },
      { icon: BookOpen, title: 'Syllabus & PYQ', desc: 'Notes & papers built right in.' },
    ],
  },
  teacher: {
    badge: 'TEACHER’S PROCTOR CLIPBOARD',
    icon: Users,
    accent: '#285A84',
    bg: '#E2EDF7',
    title: 'Full classroom visibility—',
    subtitle: 'live alerts & clean audit timelines.',
    description:
      'Create quizzes in minutes, customize violation sensitivity per exam, and watch real-time WebSocket flags appear cleanly on your faculty console.',
    ctaLabel: 'Open Teacher Studio',
    features: [
      { icon: LayoutDashboard, title: 'Live Grid', desc: 'Monitor active desks live.' },
      { icon: Radio, title: '<50ms Alerts', desc: 'Instant WebSocket flags.' },
      { icon: ClipboardCheck, title: 'PDF Audits', desc: 'Timestamped exam reports.' },
    ],
  },
}

function RoleNarrative({ config }) {
  const Icon = config.icon
  return (
    <div className="lg:col-span-7">
      <div className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1 shadow-sm">
        <Icon className="h-3.5 w-3.5" style={{ color: config.accent }} />
        <span className="aura-mono text-[11px] font-semibold" style={{ color: config.accent }}>
          {config.badge}
        </span>
      </div>

      <h3 className="mt-4 text-2xl font-extrabold leading-tight tracking-[-0.02em] text-[#132A1E] sm:text-3xl">
        {config.title}
        <span
          className="aura-script block text-[1.15em] font-bold"
          style={{ color: config.accent }}
        >
          {config.subtitle}
        </span>
      </h3>

      <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#365143] sm:text-base">
        {config.description}
      </p>

      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        {config.features.map((feat) => {
          const FeatIcon = feat.icon
          return (
            <div
              key={feat.title}
              className="rounded-2xl border border-[#132A1E]/10 bg-white/85 p-3.5"
            >
              <FeatIcon className="h-4 w-4" style={{ color: config.accent }} />
              <div className="mt-2 text-xs font-bold text-[#132A1E]">{feat.title}</div>
              <p className="mt-0.5 text-[11px] text-[#4A6355]">{feat.desc}</p>
            </div>
          )
        })}
      </div>

      <div className="mt-6">
        <Link
          href="/auth"
          className="inline-flex items-center gap-2 rounded-full bg-[#132A1E] px-6 py-3 text-xs font-bold text-[#FAF8F4] shadow-sm transition-transform hover:-translate-y-0.5"
        >
          <span>{config.ctaLabel}</span>
          <ArrowUpRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  )
}

/**
 * StudentTeacherShowcase — Instant-render role switcher presenting
 * a perforated Student Admit Pass and an interactive Teacher Proctor Clipboard.
 */
export default function StudentTeacherShowcase() {
  const [role, setRole] = useState('student')
  const [checkedIds, setCheckedIds] = useState(() => STUDENT_CHECKS.map((c) => c.id))
  const [enabledRules, setEnabledRules] = useState(() => TEACHER_RULES.map((r) => r.id))
  const prefersReduced = useReducedMotion()

  const toggleItem = (setter, id) => {
    setter((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]))
  }

  const isStudent = role === 'student'
  const activeConfig = ROLE_CONFIG[role]

  return (
    <section id="roles" className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <div className="mb-8 flex flex-col justify-between gap-5 md:flex-row md:items-end">
        <div>
          <span className="aura-mono inline-flex items-center gap-2 rounded-full border border-[#132A1E]/10 bg-white px-3.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#1F5C3E]">
            Both Sides of the Desk
          </span>
          <h2 className="mt-3 text-3xl font-extrabold tracking-[-0.03em] text-[#132A1E] sm:text-4xl">
            Crafted for{' '}
            <span className="aura-calligraphy text-[1.18em] font-bold text-[#1F5C3E]">
              students &amp; teachers
            </span>
          </h2>
        </div>

        <div className="inline-flex rounded-full border border-[#132A1E]/12 bg-[#F3EFE6] p-1.5 self-start md:self-auto">
          <button
            type="button"
            onClick={() => setRole('student')}
            aria-pressed={isStudent}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold transition-all ${
              isStudent
                ? 'bg-[#132A1E] text-[#FAF8F4] shadow-sm'
                : 'text-[#365143] hover:bg-white/80 hover:text-[#132A1E]'
            }`}
          >
            <GraduationCap className="h-3.5 w-3.5" />
            <span>Student’s Desk</span>
          </button>
          <button
            type="button"
            onClick={() => setRole('teacher')}
            aria-pressed={!isStudent}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold transition-all ${
              !isStudent
                ? 'bg-[#132A1E] text-[#FAF8F4] shadow-sm'
                : 'text-[#365143] hover:bg-white/80 hover:text-[#132A1E]'
            }`}
          >
            <Users className="h-3.5 w-3.5" />
            <span>Teacher’s Clipboard</span>
          </button>
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={role}
          initial={prefersReduced ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
          transition={{ duration: 0.22, ease: AURA_EASE }}
          style={{ backgroundColor: activeConfig.bg }}
          className="relative grid gap-8 rounded-[34px] border-2 border-[#132A1E]/12 p-6 sm:p-10 lg:grid-cols-12 lg:items-center shadow-[0_20px_50px_-24px_rgba(19,42,30,0.16)]"
        >
          {isStudent && (
            <>
              <span
                aria-hidden="true"
                className="hidden lg:block absolute -left-3.5 top-1/2 h-7 w-7 -translate-y-1/2 rounded-full border border-[#132A1E]/12 bg-[#FAF8F4]"
              />
              <span
                aria-hidden="true"
                className="hidden lg:block absolute -right-3.5 top-1/2 h-7 w-7 -translate-y-1/2 rounded-full border border-[#132A1E]/12 bg-[#FAF8F4]"
              />
            </>
          )}

          <RoleNarrative config={activeConfig} />

          <div className="lg:col-span-5">
            {isStudent ? (
              <div className="relative rounded-[26px] border-2 border-dashed border-[#132A1E]/20 bg-[#FFFEFA] p-5 sm:p-6 shadow-sm">
                <div className="flex items-center justify-between border-b border-[#132A1E]/10 pb-3">
                  <span className="aura-script text-xl font-bold text-[#132A1E]">
                    Pre-Exam Desk Check
                  </span>
                  <span className="aura-mono rounded-full bg-[#E4EDE5] px-2.5 py-0.5 text-[10px] font-bold text-[#1F5C3E]">
                    {checkedIds.length}/3 READY
                  </span>
                </div>

                <div className="mt-4 space-y-2.5">
                  {STUDENT_CHECKS.map((item) => {
                    const done = checkedIds.includes(item.id)
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => toggleItem(setCheckedIds, item.id)}
                        aria-pressed={done}
                        className={`flex w-full items-center justify-between rounded-2xl border px-3.5 py-2.5 text-left transition-all ${
                          done
                            ? 'border-[#1F5C3E]/30 bg-[#E4EDE5]/65'
                            : 'border-[#132A1E]/10 bg-[#FAF8F4]'
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <span
                            className={`flex h-5 w-5 items-center justify-center rounded-md border ${
                              done
                                ? 'border-[#1F5C3E] bg-[#1F5C3E] text-white'
                                : 'border-[#132A1E]/25 bg-white'
                            }`}
                          >
                            {done && <Check className="h-3.5 w-3.5" />}
                          </span>
                          <span className="text-xs font-semibold text-[#132A1E]">{item.label}</span>
                        </div>
                        <span className="aura-mono text-[10px] text-[#5C7466]">{item.tag}</span>
                      </button>
                    )
                  })}
                </div>
              </div>
            ) : (
              <div className="relative rounded-[28px] border-4 border-[#B89B72] bg-[#FAF7F0] p-5 pt-7 shadow-md">
                <div
                  aria-hidden="true"
                  className="absolute -top-4 left-1/2 flex h-7 w-24 -translate-x-1/2 items-center justify-center rounded-xl border-2 border-[#365143]/40 bg-[#D9DEE2] shadow-sm"
                >
                  <span className="h-1.5 w-10 rounded-full bg-[#7F8C96]" />
                </div>

                <div className="flex items-center justify-between border-b border-[#132A1E]/10 pb-3">
                  <span className="aura-script text-xl font-bold text-[#132A1E]">
                    Exam Guard Switches
                  </span>
                  <span className="aura-mono rounded-full bg-[#E2EDF7] px-2.5 py-0.5 text-[10px] font-bold text-[#285A84]">
                    {enabledRules.length}/3 ACTIVE
                  </span>
                </div>

                <div className="mt-4 space-y-2.5">
                  {TEACHER_RULES.map((rule) => {
                    const active = enabledRules.includes(rule.id)
                    return (
                      <button
                        key={rule.id}
                        type="button"
                        role="switch"
                        aria-checked={active}
                        onClick={() => toggleItem(setEnabledRules, rule.id)}
                        className="flex w-full items-center justify-between rounded-2xl border border-[#132A1E]/10 bg-white px-3.5 py-2.5 text-left transition-colors hover:bg-[#FAF8F4]"
                      >
                        <div>
                          <div className="text-xs font-bold text-[#132A1E]">{rule.label}</div>
                          <div className="aura-mono text-[10px] text-[#5C7466]">{rule.detail}</div>
                        </div>
                        <span
                          className={`flex h-6 w-11 items-center rounded-full p-0.5 transition-colors ${
                            active ? 'bg-[#1F5C3E]' : 'bg-[#D5DBD7]'
                          }`}
                        >
                          <span
                            className={`h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${
                              active ? 'translate-x-5' : 'translate-x-0'
                            }`}
                          />
                        </span>
                      </button>
                    )
                  })}
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </AnimatePresence>
    </section>
  )
}
