import { useEffect } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'

gsap.registerPlugin(ScrollTrigger)

/**
 * SmoothScrollProvider — Silky Lenis inertial scrolling synced with GSAP ScrollTrigger
 * and automatic ScrollTrigger.refresh() after preloader dismissal.
 */
export default function SmoothScrollProvider({ children }) {
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (prefersReduced) {
      return () => {
        ScrollTrigger.getAll().forEach((t) => t.kill())
      }
    }

    const lenis = new Lenis({
      lerp: 0.1,
      smoothWheel: true,
      wheelMultiplier: 0.95,
      syncTouch: false,
      autoRaf: false,
    })

    lenis.on('scroll', ScrollTrigger.update)

    const rafCallback = (time) => {
      lenis.raf(time * 1000)
    }

    gsap.ticker.add(rafCallback)
    gsap.ticker.lagSmoothing(500, 33)

    const onPreloaderDone = () => {
      ScrollTrigger.refresh()
    }
    window.addEventListener('alice:preloaderComplete', onPreloaderDone)

    const handleAnchorClick = (e) => {
      const anchor = e.target.closest('a[href^="#"]')
      if (!anchor) return
      const hash = anchor.getAttribute('href')
      if (!hash || hash === '#') return
      const target = document.querySelector(hash)
      if (target) {
        e.preventDefault()
        lenis.scrollTo(target, { offset: -72, duration: 1.05 })
      }
    }

    document.addEventListener('click', handleAnchorClick)
    const refreshId = setTimeout(() => ScrollTrigger.refresh(), 250)

    return () => {
      clearTimeout(refreshId)
      window.removeEventListener('alice:preloaderComplete', onPreloaderDone)
      document.removeEventListener('click', handleAnchorClick)
      gsap.ticker.remove(rafCallback)
      lenis.destroy()
      ScrollTrigger.getAll().forEach((t) => t.kill())
    }
  }, [])

  return children
}
