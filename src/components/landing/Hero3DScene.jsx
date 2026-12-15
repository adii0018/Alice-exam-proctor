import { Component, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Float } from '@react-three/drei'
import * as THREE from 'three'
import { useReducedMotion } from 'motion/react'

class WebGLBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
  }
  static getDerivedStateFromError() {
    return { hasError: true }
  }
  render() {
    if (this.state.hasError) return this.props.fallback
    return this.props.children
  }
}

function useInViewport(ref) {
  const [inView, setInView] = useState(true)
  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') return undefined
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin: '120px' }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [ref])
  return inView
}

/**
 * Lightweight 60fps swirling 3D glass prism shards (WebGL fallback for AeroShards).
 * Uses single-pass physical materials and analytical studio lighting (zero external HDR fetch).
 */
function SwirlingShardsField({ reducedMotion = false, pulseSignal = 0 }) {
  const groupRef = useRef(null)
  const shardRefs = useRef([])
  const pulseRef = useRef(0)
  const lastSignal = useRef(pulseSignal)

  if (lastSignal.current !== pulseSignal) {
    lastSignal.current = pulseSignal
    pulseRef.current = 1
  }

  const shards = useMemo(() => {
    const items = []
    for (let i = 0; i < 30; i++) {
      const t = (i / 30) * Math.PI * 2
      const radius = 2.15 + (i % 5) * 0.42
      items.push({
        pos: [
          Math.cos(t * 1.4) * radius * 1.35,
          Math.sin(t * 1.1) * 1.55 + ((i % 3) - 1) * 0.42,
          ((i % 7) - 3) * 0.5,
        ],
        rot: [i * 0.4, i * 0.7, i * 0.2],
        scale: [0.16 + (i % 4) * 0.06, 0.34 + (i % 3) * 0.14, 0.05],
        speed: 0.35 + (i % 5) * 0.12,
        isAccent: i % 3 === 0,
      })
    }
    return items
  }, [])

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05)
    pulseRef.current = THREE.MathUtils.damp(pulseRef.current, 0, 4, dt)

    if (groupRef.current) {
      groupRef.current.rotation.y = THREE.MathUtils.damp(
        groupRef.current.rotation.y,
        state.pointer.x * 0.28,
        4,
        dt
      )
      groupRef.current.rotation.x = THREE.MathUtils.damp(
        groupRef.current.rotation.x,
        -state.pointer.y * 0.2,
        4,
        dt
      )
    }

    if (reducedMotion) return
    const t = state.clock.elapsedTime
    for (let i = 0; i < shards.length; i++) {
      const mesh = shardRefs.current[i]
      if (!mesh) continue
      const cfg = shards[i]
      mesh.rotation.x += dt * cfg.speed * 0.4
      mesh.rotation.y += dt * cfg.speed * 0.55
      const boost = 1 + pulseRef.current * 0.2
      mesh.position.x = cfg.pos[0] * boost + Math.sin(t * cfg.speed + i) * 0.06
      mesh.position.y = cfg.pos[1] * boost + Math.cos(t * cfg.speed * 0.8 + i) * 0.06
    }
  })

  return (
    <>
      <hemisphereLight args={['#E9D5FF', '#09090B', 0.6]} />
      <directionalLight position={[5, 6, 4]} intensity={1.8} color="#F5F3FF" />
      <pointLight position={[-4, 2, 3]} intensity={9} distance={14} color="#A855F7" />
      <pointLight position={[4, -2, 2]} intensity={7} distance={14} color="#896ABD" />

      <group ref={groupRef}>
        {shards.map((cfg, idx) => (
          <mesh
            key={idx}
            ref={(el) => {
              shardRefs.current[idx] = el
            }}
            position={cfg.pos}
            rotation={cfg.rot}
            scale={cfg.scale}
          >
            <octahedronGeometry args={[1, 0]} />
            <meshPhysicalMaterial
              color={cfg.isAccent ? '#A855F7' : '#896ABD'}
              metalness={0.35}
              roughness={0.1}
              clearcoat={1}
              clearcoatRoughness={0.08}
              iridescence={0.85}
              transparent
              opacity={0.86}
            />
          </mesh>
        ))}
      </group>
    </>
  )
}

/**
 * Single-pass crystal prism core for the Architecture stage (no expensive multipass FBOs).
 */
