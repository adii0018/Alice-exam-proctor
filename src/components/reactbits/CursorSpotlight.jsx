import { useEffect } from 'react'
import { motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring } from 'motion/react'

/**
 * React Bits CursorSpotlight — Ambient pointer light gliding smoothly across the page.
 */
export default function CursorSpotlight() {
  const mouseX = useMotionValue(-600)
  const mouseY = useMotionValue(-600)
  const prefersReduced = useReducedMotion()

  const smoothX = useSpring(mouseX, { damping: 32, stiffness: 220 })
  const smoothY = useSpring(mouseY, { damping: 32, stiffness: 220 })

  useEffect(() => {
    if (prefersReduced) return
    const onMove = (e) => {
      mouseX.set(e.clientX)
      mouseY.set(e.clientY)
    }
    window.addEventListener('mousemove', onMove, { passive: true })
    return () => window.removeEventListener('mousemove', onMove)
  }, [mouseX, mouseY, prefersReduced])

  const background = useMotionTemplate`radial-gradient(520px circle at ${smoothX}px ${smoothY}px, rgba(52, 211, 153, 0.055), rgba(56, 189, 248, 0.025) 40%, transparent 72%)`

  if (prefersReduced) return null

  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-30 hidden lg:block"
      style={{ background }}
    />
  )
}
