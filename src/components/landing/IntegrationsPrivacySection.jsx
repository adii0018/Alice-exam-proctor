import { Link } from 'react-router-dom'
import {
  BookOpen,
  Camera,
  Cpu,
  EyeOff,
  FileText,
  GraduationCap,
  HardDrive,
  Key,
  Lock,
  Mic,
  Monitor,
  Radio,
  ScrollText,
  Server,
  ShieldCheck,
} from 'lucide-react'
import TiltedCard from '@/components/reactbits/TiltedCard'
import { PRIVACY_PILLARS } from './stageThemeData'

const LEFT_NODES = [
  { icon: Camera, label: 'Webcam', pos: 'left-[8%] top-[14%]' },
  { icon: Cpu, label: 'FaceMesh', pos: 'left-[22%] top-[24%]' },
  { icon: Mic, label: 'WebAudio', pos: 'left-[6%] top-[46%]' },
  { icon: ShieldCheck, label: 'BlazeFace', pos: 'left-[22%] top-[50%]' },
  { icon: Monitor, label: 'Fullscreen', pos: 'left-[10%] top-[76%]' },
  { icon: Lock, label: 'Local RAM', pos: 'left-[24%] top-[74%]' },
]

const RIGHT_NODES = [
  { icon: Radio, label: 'WebSocket', pos: 'right-[22%] top-[22%]' },
  { icon: Server, label: 'Django API', pos: 'right-[8%] top-[14%]' },
  { icon: Key, label: 'AES-256', pos: 'right-[22%] top-[50%]' },
  { icon: BookOpen, label: 'Syllabus Hub', pos: 'right-[6%] top-[46%]' },
  { icon: FileText, label: 'PYQ Archive', pos: 'right-[24%] top-[74%]' },
  { icon: GraduationCap, label: 'CBSE Portal', pos: 'right-[10%] top-[76%]' },
]

const PRIVACY_ICONS = {
  HardDrive,
  EyeOff,
  Key,
  ScrollText,
}

/**
 * IntegrationsPrivacySection — Symmetric SVG & Tile Hub (#integrations)
 * followed by the 4-card Interactive Mouse-Tilt Privacy Grid (#privacy).
 */
