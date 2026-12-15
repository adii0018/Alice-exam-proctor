import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { ArrowUpRight, ChevronDown, Menu, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import Magnet from '@/components/reactbits/Magnet'
import { NAV_ANCHOR_LINKS, RESOURCE_LINKS } from './landingData'

function AliceMonogram() {
  return (
    <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-purple-400/25 bg-zinc-900/90 shadow-[0_0_20px_-6px_rgba(168,85,247,0.45)]">
      <svg width="18" height="18" viewBox="0 0 100 100" fill="none" aria-hidden="true">
        <path d="M50 16 C50 16 79 30 79 56 C79 72 66 83 50 83 C50 83 50 51 50 16 Z" fill="#F4F4F5" />
        <path d="M50 16 C50 16 21 30 21 56 C21 72 34 83 50 83 C50 83 50 51 50 16 Z" fill="#A855F7" />
      </svg>
    </span>
  )
}

/**
 * EditorialNavbar — Minimal top navigation bar transitioning to frosted hairline glass on scroll.
 */
export default function EditorialNavbar() {
  const [scrolled, setScrolled] = useState(false)
  const [resourcesOpen, setResourcesOpen] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const dropdownRef = useRef(null)
  const prefersReduced = useReducedMotion()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const onOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setResourcesOpen(false)
      }
    }
    const onEsc = (e) => {
      if (e.key === 'Escape') {
        setResourcesOpen(false)
        setMobileOpen(false)
      }
    }
    document.addEventListener('mousedown', onOutside)
    document.addEventListener('keydown', onEsc)
    return () => {
      document.removeEventListener('mousedown', onOutside)
      document.removeEventListener('keydown', onEsc)
    }
  }, [])

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'border-b border-white/[0.08] bg-[#07080B]/80 backdrop-blur-2xl'
          : 'border-b border-transparent bg-transparent'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link to="/" className="flex items-center gap-2.5 focus:outline-none">
          <AliceMonogram />
          <span className="text-sm font-semibold tracking-tight text-zinc-100">Alice</span>
          <span className="hidden aura-mono text-[10px] tracking-[0.16em] text-zinc-500 uppercase sm:inline">
            / Proctor
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav aria-label="Primary" className="hidden items-center gap-7 md:flex">
          {NAV_ANCHOR_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-xs font-medium text-zinc-400 transition-colors hover:text-zinc-100"
            >
              {item.label}
            </a>
          ))}

          {/* Resources Popover */}
          <div ref={dropdownRef} className="relative">
            <button
              type="button"
              aria-expanded={resourcesOpen}
              onClick={() => setResourcesOpen((prev) => !prev)}
              className="flex items-center gap-1 text-xs font-medium text-zinc-400 transition-colors hover:text-zinc-100"
            >
              <span>Resources</span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform duration-200 ${
                  resourcesOpen ? 'rotate-180 text-zinc-100' : ''
                }`}
              />
            </button>

            <AnimatePresence>
              {resourcesOpen && (
                <motion.div
                  initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.98 }}
                  transition={{ duration: 0.16 }}
                  className="absolute right-0 mt-4 w-72 overflow-hidden rounded-2xl border border-white/10 bg-[#0B0D12]/95 p-1.5 shadow-[0_24px_60px_-15px_rgba(0,0,0,0.9)] backdrop-blur-2xl"
                >
                  <div className="px-3 py-2 aura-mono text-[10px] tracking-[0.16em] text-zinc-500 uppercase">
                    Academic Portals
                  </div>
                  {RESOURCE_LINKS.map((res) => (
                    <Link
                      key={res.href}
                      to={res.href}
                      onClick={() => setResourcesOpen(false)}
                      className="group flex items-center justify-between rounded-xl px-3 py-2.5 transition-colors hover:bg-white/[0.06]"
                    >
                      <div>
                        <div className="text-xs font-medium text-zinc-100 group-hover:text-white">
                          {res.label}
                        </div>
                        <div className="text-[11px] text-zinc-500">{res.desc}</div>
                      </div>
                      <ArrowUpRight className="h-3.5 w-3.5 text-zinc-600 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-zinc-300" />
                    </Link>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </nav>

        {/* Actions */}
        <div className="hidden items-center gap-3 md:flex">
          <Link
            to="/auth"
            className="px-3 py-1.5 text-xs font-medium text-zinc-400 transition-colors hover:text-white"
          >
            Sign in
          </Link>
          <Magnet padding={40} magnetStrength={5}>
            <Button asChild size="sm">
              <Link to="/auth">
                <span>Launch App</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </Magnet>
        </div>

        {/* Mobile Toggle */}
        <button
          type="button"
          aria-label={mobileOpen ? 'Close navigation' : 'Open navigation'}
          onClick={() => setMobileOpen((prev) => !prev)}
          className="flex h-9 w-9 items-center justify-center rounded-full border border-white/12 text-zinc-300 md:hidden"
        >
          {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden border-b border-white/10 bg-[#07080B]/95 px-4 pb-6 backdrop-blur-2xl md:hidden"
          >
            <div className="space-y-1 pt-2">
              {NAV_ANCHOR_LINKS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="block rounded-xl px-3 py-2.5 text-sm font-medium text-zinc-200 hover:bg-white/[0.05]"
                >
                  {item.label}
                </a>
              ))}
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2 border-t border-white/[0.08] pt-4">
              {RESOURCE_LINKS.map((res) => (
                <Link
                  key={res.href}
                  to={res.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl border border-white/[0.07] bg-white/[0.02] px-3 py-2 text-xs text-zinc-300"
                >
                  {res.label}
                </Link>
              ))}
            </div>
            <div className="mt-5 flex gap-2">
              <Button asChild variant="outline" size="sm" className="flex-1">
                <Link to="/auth" onClick={() => setMobileOpen(false)}>
                  Sign in
                </Link>
              </Button>
              <Button asChild size="sm" className="flex-1">
                <Link to="/auth" onClick={() => setMobileOpen(false)}>
                  Launch App
                </Link>
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