function SpatialPrismCore({ stage = 0, reducedMotion = false }) {
  const groupRef = useRef(null)
  const ringRef = useRef(null)
  const shardOrbitRef = useRef(null)

  const targetColor = stage === 0 ? '#896ABD' : stage === 1 ? '#A855F7' : '#34D399'

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05)
    if (groupRef.current) {
      groupRef.current.rotation.y = THREE.MathUtils.damp(
        groupRef.current.rotation.y,
        state.pointer.x * 0.5 + stage * 0.65,
        4.5,
        dt
      )
      groupRef.current.rotation.x = THREE.MathUtils.damp(
        groupRef.current.rotation.x,
        -state.pointer.y * 0.32,
        4.5,
        dt
      )
    }

    if (reducedMotion) return
    if (ringRef.current) ringRef.current.rotation.z += dt * 0.25
    if (shardOrbitRef.current) shardOrbitRef.current.rotation.y -= dt * 0.28
  })

  return (
    <>
      <hemisphereLight args={['#F3E8FF', '#09090B', 0.55]} />
      <directionalLight position={[4, 5, 5]} intensity={1.7} color="#FFFFFF" />
      <pointLight position={[2.5, 2, 3]} intensity={10} distance={10} color={targetColor} />
      <pointLight position={[-3, -2, 2]} intensity={5} distance={9} color="#38BDF8" />

      <Float
        speed={reducedMotion ? 0 : 1.5}
        rotationIntensity={reducedMotion ? 0 : 0.14}
        floatIntensity={reducedMotion ? 0 : 0.28}
      >
        <group ref={groupRef}>
          <mesh rotation={[0.3, 0.5, 0.2]}>
            <octahedronGeometry args={[1.18, 0]} />
            <meshPhysicalMaterial
              color={targetColor}
              metalness={0.3}
              roughness={0.08}
              clearcoat={1}
              clearcoatRoughness={0.08}
              iridescence={0.9}
              transparent
              opacity={0.85}
            />
          </mesh>

          <mesh rotation={[0.3, 0.5, 0.2]}>
            <octahedronGeometry args={[1.45, 1]} />
            <meshBasicMaterial color="#E9D5FF" wireframe transparent opacity={0.18} />
          </mesh>

          <mesh ref={ringRef} rotation={[Math.PI / 2.4, 0.35, 0]}>
            <torusGeometry args={[1.85, 0.012, 14, 84]} />
            <meshStandardMaterial
              color={targetColor}
              emissive={targetColor}
              emissiveIntensity={0.8}
              metalness={0.9}
              roughness={0.18}
            />
          </mesh>

          <group ref={shardOrbitRef}>
            {[0, 1, 2, 3, 4, 5].map((i) => {
              const angle = (i / 6) * Math.PI * 2
              return (
                <mesh
                  key={i}
                  position={[
                    Math.cos(angle) * 2.05,
                    Math.sin(angle * 2) * 0.35,
                    Math.sin(angle) * 2.05,
                  ]}
                  rotation={[i, i * 0.5, 0]}
                  scale={[0.12, 0.24, 0.06]}
                >
                  <octahedronGeometry args={[1, 0]} />
                  <meshStandardMaterial
                    color={i % 2 === 0 ? '#C084FC' : '#E4E4E7'}
                    metalness={0.85}
                    roughness={0.15}
                  />
                </mesh>
              )
            })}
          </group>
        </group>
      </Float>
    </>
  )
}

export function HeroShardsFallback({ className = '' }) {
  const [pulseSignal, setPulseSignal] = useState(0)
  const containerRef = useRef(null)
  const inView = useInViewport(containerRef)
  const prefersReduced = useReducedMotion()

  return (
    <div
      ref={containerRef}
      onClick={() => setPulseSignal((p) => p + 1)}
      className={`relative h-full w-full ${className}`}
    >
      <WebGLBoundary fallback={null}>
        <Suspense fallback={null}>
          <Canvas
            dpr={[1, 1.25]}
            frameloop={inView ? 'always' : 'never'}
            camera={{ position: [0, 0, 5.4], fov: 46 }}
            gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
            className="touch-pan-y"
          >
            <SwirlingShardsField
              reducedMotion={Boolean(prefersReduced)}
              pulseSignal={pulseSignal}
            />
          </Canvas>
        </Suspense>
      </WebGLBoundary>
    </div>
  )
}

export default function SpatialPrism3D({ stage = 0, className = '' }) {
  const containerRef = useRef(null)
  const inView = useInViewport(containerRef)
  const prefersReduced = useReducedMotion()

  return (
    <div ref={containerRef} className={`relative h-full w-full ${className}`}>
      <WebGLBoundary
        fallback={
          <div className="flex h-full w-full items-center justify-center">
            <div className="h-44 w-44 rotate-45 rounded-2xl border border-purple-400/25 bg-purple-500/10" />
          </div>
        }
      >
        <Suspense fallback={null}>
          <Canvas
            dpr={[1, 1.25]}
            frameloop={inView ? 'always' : 'never'}
            camera={{ position: [0, 0, 5.2], fov: 42 }}
            gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
            className="touch-pan-y"
          >
            <SpatialPrismCore stage={stage} reducedMotion={Boolean(prefersReduced)} />
          </Canvas>
        </Suspense>
      </WebGLBoundary>
    </div>
  )
}
