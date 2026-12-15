import { useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { ArrowUpRight, Check, GraduationCap, Terminal, Users } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { BorderBeam } from '@/components/magicui'
import GlareHover from '@/components/reactbits/official/GlareHover'
import TrueFocus from '@/components/reactbits/official/TrueFocus'
import { AUDIT_SCENARIOS, STUDENT_CHECKS, TEACHER_RULES } from './landingData'

/**
 * StudentTeacherShowcase — shadcn/ui Tabs + Motion micro-interactions
 * with full mobile min-w-0 & payload wrapping safety.
 */
export default function StudentTeacherShowcase() {
  const [checkedIds, setCheckedIds] = useState(() => STUDENT_CHECKS.map((c) => c.id))
  const [enabledRules, setEnabledRules] = useState(() => TEACHER_RULES.map((r) => r.id))
  const [scenarioId, setScenarioId] = useState(AUDIT_SCENARIOS[0].id)
  const prefersReduced = useReducedMotion()

  const activeScenario =
    AUDIT_SCENARIOS.find((s) => s.id === scenarioId) || AUDIT_SCENARIOS[0]

  const toggleItem = (setter, id) => {
    setter((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]))
  }

  return (
    <section id="roles" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
      <Tabs defaultValue="student" className="w-full">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="min-w-0">
            <div className="aura-mono text-[11px] tracking-[0.2em] text-zinc-500 uppercase">
              02 · Dual Perspectives
            </div>
            <h2 className="mt-3">
              <TrueFocus
                sentence="Calm desks|Clear consoles"
                separator="|"
                focusStyle="brackets"
                borderColor="#A855F7"
                glowColor="rgba(168, 85, 247, 0.35)"
                blurAmount={1.2}
                unfocusedOpacity={0.72}
                cornerSize={10}
                borderWidth={2}
                pauseBetweenAnimations={1.6}
                className="justify-start px-2.5"
                wordClassName="text-xl sm:text-2xl lg:text-[2rem] font-semibold tracking-[-0.03em] text-zinc-100"
              />
            </h2>
          </div>

          <TabsList className="w-fit">
            <TabsTrigger value="student">
              <GraduationCap className="h-3.5 w-3.5" />
              <span>Student Desk</span>
            </TabsTrigger>
            <TabsTrigger value="teacher">
              <Users className="h-3.5 w-3.5" />
              <span>Teacher Console</span>
            </TabsTrigger>
          </TabsList>
        </div>

        {/* Main Studio Container */}
        <div className="relative mt-10 overflow-hidden rounded-[28px] border border-white/[0.08] bg-[#0B0D12] p-5 sm:p-10">
          <BorderBeam size={140} duration={11} colorFrom="rgba(255,255,255,0.4)" colorTo="#34D399" />

          {/* Student View */}
          <TabsContent value="student" className="mt-0">
            <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-10">
              <div className="min-w-0 lg:col-span-6">
                <span className="aura-mono text-[11px] tracking-[0.16em] text-emerald-400 uppercase">
                  Candidate Experience
                </span>
                <h3 className="mt-2.5 text-lg font-semibold tracking-tight text-zinc-100 sm:text-xl">
                  2-minute check. Zero camera anxiety.
                </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-zinc-400">
                Enter with a quiz code, verify framing in seconds, and write distraction-free.
              </p>

                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <Button asChild>
                    <Link to="/auth">
                      <span>Join Exam as Student</span>
                      <ArrowUpRight className="h-4 w-4" />
                    </Link>
                  </Button>
                  <Button asChild variant="outline">
                    <Link to="/syllabus">Browse Syllabus Hub</Link>
                  </Button>
                </div>
              </div>

              <div className="min-w-0 lg:col-span-6">
                <GlareHover
                  width="100%"
                  background="#07080B"
                  borderRadius="16px"
                  borderColor="rgba(255,255,255,0.08)"
                  glareColor="#C084FC"
                  glareOpacity={0.2}
                  rimGlint
                  style={{ display: 'block' }}
                  className="p-5 sm:p-6"
                >
                  <div className="flex items-center justify-between gap-2 border-b border-white/[0.07] pb-3.5">
                    <span className="text-xs font-medium text-zinc-200">
                      Pre-Flight Desk Check
                    </span>
                    <span className="aura-mono text-[11px] text-emerald-400">
                      {checkedIds.length} / {STUDENT_CHECKS.length} VERIFIED
                    </span>
                  </div>

                  <div className="mt-4 space-y-2.5">
                    {STUDENT_CHECKS.map((item) => {
                      const checked = checkedIds.includes(item.id)
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => toggleItem(setCheckedIds, item.id)}
                          className={`flex w-full items-center justify-between gap-2 rounded-xl border px-3.5 py-3 text-left transition-colors sm:px-4 ${
                            checked
                              ? 'border-white/15 bg-white/[0.04]'
                              : 'border-white/[0.06] bg-transparent'
                          }`}
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <span
                              className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                                checked
                                  ? 'border-emerald-400 bg-emerald-400 text-zinc-950'
                                  : 'border-white/20'
                              }`}
                            >
                              {checked && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                            </span>
                            <span className="text-xs font-medium text-zinc-200">{item.label}</span>
                          </div>
                          <span className="aura-mono shrink-0 text-[10px] text-zinc-500">
                            {item.tag}
                          </span>
                        </button>
                      )
                    })}
                  </div>
                </GlareHover>
              </div>
            </div>
          </TabsContent>

          {/* Teacher View */}
          <TabsContent value="teacher" className="mt-0">
            <div className="grid items-start gap-8 lg:grid-cols-12 lg:gap-10">
              <div className="min-w-0 lg:col-span-5">
                <span className="aura-mono text-[11px] tracking-[0.16em] text-zinc-400 uppercase">
                  Faculty Command &amp; Audit
                </span>
                <h3 className="mt-2.5 text-lg font-semibold tracking-tight text-zinc-100 sm:text-xl">
                  Live WebSocket logs &amp; clear timelines.
                </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-zinc-400">
                Toggle rule guards and inspect real-time encrypted WebSocket event payloads.
              </p>

                <div className="mt-6 space-y-2">
                  {TEACHER_RULES.map((rule) => {
                    const active = enabledRules.includes(rule.id)
                    return (
                      <button
                        key={rule.id}
                        type="button"
                        onClick={() => toggleItem(setEnabledRules, rule.id)}
                        className={`flex w-full items-center justify-between gap-3 rounded-xl border px-4 py-2.5 text-left transition-colors ${
                          active
                            ? 'border-white/15 bg-white/[0.04]'
                            : 'border-white/[0.06] bg-transparent opacity-60'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-medium text-zinc-200">{rule.label}</div>
                          <div className="aura-mono text-[10px] text-zinc-500">{rule.detail}</div>
                        </div>
                        <span
                          className={`h-2 w-2 shrink-0 rounded-full ${
                            active ? 'bg-emerald-400' : 'bg-zinc-700'
                          }`}
                        />
                      </button>
                    )
                  })}
                </div>

                <div className="mt-6">
                  <Button asChild>
                    <Link to="/auth">
                      <span>Open Teacher Studio</span>
                      <ArrowUpRight className="h-4 w-4" />
                    </Link>
                  </Button>
                </div>
              </div>

              {/* Interactive Event Audit Inspector (min-w-0 + wrapped JSON for mobile) */}
              <div className="min-w-0 lg:col-span-7">
                <GlareHover
                  width="100%"
                  background="#07080B"
                  borderRadius="16px"
                  borderColor="rgba(255,255,255,0.08)"
                  glareColor="#C084FC"
                  glareOpacity={0.2}
                  rimGlint
                  style={{ display: 'block' }}
                  className="p-4 sm:p-6"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.07] pb-4">
                    <span className="aura-mono text-[10px] tracking-[0.16em] text-zinc-400 uppercase">
                      Simulate Event Payload
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {AUDIT_SCENARIOS.map((sc) => (
                        <button
                          key={sc.id}
                          type="button"
                          onClick={() => setScenarioId(sc.id)}
                          className={`rounded-full px-3 py-1 text-[11px] font-medium transition-colors ${
                            scenarioId === sc.id
                              ? 'bg-zinc-100 text-zinc-950'
                              : 'border border-white/10 text-zinc-400 hover:text-zinc-200'
                          }`}
                        >
                          {sc.title}
                        </button>
                      ))}
                    </div>
                  </div>

                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeScenario.id}
                      initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -6 }}
                      transition={{ duration: 0.2 }}
                      className="mt-5 space-y-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="text-sm font-medium text-zinc-100">
                          {activeScenario.studentEvent}
                        </div>
                        <span
                          className="aura-mono text-[10px] font-semibold"
                          style={{ color: activeScenario.accent }}
                        >
                          {activeScenario.tag}
                        </span>
                      </div>

                      <p className="text-xs leading-relaxed text-zinc-400">
                        {activeScenario.teacherNote}
                      </p>

                      <div>
                        <div className="mb-2 flex items-center justify-between text-[11px]">
                          <span className="text-zinc-400">Integrity Score</span>
                          <span className="aura-mono font-semibold text-zinc-200 tabular-nums">
                            {activeScenario.score} / 100
                          </span>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.08]">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${activeScenario.score}%` }}
                            transition={{ duration: prefersReduced ? 0 : 0.4, ease: 'easeOut' }}
                            className="h-full rounded-full"
                            style={{ backgroundColor: activeScenario.accent }}
                          />
                        </div>
                      </div>

                      <div className="rounded-xl border border-white/[0.07] bg-black/60 p-3.5">
                        <div className="flex items-center gap-2 aura-mono text-[10px] text-zinc-500">
                          <Terminal className="h-3 w-3 shrink-0 text-emerald-400" />
                          <span>WEBSOCKET PAYLOAD</span>
                        </div>
                        <pre className="mt-1.5 max-w-full whitespace-pre-wrap break-words aura-mono text-[11px] leading-relaxed text-zinc-300">
                          {activeScenario.payload}
                        </pre>
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </GlareHover>
              </div>
            </div>
          </TabsContent>
        </div>
      </Tabs>
    </section>
  )
}
