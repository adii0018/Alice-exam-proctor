import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'motion/react'

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%*'

/**
 * React Bits DecryptedText — Subtle glyph scramble resolving to crisp telemetry copy.
 */
export default function DecryptedText({
  text,
  speed = 36,
  maxIterations = 10,
  className = '',
}) {
  const [displayText, setDisplayText] = useState(text)
  const [hasAnimated, setHasAnimated] = useState(false)
  const ref = useRef(null)
  const prefersReduced = useReducedMotion()

  const runScramble = () => {
    if (prefersReduced) {
      setDisplayText(text)
      return
    }
    let iteration = 0
    const interval = setInterval(() => {
      setDisplayText(
        text
          .split('')
          .map((char, idx) => {
            if (char === ' ') return ' '
            if (idx < (iteration / maxIterations) * text.length) return text[idx]
            return GLYPHS[Math.floor(Math.random() * GLYPHS.length)]
          })
          .join('')
      )
      iteration += 1
      if (iteration > maxIterations) {
        clearInterval(interval)
        setDisplayText(text)
      }
    }, speed)
    return () => clearInterval(interval)
  }

  useEffect(() => {
    if (!ref.current || hasAnimated) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setHasAnimated(true)
          runScramble()
          observer.disconnect()
        }
      },
      { threshold: 0.25 }
    )
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [hasAnimated])

  return (
    <span
      ref={ref}
      onMouseEnter={runScramble}
      className={`inline-block ${className}`}
    >
      {displayText}
    </span>
  )
}
