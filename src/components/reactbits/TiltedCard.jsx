import { useRef } from 'react'
import { motion, useMotionValue, useReducedMotion, useSpring } from 'motion/react'

const SPRING_CONFIG = { damping: 28, stiffness: 180, mass: 1.1 }

/**
 * React Bits TiltedCard — Tactile 3D perspective card driven by pointer coordinates.
 */
export default function TiltedCard({
  children,
  className = '',
  rotateAmplitude = 7,
  scaleOnHover = 1.015,
}) {
  const ref = useRef(null)
  const prefersReduced = useReducedMotion()

  const rotateX = useSpring(useMotionValue(0), SPRING_CONFIG)
  const rotateY = useSpring(useMotionValue(0), SPRING_CONFIG)
  const scale = useSpring(1, SPRING_CONFIG)

  const handleMouseMove = (e) => {
    if (prefersReduced || !ref.current) return
    const rect = ref.current.getBoundingClientRect()
    const offsetX = e.clientX - rect.left - rect.width / 2
    const offsetY = e.clientY - rect.top - rect.height / 2

    rotateX.set((-offsetY / (rect.height / 2)) * rotateAmplitude)
    rotateY.set((offsetX / (rect.width / 2)) * rotateAmplitude)
  }

  const handleMouseEnter = () => {
    if (!prefersReduced) scale.set(scaleOnHover)
  }

  const handleMouseLeave = () => {
    rotateX.set(0)
    rotateY.set(0)
    scale.set(1)
  }

  return (
    <div style={{ perspective: '1100px' }} className="h-full">
      <motion.div
        ref={ref}
        onMouseMove={handleMouseMove}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        style={prefersReduced ? undefined : { rotateX, rotateY, scale, transformStyle: 'preserve-3d' }}
        className={`h-full will-change-transform ${className}`}
      >
        {children}
      </motion.div>
    </div>
  )
}
