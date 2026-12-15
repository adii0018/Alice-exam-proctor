import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, Menu, Palette, X } from 'lucide-react'
import { ACCENT_PRESETS, MENU_PORTAL_LINKS, MENU_SECTION_LINKS } from './stageThemeData'

function AliceMark({ accentColor }) {
  return (
    <svg width="20" height="20" viewBox="0 0 100 100" fill="none" aria-hidden="true">
      <path d="M50 14 C50 14 81 30 81 58 C81 74 67 86 50 86 C50 86 50 52 50 14 Z" fill="currentColor" />
      <path d="M50 14 C50 14 19 30 19 58 C19 74 33 86 50 86 C50 86 50 52 50 14 Z" fill={accentColor} />
    </svg>
  )
}

/**
 * StageChrome — Exact fixed floating top pill header + menu drawer + bottom-right
 * 5-accent preset picker & Light/Dark theme switcher.
 */
export default function StageChrome({ accent, onAccentChange }) {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [paletteOpen, setPaletteOpen] = useState(false)
  const menuRef = useRef(null)
  const paletteRef = useRef(null)

  const currentPreset = ACCENT_PRESETS.find((p) => p.id === accent) || ACCENT_PRESETS[0]

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const onOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false)
      if (paletteRef.current && !paletteRef.current.contains(e.target)) setPaletteOpen(false)
    }
    const onEsc = (e) => {
      if (e.key === 'Escape') {
        setMenuOpen(false)
        setPaletteOpen(false)
      }
    }
    window.addEventListener('mousedown', onOutside)
    window.addEventListener('keydown', onEsc)
    return () => {
      window.removeEventListener('mousedown', onOutside)
      window.removeEventListener('keydown', onEsc)
    }
  }, [])

  return (
    <>
      {/* Fixed Floating Pill Header */}
      <header className="pointer-events-none fixed inset-x-0 top-0 z-50 flex items-center justify-between gap-3 p-3 sm:p-4">
        <a
          href="#stage"
          className="pointer-events-auto inline-flex h-[46px] items-center gap-2.5 rounded-full border border-white/10 bg-black/45 px-4 text-[var(--foreground)] backdrop-blur-xl transition-all hover:border-white/20"
        >
          <AliceMark accentColor={currentPreset.swatch} />
          <span className="text-[16px] font-medium tracking-[-0.03em] text-zinc-100">Alice</span>
          <span
            className={`hidden overflow-hidden whitespace-nowrap text-[13px] text-zinc-300/60 transition-all duration-300 sm:inline-block ${
              scrolled ? 'max-w-0 opacity-0' : 'max-w-[220px] pl-1 opacity-100'
            }`}
          >
            AI for private exams
          </span>
        </a>

        <div ref={menuRef} className="pointer-events-auto relative flex items-center gap-2.5">
          <Link
            to="/auth"
            className="inline-flex h-[46px] items-center rounded-full border border-white/10 bg-black/45 px-5 text-[14px] font-medium text-zinc-100 backdrop-blur-xl transition-all hover:border-white/25 hover:bg-black/65"
          >
            Launch Alice
          </Link>

          <button
            type="button"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((o) => !o)}
            className="inline-flex h-[46px] w-[46px] items-center justify-center rounded-full border border-white/10 bg-black/45 text-zinc-100 backdrop-blur-xl transition-all hover:border-white/25 hover:bg-black/65"
          >
            {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>

          {menuOpen && (
            <div className="absolute top-[54px] right-0 w-64 origin-top-right rounded-[24px] border border-[var(--border)] bg-[var(--card)]/95 p-3 text-[var(--foreground)] shadow-2xl backdrop-blur-2xl">
              <div className="px-3 py-1.5 text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--muted-foreground)]">
                Explore
              </div>
              <div className="space-y-0.5">
                {MENU_SECTION_LINKS.map((item) => (
                  <a
                    key={item.href}
                    href={item.href}
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center justify-between rounded-xl px-3 py-2 text-sm text-[var(--foreground)] transition-colors hover:bg-[var(--muted)]"
                  >
                    <span>{item.label}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-[var(--muted-foreground)]" />
                  </a>
                ))}
              </div>
              <div className="my-2 h-px bg-[var(--border)]" />
              <div className="px-3 py-1 text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--muted-foreground)]">
                Portals
              </div>
              <div className="space-y-0.5">
                {MENU_PORTAL_LINKS.map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center justify-between rounded-xl px-3 py-2 text-sm text-[var(--foreground)] transition-colors hover:bg-[var(--muted)]"
                  >
                    <span>{item.label}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-[var(--muted-foreground)]" />
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </header>

      {/* Bottom-Right Floating Accent Picker & Theme Switcher */}
      <div
        ref={paletteRef}
        className="pointer-events-none fixed right-3 bottom-3 z-50 flex items-center gap-2 sm:right-4 sm:bottom-4"
      >
        {paletteOpen && (
          <div className="pointer-events-auto absolute right-0 bottom-[52px] w-56 rounded-[22px] border border-[var(--border)] bg-[var(--card)]/95 p-2 text-[var(--foreground)] shadow-2xl backdrop-blur-2xl">
            <div className="px-3 py-1.5 text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--muted-foreground)]">
              Accent color
            </div>
            <div className="space-y-1">
              {ACCENT_PRESETS.map((preset) => {
                const selected = preset.id === accent
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => {
                      onAccentChange(preset.id)
                      setPaletteOpen(false)
                    }}
                    className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs transition-colors ${
                      selected
                        ? 'bg-[var(--muted)] font-medium text-[var(--foreground)]'
                        : 'text-[var(--muted-foreground)] hover:bg-[var(--muted)]/60 hover:text-[var(--foreground)]'
                    }`}
                  >
                    <div>
                      <div className="text-[13px] text-[var(--foreground)]">{preset.label}</div>
                      <div className="text-[11px] text-[var(--muted-foreground)]">
                        {preset.subtitle}
                      </div>
                    </div>
                    <span
                      className="h-3.5 w-3.5 rounded-full ring-2 ring-white/20"
                      style={{ backgroundColor: preset.swatch }}
                    />
                  </button>
                )
              })}
            </div>
          </div>
        )}

        <button
          type="button"
          aria-label={`Accent color: ${currentPreset.label}. Change accent color`}
          onClick={() => setPaletteOpen((o) => !o)}
          className="pointer-events-auto relative flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--card)]/85 text-[var(--foreground)] shadow-lg backdrop-blur-xl transition-transform hover:scale-105"
        >
          <Palette className="h-4 w-4" />
          <span
            className="absolute right-1 bottom-1 h-2.5 w-2.5 rounded-full border border-black/40"
            style={{ backgroundColor: currentPreset.swatch }}
          />
        </button>
      </div>
    </>
  )
}