export default function IntegrationsPrivacySection({ accentHex }) {
  return (
    <>
      {/* Section 5: Integrations / Ecosystem Diagram */}
      <section id="integrations" className="scroll-mt-24 px-4 pt-12 pb-24 sm:px-6 sm:pb-32 lg:px-8">
        <div className="mx-auto max-w-[1200px]">
          <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <h2 className="text-balance text-[clamp(2rem,3.8vw,3.4rem)] font-normal leading-[1.06] tracking-[-0.04em] text-[var(--foreground)]">
                Plugs cleanly into your campus stack
              </h2>
            </div>
            <div className="lg:col-span-5">
              <p className="text-pretty text-[16px] leading-relaxed text-[var(--muted-foreground)] sm:text-[17px]">
                Browser sensors run locally while encrypted signals, live dashboards, and student
                study portals stay connected in sync.
              </p>
            </div>
          </div>

          {/* Symmetric Hub Diagram (Desktop & Tablet visual, crisp grid fallback on small screens) */}
          <div className="relative mt-12 hidden aspect-[1000/380] w-full overflow-hidden rounded-[32px] border border-[var(--border)] bg-[var(--card)]/55 md:block">
            <svg
              viewBox="0 0 1000 380"
              fill="none"
              className="pointer-events-none absolute inset-0 h-full w-full"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="hub-beam-left" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor={accentHex} stopOpacity="0.18" />
                  <stop offset="100%" stopColor={accentHex} stopOpacity="0.85" />
                </linearGradient>
                <linearGradient id="hub-beam-right" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor={accentHex} stopOpacity="0.85" />
                  <stop offset="100%" stopColor={accentHex} stopOpacity="0.18" />
                </linearGradient>
              </defs>

              {[
                'M 110 72 C 260 72, 340 165, 442 178',
                'M 250 105 C 330 105, 380 175, 442 184',
                'M 95 190 L 442 190',
                'M 250 205 C 330 205, 380 194, 442 192',
                'M 130 302 C 270 302, 340 212, 442 200',
                'M 265 292 C 340 292, 390 212, 442 204',
              ].map((d, idx) => (
                <g key={d}>
                  <path d={d} stroke="url(#hub-beam-left)" strokeWidth="1.5" />
                  <path
                    d={d}
                    stroke={accentHex}
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    className="animate-stage-travel"
                    style={{ animationDelay: `${idx * 0.45}s` }}
                  />
                </g>
              ))}

              {[
                'M 558 178 C 660 165, 740 72, 890 72',
                'M 558 184 C 620 175, 670 105, 750 105',
                'M 558 190 L 905 190',
                'M 558 192 C 620 194, 670 205, 750 205',
                'M 558 200 C 660 212, 730 302, 870 302',
                'M 558 204 C 610 212, 660 292, 735 292',
              ].map((d, idx) => (
                <g key={d}>
                  <path d={d} stroke="url(#hub-beam-right)" strokeWidth="1.5" />
                  <path
                    d={d}
                    stroke={accentHex}
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    className="animate-stage-travel"
                    style={{ animationDelay: `${0.3 + idx * 0.45}s` }}
                  />
                </g>
              ))}
            </svg>

            {/* Central Alice Hub Core */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
              <div className="flex h-24 w-24 items-center justify-center rounded-[26px] border border-[var(--accent)]/45 bg-[var(--card)] shadow-[0_0_50px_-10px_var(--accent)]">
                <svg width="38" height="38" viewBox="0 0 100 100" fill="none" aria-hidden="true">
                  <path d="M50 14 C50 14 81 30 81 58 C81 74 67 86 50 86 C50 86 50 52 50 14 Z" fill="var(--foreground)" />
                  <path d="M50 14 C50 14 19 30 19 58 C19 74 33 86 50 86 C50 86 50 52 50 14 Z" fill={accentHex} />
                </svg>
              </div>
            </div>

            {[...LEFT_NODES, ...RIGHT_NODES].map((node) => {
              const Icon = node.icon
              return (
                <div
                  key={node.label}
                  className={`absolute ${node.pos} flex items-center gap-2 rounded-2xl border border-[var(--border)] bg-[var(--card)]/95 px-3 py-2 shadow-lg backdrop-blur-md`}
                >
                  <Icon className="h-4 w-4 text-[var(--accent)]" />
                  <span className="text-xs font-medium text-[var(--foreground)]">{node.label}</span>
                </div>
              )
            })}
          </div>

          {/* Mobile Node Summary Grid */}
          <div className="mt-8 grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:hidden">
            {[...LEFT_NODES, ...RIGHT_NODES].map((node) => {
              const Icon = node.icon
              return (
                <div
                  key={node.label}
                  className="flex items-center gap-2.5 rounded-2xl border border-[var(--border)] bg-[var(--card)] px-3.5 py-3"
                >
                  <Icon className="h-4 w-4 shrink-0 text-[var(--accent)]" />
                  <span className="text-xs font-medium text-[var(--foreground)]">{node.label}</span>
                </div>
              )
            })}
          </div>

          <div className="mt-10 flex justify-center">
            <Link
              to="/syllabus"
              className="inline-flex items-center gap-2 rounded-full bg-[var(--foreground)] px-6 py-3 text-sm font-medium text-[var(--background)] transition-transform hover:scale-[1.02]"
            >
              <span>Browse student portals</span>
              <span>→</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Section 6: Privacy & Security (#privacy, 4-Column Mouse-Tilt Cards) */}
      <section id="privacy" className="px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
        <div className="mx-auto max-w-[1200px]">
          <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <h2 className="text-balance text-[clamp(2rem,3.8vw,3.4rem)] font-normal leading-[1.06] tracking-[-0.04em] text-[var(--foreground)]">
                Your students’ video stays yours
              </h2>
            </div>
            <div className="lg:col-span-5">
              <p className="text-pretty text-[16px] leading-relaxed text-[var(--muted-foreground)] sm:text-[17px]">
                Built from day one so private webcam feeds never cross the network or accumulate on
                external servers.
              </p>
            </div>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
            {PRIVACY_PILLARS.map((card) => {
              const Icon = PRIVACY_ICONS[card.icon]
              return (
                <TiltedCard key={card.id} rotateAmplitude={6} scaleOnHover={1.015}>
                  <div className="relative flex h-full flex-col overflow-hidden rounded-[28px] border border-[var(--border)] bg-[var(--card)] p-7">
                    <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[var(--accent)]/65 to-transparent" />

                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--accent-soft)] text-[var(--accent-ink)]">
                      <Icon className="h-5 w-5" />
                    </div>

                    <h3 className="mt-6 text-lg font-medium tracking-[-0.02em] text-[var(--foreground)]">
                      {card.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-[var(--muted-foreground)]">
                      {card.body}
                    </p>
                  </div>
                </TiltedCard>
              )
            })}
          </div>
        </div>
      </section>
    </>
  )
}
