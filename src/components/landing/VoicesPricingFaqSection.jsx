import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, Check, CornerDownRight } from 'lucide-react'
import TiltedCard from '@/components/reactbits/TiltedCard'
import { PRICING_TIERS, STAGE_FAQS, STAGE_METRICS, STAGE_VOICES } from './stageThemeData'

/**
 * VoicesPricingFaqSection — Word-lit testimonial carousel with 7s radial ring (#customers),
 * 4-col metrics, Billing-toggle 3-tier pricing (#pricing), and Streaming Mac Help FAQ (#faq).
 */
export default function VoicesPricingFaqSection() {
  const [voiceIdx, setVoiceIdx] = useState(0)
  const [yearly, setYearly] = useState(true)
  const [faqIdx, setFaqIdx] = useState(0)
  const [typedLen, setTypedLen] = useState(STAGE_FAQS[0].a.length)

  // Auto-advance quotes every 7s matching the SVG radial progress ring
  useEffect(() => {
    const timer = window.setInterval(() => {
      setVoiceIdx((i) => (i + 1) % STAGE_VOICES.length)
    }, 7000)
    return () => window.clearInterval(timer)
  }, [])

  // Gentle streaming cursor reveal when clicking an FAQ pill
  useEffect(() => {
    const full = STAGE_FAQS[faqIdx].a
    setTypedLen(0)
    const id = window.setInterval(() => {
      setTypedLen((len) => {
        if (len >= full.length) {
          window.clearInterval(id)
          return full.length
        }
        return len + 4
      })
    }, 16)
    return () => window.clearInterval(id)
  }, [faqIdx])

  const activeVoice = STAGE_VOICES[voiceIdx]
  const activeFaq = STAGE_FAQS[faqIdx]

  return (
    <>
      {/* Section 7: Customers & Metrics (#customers) */}
      <section id="customers" className="px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
        <div className="mx-auto max-w-[1200px]">
          <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <h2 className="text-balance text-[clamp(2rem,3.8vw,3.4rem)] font-normal leading-[1.06] tracking-[-0.04em] text-[var(--foreground)]">
                Trusted with the exams that matter
              </h2>
            </div>
            <div className="lg:col-span-5">
              <p className="text-pretty text-[16px] leading-relaxed text-[var(--muted-foreground)] sm:text-[17px]">
                Faculty get crystal-clear integrity timelines; candidates get calm, privacy-respecting
                desks.
              </p>
            </div>
          </div>

          <div className="mt-12 grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Word-by-word lit quote */}
            <div className="lg:col-span-7">
              <blockquote
                key={voiceIdx}
                className="text-balance text-[clamp(1.5rem,2.7vw,2.4rem)] font-normal leading-[1.22] tracking-[-0.03em] text-[var(--foreground)]"
              >
                “
                {activeVoice.quote.split(' ').map((word, idx) => (
                  <span
                    key={`${voiceIdx}-${idx}`}
                    className="inline-block animate-stage-lit"
                    style={{ animationDelay: `${idx * 32}ms` }}
                  >
                    {word}&nbsp;
                  </span>
                ))}
                ”
              </blockquote>
            </div>

            {/* Selectable author pills with 7s SVG radial ring */}
            <div className="space-y-2.5 lg:col-span-5">
              {STAGE_VOICES.map((item, idx) => {
                const isSelected = idx === voiceIdx
                return (
                  <button
                    key={item.author}
                    type="button"
                    onClick={() => setVoiceIdx(idx)}
                    className={`flex w-full items-center gap-4 rounded-2xl border p-3.5 text-left transition-all ${
                      isSelected
                        ? 'border-[var(--accent)]/40 bg-[var(--card)] shadow-md'
                        : 'border-transparent bg-transparent opacity-60 hover:bg-[var(--muted)]/60 hover:opacity-90'
                    }`}
                  >
                    <div className="relative flex h-12 w-12 shrink-0 items-center justify-center">
                      {isSelected && (
                        <svg className="absolute inset-0 h-12 w-12 -rotate-90" viewBox="0 0 52 52">
                          <circle
                            cx="26"
                            cy="26"
                            r="22"
                            fill="none"
                            stroke="var(--accent)"
                            strokeWidth="2.5"
                            className="animate-stage-ring"
                            key={`ring-${voiceIdx}`}
                          />
                        </svg>
                      )}
                      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--accent-soft)] text-xs font-semibold text-[var(--accent-ink)]">
                        {item.initials}
                      </span>
                    </div>

                    <div className="min-w-0">
                      <div className="text-sm font-medium text-[var(--foreground)]">{item.author}</div>
                      <div className="text-xs text-[var(--muted-foreground)]">{item.org}</div>
                    </div>
                  </button>
                )
              })}
            </div>
          </div>

          {/* 4-Column Bottom Metrics Row */}
          <div className="mt-16 grid grid-cols-2 gap-8 border-t border-[var(--border)] pt-12 lg:grid-cols-4">
            {STAGE_METRICS.map((m) => (
              <div key={m.value}>
                <div className="text-3xl font-normal tracking-[-0.04em] text-[var(--foreground)] tabular-nums sm:text-5xl">
                  {m.value}
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[var(--muted-foreground)] sm:text-sm">
                  {m.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 8: Campus Plans / Pricing (#pricing) */}
      <section id="pricing" className="px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
        <div className="mx-auto max-w-[1200px]">
          <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <h2 className="text-balance text-[clamp(2rem,3.8vw,3.4rem)] font-normal leading-[1.06] tracking-[-0.04em] text-[var(--foreground)]">
                Start free, scale when your campus is ready
              </h2>
            </div>
            <div className="lg:col-span-5">
              <p className="text-pretty text-[16px] leading-relaxed text-[var(--muted-foreground)] sm:text-[17px]">
                Every deployment keeps raw camera streams strictly inside the browser with
                zero video storage costs.
              </p>
            </div>
          </div>

          {/* Billing Toggle */}
          <div className="mt-8 flex items-center gap-3">
            <button
              type="button"
              role="switch"
              aria-checked={yearly}
              onClick={() => setYearly((y) => !y)}
              className={`relative h-6 w-11 rounded-full transition-colors ${
                yearly ? 'bg-[var(--foreground)]' : 'bg-[var(--muted)]'
              }`}
            >
              <span
                className={`block h-5 w-5 rounded-full bg-[var(--background)] shadow transition-transform ${
                  yearly ? 'translate-x-5' : 'translate-x-0.5'
                }`}
              />
            </button>
            <span className="text-sm font-medium text-[var(--foreground)]">Bill yearly</span>
            <span className="rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 text-xs font-medium text-[var(--accent-ink)]">
              Save 20%
            </span>
          </div>

          {/* 3-Column Tier Grid */}
          <div className="mt-8 grid gap-5 lg:grid-cols-3">
            {PRICING_TIERS.map((tier) => (
              <TiltedCard key={tier.id} rotateAmplitude={4.5} scaleOnHover={1.01}>
                <div
                  className={`relative flex h-full flex-col overflow-hidden rounded-[28px] border p-7 ${
                    tier.featured
                      ? 'border-[var(--accent)]/45 bg-[var(--card)] shadow-[0_30px_90px_-30px_var(--accent)]'
                      : 'border-[var(--border)] bg-[var(--card)]'
                  }`}
                >
                  {tier.featured && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 opacity-35"
                      style={{
                        background:
                          'radial-gradient(ellipse 90% 60% at 50% 0%, var(--accent) 0%, transparent 72%)',
                      }}
                    />
                  )}

                  <div className="relative z-10 flex items-center justify-between gap-2">
                    <h3 className="text-lg font-medium text-[var(--foreground)]">{tier.name}</h3>
                    {tier.badge && (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-soft)] px-3 py-1 text-xs font-medium text-[var(--accent-ink)]">
                        <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
                        {tier.badge}
                      </span>
                    )}
                  </div>

                  <p className="relative z-10 mt-2 text-sm text-[var(--muted-foreground)]">
                    {tier.desc}
                  </p>

                  <div className="relative z-10 mt-7 flex items-baseline gap-2.5">
                    <span className="text-5xl font-normal tracking-[-0.04em] text-[var(--foreground)] tabular-nums">
                      {yearly ? tier.yearly : tier.monthly}
                    </span>
                    <span className="text-xs leading-snug text-[var(--muted-foreground)]">
                      {tier.unit}
                    </span>
                  </div>

                  <Link
                    to={tier.to}
                    className="relative z-10 mt-7 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[var(--foreground)] px-5 text-sm font-medium text-[var(--background)] transition-transform hover:scale-[1.01]"
                  >
                    <span>{tier.cta}</span>
                    <span>→</span>
                  </Link>

                  <ul className="relative z-10 mt-7 space-y-3 border-t border-[var(--border)] pt-6 text-sm text-[var(--muted-foreground)]">
                    {tier.items.map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </TiltedCard>
            ))}
          </div>
        </div>
      </section>

      {/* Section 9: Interactive Streaming FAQ Console (#faq) */}
      <section id="faq" className="px-4 py-16 sm:px-6 sm:py-28 lg:px-8">
        <div className="mx-auto grid max-w-[1200px] items-start gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <h2 className="text-balance text-[clamp(2rem,3.6vw,3.1rem)] font-normal leading-[1.06] tracking-[-0.04em] text-[var(--foreground)]">
              Ask before you deploy
            </h2>
            <p className="mt-3 text-base text-[var(--muted-foreground)]">
              Select any question to inspect how Alice handles privacy, Wi-Fi scale, and alerts.
            </p>

            <div className="mt-7 space-y-2.5">
              {STAGE_FAQS.map((item, idx) => {
                const isSelected = idx === faqIdx
                return (
                  <button
                    key={item.q}
                    type="button"
                    onClick={() => setFaqIdx(idx)}
                    className={`flex w-full items-center justify-between gap-3 rounded-[22px] px-4 py-3.5 text-left text-sm font-medium transition-all ${
                      isSelected
                        ? 'bg-[var(--foreground)] text-[var(--background)] shadow-md'
                        : 'bg-[var(--muted)] text-[var(--foreground)]/85 hover:bg-[var(--card)]'
                    }`}
                  >
                    <span>{item.q}</span>
                    <CornerDownRight
                      className={`h-4 w-4 shrink-0 ${
                        isSelected ? 'opacity-90' : 'text-[var(--muted-foreground)]'
                      }`}
                    />
                  </button>
                )
              })}
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="overflow-hidden rounded-[28px] border border-[var(--border)] bg-[var(--card)] shadow-[0_30px_90px_-40px_rgba(0,0,0,0.45)]">
              <div className="flex items-center justify-between border-b border-[var(--border)] px-6 py-4">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-red-400/70" />
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-400/70" />
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/70" />
                  <span className="ml-2 text-xs font-medium text-[var(--muted-foreground)]">
                    Alice Help
                  </span>
                </div>
                <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--accent-ink)]">
                  VERIFIED SPEC
                </span>
              </div>

              <div className="space-y-6 p-6 sm:p-8">
                {/* User bubble */}
                <div className="ml-auto max-w-[85%] rounded-2xl bg-[var(--muted)] px-4 py-3 text-sm font-medium text-[var(--foreground)]">
                  {activeFaq.q}
                </div>

                {/* Streaming Answer + Blinking Cursor */}
                <div className="min-h-[110px] text-[15px] leading-relaxed text-[var(--foreground)]/90 sm:text-base">
                  {activeFaq.a.slice(0, typedLen)}
                  <span
                    aria-hidden="true"
                    className="ml-1 inline-block h-4 w-2 align-middle bg-[var(--accent)] animate-stage-caret"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-5">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-soft)] px-3 py-1 font-mono text-[11px] font-medium text-[var(--accent-ink)]">
                    1 · {activeFaq.source}
                  </span>

                  <Link
                    to="/contact"
                    className="inline-flex items-center gap-1 text-xs font-medium text-[var(--muted-foreground)] transition-colors hover:text-[var(--foreground)]"
                  >
                    <span>Something else? Write to Team Alice</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
