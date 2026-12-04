'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowUpRight, ChevronDown, Menu, X } from 'lucide-react'
import { AURA_EASE } from '../aura/auraTokens'
import { NAV_ANCHOR_LINKS, RESOURCE_LINKS } from './landingData'

function AliceLeafEmblem({ size = 32 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="shrink-0"
      aria-hidden="true"
    >
      <rect width="100" height="100" rx="28" fill="#132A1E" />
      <path d="M50 20 C50 20 77 33 77 56 C77 71 65 81 50 81 C50 81 50 52 50 20 Z" fill="#7CC494" />
      <path d="M50 20 C50 20 23 33 23 56 C23 71 35 81 50 81 C50 81 50 52 50 20 Z" fill="#4F946E" />
      <line
        x1="50"
        y1="25"
        x2="50"
        y2="78"
        stroke="#132A1E"
        strokeWidth="2.4"
        strokeLinecap="round"
        opacity="0.45"
      />
      <path
        d="M50 81 Q48 87 44 91"
        fill="none"
        stroke="#7CC494"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  )
}

/**
 * EditorialNavbar — Floating curved pill navigation bar with an uncluttered Resources popover
 * and responsive mobile drawer.
 */
export default function EditorialNavbar() {
  const [scrolled, setScrolled] = useState(false)
  const [resourcesOpen, setResourcesOpen] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const dropdownRef = useRef(null)
  const prefersReduced = useReducedMotion()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const onOutsideClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setResourcesOpen(false)
      }
    }
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setResourcesOpen(false)
        setMobileOpen(false)
      }
    }
    document.addEventListener('mousedown', onOutsideClick)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('mousedown', onOutsideClick)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [])

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50 px-4 pt-3 sm:px-6 sm:pt-4">
      <div className="pointer-events-auto mx-auto max-w-5xl">
        <motion.div
          initial={prefersReduced ? false : { y: -12, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.45, ease: AURA_EASE }}
          className={`flex items-center justify-between rounded-full border px-3 py-2 sm:px-4 transition-all duration-300 ${
            scrolled
              ? 'border-[#132A1E]/12 bg-[#FAF8F4]/92 shadow-[0_14px_34px_-12px_rgba(19,42,30,0.14)] backdrop-blur-xl'
              : 'border-[#132A1E]/9 bg-[#FAF8F4]/80 shadow-[0_8px_24px_-12px_rgba(19,42,30,0.08)] backdrop-blur-lg'
          }`}
        >
          {/* Brand */}
          <Link href="/" className="flex items-center gap-2.5 pl-1 focus:outline-none">
            <AliceLeafEmblem size={32} />
            <div className="flex items-baseline gap-2">
              <span className="text-[0.98rem] font-extrabold tracking-[-0.02em] text-[#132A1E]">
                Alice
              </span>
              <span className="aura-mono hidden rounded-full bg-[#E4EDE5] px-2 py-0.5 text-[10px] font-medium text-[#1F5C3E] sm:inline-block">
                Proctor
              </span>
            </div>
          </Link>

          {/* Desktop Center Pill Navigation */}
          <nav
            aria-label="Primary"
            className="hidden md:flex items-center gap-1 rounded-full border border-[#132A1E]/6 bg-[#F3EFE6]/85 p-1"
          >
            {NAV_ANCHOR_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="rounded-full px-3.5 py-1.5 text-xs font-semibold text-[#365143] transition-colors hover:bg-white hover:text-[#132A1E]"
              >
                {item.label}
              </a>
            ))}

            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setResourcesOpen((o) => !o)}
                aria-expanded={resourcesOpen}
                aria-haspopup="true"
                aria-controls="resources-menu"
                className={`inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  resourcesOpen
                    ? 'bg-white text-[#132A1E] shadow-sm'
                    : 'text-[#365143] hover:bg-white hover:text-[#132A1E]'
                }`}
              >
                <span>Resources</span>
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform duration-200 ${
                    resourcesOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              <AnimatePresence>
                {resourcesOpen && (
                  <motion.div
                    id="resources-menu"
                    initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 8, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.98 }}
                    transition={{ duration: 0.2, ease: AURA_EASE }}
                    className="absolute right-0 mt-3 w-64 rounded-[24px] border border-[#132A1E]/10 bg-[#FAF8F4] p-2 shadow-[0_20px_40px_-14px_rgba(19,42,30,0.16)]"
                  >
                    {RESOURCE_LINKS.map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setResourcesOpen(false)}
                        className="flex flex-col rounded-2xl px-3.5 py-2.5 transition-colors hover:bg-[#E4EDE5]/70"
                      >
                        <span className="text-xs font-bold text-[#132A1E]">{item.label}</span>
                        <span className="aura-mono text-[10px] text-[#5C7466]">{item.desc}</span>
                      </Link>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </nav>

          {/* Desktop Right CTAs */}
          <div className="hidden md:flex items-center gap-2">
            <Link
              href="/auth"
              className="rounded-full px-3.5 py-2 text-xs font-semibold text-[#365143] transition-colors hover:bg-[#F3EFE6] hover:text-[#132A1E]"
            >
              Sign in
            </Link>
            <Link
              href="/auth"
              className="group inline-flex items-center gap-1.5 rounded-full bg-[#132A1E] px-4 py-2 text-xs font-semibold text-[#FAF8F4] shadow-sm transition-all hover:bg-[#1F4230] hover:shadow-md"
            >
              <span>Get Started</span>
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </div>

          {/* Mobile Drawer Trigger */}
          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            aria-expanded={mobileOpen}
            aria-label="Toggle navigation menu"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F3EFE6] text-[#132A1E] md:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </motion.div>

        {/* Mobile Curved Sheet Menu */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
              transition={{ duration: 0.22, ease: AURA_EASE }}
              className="mt-2.5 rounded-[28px] border border-[#132A1E]/10 bg-[#FAF8F4]/96 p-4 shadow-[0_24px_48px_-14px_rgba(19,42,30,0.18)] backdrop-blur-xl md:hidden"
            >
              <div className="flex flex-col gap-1">
                {NAV_ANCHOR_LINKS.map((item) => (
                  <a
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className="rounded-2xl px-3.5 py-2.5 text-sm font-semibold text-[#132A1E] hover:bg-[#E4EDE5]/60"
                  >
                    {item.label}
                  </a>
                ))}
                <div className="my-1.5 border-t border-[#132A1E]/8" />
                <div className="grid grid-cols-2 gap-1.5">
                  {RESOURCE_LINKS.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className="rounded-2xl bg-[#F3EFE6]/70 px-3 py-2 text-xs font-semibold text-[#365143] hover:bg-[#E4EDE5]"
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
                <div className="mt-3 flex gap-2">
                  <Link
                    href="/auth"
                    onClick={() => setMobileOpen(false)}
                    className="flex-1 rounded-full border border-[#132A1E]/15 bg-white py-2.5 text-center text-xs font-semibold text-[#132A1E]"
                  >
                    Sign in
                  </Link>
                  <Link
                    href="/auth"
                    onClick={() => setMobileOpen(false)}
                    className="flex-1 rounded-full bg-[#132A1E] py-2.5 text-center text-xs font-semibold text-[#FAF8F4]"
                  >
                    Get Started
                  </Link>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  )
}
