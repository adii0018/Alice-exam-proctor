'use client'

import Link from 'next/link'
import { ArrowUpRight, Github, Instagram, Linkedin, Mail } from 'lucide-react'
import { FOOTER_COLUMNS } from './landingData'

const SOCIALS = [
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
 * EditorialFooter — Warm sandstone footer with dark forest-green CTA banner
 * and data-driven navigation columns.
 */
export default function EditorialFooter() {
  return (
    <footer className="relative overflow-hidden border-t border-[#132A1E]/10 bg-[#F3EFE6] pt-16 pb-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-[32px] bg-[#132A1E] p-8 text-[#FAF8F4] sm:p-12">
          <div
            className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full blur-3xl"
            style={{
              background: 'radial-gradient(circle, rgba(124,196,148,0.28) 0%, transparent 70%)',
            }}
          />
          <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-xl">
              <span className="aura-mono inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-[11px] font-medium text-[#7CC494]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#7CC494]" />
                READY FOR YOUR NEXT ASSESSMENT
              </span>
              <h2 className="mt-4 text-2xl font-extrabold tracking-[-0.03em] sm:text-4xl">
                Run your next online exam with{' '}
                <span className="aura-calligraphy text-[1.15em] font-bold text-[#9FD9B2]">
                  effortless integrity.
                </span>
              </h2>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                href="/auth"
                className="inline-flex items-center gap-2 rounded-full bg-[#FAF8F4] px-6 py-3.5 text-sm font-bold text-[#132A1E] transition-transform hover:-translate-y-0.5"
              >
                <span>Launch Exam Room</span>
                <ArrowUpRight className="h-4 w-4" />
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 rounded-full border border-white/20 px-6 py-3.5 text-sm font-semibold text-[#FAF8F4] transition-colors hover:bg-white/10"
              >
                <span>Talk to Team Alice</span>
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-[#132A1E] text-sm font-extrabold text-[#7CC494]">
                A
              </span>
              <span className="text-lg font-extrabold tracking-tight text-[#132A1E]">
                Alice Exam Proctor
              </span>
            </div>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-[#365143]">
              Privacy-first AI proctoring built with Next.js, Django, WebSockets, and browser-native
              computer vision.
            </p>
            <div className="mt-5 flex items-center gap-2">
              {SOCIALS.map((s) => {
                const Icon = s.icon
                const isExternal = s.href.startsWith('http')
                return (
                  <a
                    key={s.label}
                    href={s.href}
                    target={isExternal ? '_blank' : undefined}
                    rel={isExternal ? 'noopener noreferrer' : undefined}
                    aria-label={s.label}
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-[#132A1E]/12 bg-white text-[#132A1E] transition-all hover:-translate-y-0.5 hover:bg-[#132A1E] hover:text-[#FAF8F4]"
                  >
                    <Icon className="h-4 w-4" />
                  </a>
                )
              })}
            </div>
          </div>

          {FOOTER_COLUMNS.map((col) => (
            <div key={col.heading} className={col.colSpan}>
              <div className="aura-mono text-[11px] font-semibold uppercase tracking-wider text-[#5C7466]">
                {col.heading}
              </div>
              <ul className="mt-3.5 space-y-2.5 text-sm">
                {col.links.map((item) => (
                  <li key={item.label}>
                    {item.to ? (
                      <Link
                        href={item.to}
                        className="font-medium text-[#365143] transition-colors hover:text-[#132A1E]"
                      >
                        {item.label}
                      </Link>
                    ) : (
                      <a
                        href={item.href}
                        className="font-medium text-[#365143] transition-colors hover:text-[#132A1E]"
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

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-[#132A1E]/10 pt-6 sm:flex-row sm:items-center">
          <p className="aura-mono text-xs text-[#5C7466]">
            © {new Date().getFullYear()} Alice Exam Proctor · Built by Team Alice
          </p>
          <div className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1.5 shadow-sm">
            <span className="h-2 w-2 rounded-full bg-[#1F5C3E]" />
            <span className="aura-mono text-[11px] font-medium text-[#132A1E]">
              AURA Craft · School Edition
            </span>
          </div>
        </div>
      </div>
    </footer>
  )
}
