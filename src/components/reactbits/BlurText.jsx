import { useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'

/**
 * React Bits BlurText — GPU-composited staggered word reveal (transform + opacity only, zero filter lag).
 */
export default function BlurText({
  text = '',
  delay = 55,
  className = '',
  animateBy = 'words',
  direction = 'top',
  stepDuration = 0.42,
}) {
  const elements = animateBy === 'words' ? text.split(' ') : text.split('')
  const [inView, setInView] = useState(false)
  const ref = useRef(null)
  const prefersReduced = useReducedMotion()

  useEffect(() => {
    if (!ref.current) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true)
          observer.disconnect()
        }
      },
      { threshold: 0.05 }
    )
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [])

  const yOffset = direction === 'top' ? -12 : 12

  return (
    <span ref={ref} className={`inline-flex max-w-full flex-wrap ${className}`}>
      {elements.map((segment, index) => (
        <motion.span
          key={`${segment}-${index}`}
          initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: yOffset }}
          animate={inView || prefersReduced ? { opacity: 1, y: 0 } : undefined}
          transition={{
            duration: prefersReduced ? 0 : stepDuration,
            delay: prefersReduced ? 0 : (index * delay) / 1000,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="inline-block will-change-transform"
        >
          {segment === ' ' ? '\u00A0' : segment}
          {animateBy === 'words' && index < elements.length - 1 ? '\u00A0' : ''}
        </motion.span>
      ))}
    </span>
  )
}
