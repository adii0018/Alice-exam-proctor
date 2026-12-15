import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Github, Instagram, Linkedin, Mail } from 'lucide-react'
import Laptop3DCanvas from './Laptop3DCanvas'
import StageBackdropShader from './StageBackdropShader'
import { STAGE_FOOTER_COLS } from './stageThemeData'

gsap.registerPlugin(ScrollTrigger)

const SOCIAL_LINKS = [
  { icon: Github, label: 'GitHub', href: 'https://github.com/adii0018' },
  {
    icon: Linkedin,
    label: 'LinkedIn',
    href: 'https://www.linkedin.com/in/aditya-singh-rajput-720aa8326',
  },
  { icon: Instagram, label: 'Instagram', href: 'https://www.instagram.com/http._.adiix' },
  { icon: Mail, label: 'Email', href: 'mailto:singhrajputaditya982@gmail.com' },
]

/**
 * ClosingLaptopFooter — Section 10 Closing 3D Laptop CTA (#get-started)
 * + Section 11 Architectural Footer with cropped oversized "Alice" watermark.
 */
export default function ClosingLaptopFooter({ preset }) {
  const closingRef = useRef(null)
  const progressRef = useRef(0)

  useEffect(() => {
    const el = closingRef.current
    if (!el) return undefined

    const st = ScrollTrigger.create({
      trigger: el,
      start: 'top bottom',
      end: 'bottom bottom',
      scrub: true,
      onUpdate: (self) => {
        progressRef.current = self.progress
      },
    })

    return () => st.kill()
  }, [])

  return (
    <>
      {/* Section 10: Closing 3D Laptop CTA (#get-started) */}
      <section
        id="get-started"
        ref={closingRef}
        className="relative -mt-10 h-[170svh] bg-[var(--stage-floor)] text-[var(--stage-ink)]"
      >
        <div className="sticky top-0 h-svh min-h-[580px] overflow-hidden">
          <StageBackdropShader preset={preset} progressRef={progressRef} />

          {/* Closing Three.js 3D Laptop */}
          <div className="absolute inset-0 z-[2]">
            <Laptop3DCanvas mode="close" accentHex={preset.accent} progressRef={progressRef} />
          </div>

          <div className="relative z-[5] mx-auto flex h-full max-w-3xl flex-col items-center justify-center px-5 pb-24 text-center">
            <h2 className="max-w-[16ch] text-balance text-[clamp(2.2rem,4.4vw,4.4rem)] font-normal leading-[1.08] tracking-[-0.04em] text-[var(--stage-ink)]">
              Close every exam with integrity verified
            </h2>
            <p className="mt-4 max-w-[44ch] text-pretty text-[16px] leading-relaxed text-[var(--stage-ink)]/70 sm:text-[17px]">
              Launch a local proctoring room in under two minutes or browse built-in Syllabus,
              PYQ, and CBSE portals for students.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link
                to="/auth"
                className="inline-flex h-12 items-center gap-2 rounded-full bg-white px-6 text-[15px] font-medium text-black shadow-lg transition-transform hover:scale-[1.02]"
              >
                <span>Launch exam room</span>
                <span>→</span>
              </Link>
              <Link
                to="/syllabus"
                className="inline-flex h-12 items-center rounded-full border border-white/15 bg-white/[0.08] px-6 text-[15px] font-medium text-white backdrop-blur-xl transition-colors hover:bg-white/[0.14]"
              >
                Explore Syllabus Hub
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Section 11: Architectural Footer + Oversized Watermark */}
      <footer className="relative overflow-hidden border-t border-[var(--border)] bg-[var(--background)] pt-20 pb-8 sm:pt-24">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-12">
            {/* Brand Summary */}
            <div className="lg:col-span-4">
              <div className="flex items-center gap-2.5">
                <svg width="22" height="22" viewBox="0 0 100 100" fill="none" aria-hidden="true">
                  <path d="M50 14 C50 14 81 30 81 58 C81 74 67 86 50 86 C50 86 50 52 50 14 Z" fill="var(--foreground)" />
                  <path d="M50 14 C50 14 19 30 19 58 C19 74 33 86 50 86 C50 86 50 52 50 14 Z" fill={preset.accent} />
                </svg>
                <span className="text-base font-medium tracking-[-0.03em] text-[var(--foreground)]">
                  Alice Exam Proctor
                </span>
              </div>
              <p className="mt-3 max-w-xs text-sm leading-relaxed text-[var(--muted-foreground)]">
                Privacy-first exam workspace running 468-point facial vision directly inside the
                student browser.
              </p>
            </div>

            {/* 4 Preserved Route Columns */}
            <div className="grid grid-cols-2 gap-8 sm:grid-cols-4 lg:col-span-8">
              {STAGE_FOOTER_COLS.map((col) => (
                <div key={col.heading}>
                  <div className="text-xs font-medium text-[var(--foreground)]">{col.heading}</div>
                  <ul className="mt-4 space-y-2.5 text-sm text-[var(--muted-foreground)]">
                    {col.links.map((item) => (
                      <li key={item.label}>
                        {item.to ? (
                          <Link
                            to={item.to}
                            className="transition-colors hover:text-[var(--foreground)]"
                          >
                            {item.label}
                          </Link>
                        ) : (
                          <a
                            href={item.href}
                            className="transition-colors hover:text-[var(--foreground)]"
                          >
                            {item.label}
                          </a>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-16 flex flex-col items-start justify-between gap-4 border-t border-[var(--border)] pt-6 text-xs text-[var(--muted-foreground)] sm:flex-row sm:items-center">
            <span>© {new Date().getFullYear()} Alice Exam Proctor. All rights reserved.</span>
            <div className="flex items-center gap-3">
              {SOCIAL_LINKS.map((s) => {
                const Icon = s.icon
                const external = s.href.startsWith('http')
                return (
                  <a
                    key={s.label}
                    href={s.href}
                    target={external ? '_blank' : undefined}
                    rel={external ? 'noopener noreferrer' : undefined}
                    aria-label={s.label}
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border)] text-[var(--muted-foreground)] transition-colors hover:text-[var(--foreground)]"
                  >
                    <Icon className="h-3.5 w-3.5" />
                  </a>
                )
              })}
            </div>
          </div>
        </div>

        {/* Signature Cropped Oversized Footer Watermark */}
        <div
          aria-hidden="true"
          className="pointer-events-none mt-8 -mb-10 select-none overflow-hidden text-center"
        >
          <span className="block text-[clamp(7rem,24vw,22rem)] font-medium leading-[0.82] tracking-[-0.06em] text-[var(--foreground)]/[0.045]">
            Alice
          </span>
        </div>
      </footer>
    </>
  )
}
