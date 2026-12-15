import { Link } from 'react-router-dom'
import { ArrowUpRight, Github, Instagram, Linkedin, Mail } from 'lucide-react'
import { ShimmerButton } from '@/components/magicui'
import Magnet from '@/components/reactbits/Magnet'
import AnimatedContent from '@/components/reactbits/official/AnimatedContent'
import StarBorder from '@/components/reactbits/official/StarBorder'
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
 * EditorialFooter — Grand agency closing CTA + clean architectural footer
 * preserving all app routes and institutional links.
 */
export default function EditorialFooter() {
  return (
    <footer className="border-t border-white/[0.08] bg-[#06070A] pt-20 pb-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Closing Editorial CTA */}
        <AnimatedContent
          distance={24}
          duration={0.6}
          className="flex flex-col justify-between gap-8 border-b border-white/[0.08] pb-14 lg:flex-row lg:items-end"
        >
          <div className="max-w-xl">
            <span className="aura-mono text-[11px] tracking-[0.2em] text-zinc-500 uppercase">
              Ready For Assessment
            </span>
            <h2 className="mt-3 text-xl font-semibold tracking-[-0.03em] text-zinc-100 sm:text-2xl lg:text-[2rem]">
              Run exams with{' '}
              <span className="alice-instrument font-normal italic text-purple-200">
                effortless
              </span>{' '}
              trust.
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Magnet padding={48} magnetStrength={4.5}>
              <Link to="/auth">
                <ShimmerButton shimmerColor="#C084FC" className="border-purple-400/25 px-7 py-3.5 text-sm font-medium">
                  <span>Launch Exam Room</span>
                  <ArrowUpRight className="h-4 w-4" />
                </ShimmerButton>
              </Link>
            </Magnet>
            <StarBorder
              as={Link}
              to="/contact"
              color="#C084FC"
              borderColor="rgba(255,255,255,0.16)"
              backgroundColor="rgba(9,9,11,0.75)"
              radius={999}
              duration={5.2}
              thickness={1.2}
              className="px-6 py-3.5 text-sm font-medium"
            >
              Talk to Team Alice
            </StarBorder>
          </div>
        </AnimatedContent>

        {/* Navigation Grid */}
        <div className="mt-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-purple-400/25 bg-zinc-900">
                <svg width="18" height="18" viewBox="0 0 100 100" fill="none" aria-hidden="true">
                  <path d="M50 16 C50 16 79 30 79 56 C79 72 66 83 50 83 C50 83 50 51 50 16 Z" fill="#F4F4F5" />
                  <path d="M50 16 C50 16 21 30 21 56 C21 72 34 83 50 83 C50 83 50 51 50 16 Z" fill="#A855F7" />
                </svg>
              </span>
              <span className="text-sm font-semibold tracking-tight text-zinc-100">
                Alice Exam Proctor
              </span>
            </div>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-zinc-500">
              Privacy-first AI proctoring built with React, Django, WebSockets, and browser-native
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
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 text-zinc-400 transition-colors hover:border-white/25 hover:text-zinc-100"
                  >
                    <Icon className="h-4 w-4" />
                  </a>
                )
              })}
            </div>
          </div>

          {FOOTER_COLUMNS.map((col) => (
            <div key={col.heading} className={col.colSpan}>
              <div className="aura-mono text-[10px] font-medium uppercase tracking-[0.18em] text-zinc-500">
                {col.heading}
              </div>
              <ul className="mt-4 space-y-2.5 text-sm">
                {col.links.map((item) => (
                  <li key={item.label}>
                    {item.to ? (
                      <Link
                        to={item.to}
                        className="text-zinc-400 transition-colors hover:text-zinc-100"
                      >
                        {item.label}
                      </Link>
                    ) : (
                      <a
                        href={item.href}
                        className="text-zinc-400 transition-colors hover:text-zinc-100"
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

        <div className="mt-14 flex flex-col items-start justify-between gap-3 border-t border-white/[0.06] pt-6 text-xs text-zinc-600 sm:flex-row sm:items-center">
          <span>© {new Date().getFullYear()} Alice Exam Proctor. All rights reserved.</span>
          <span className="aura-mono text-[10px] tracking-[0.16em] text-zinc-500 uppercase">
            On-Device Computer Vision · Zero Video Storage
          </span>
        </div>
      </div>
    </footer>
  )
}
