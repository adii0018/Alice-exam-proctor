import { Component, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useReducedMotion } from 'motion/react'

class LaptopWebGLBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
  }
  static getDerivedStateFromError() {
    return { hasError: true }
  }
  render() {
    if (this.state.hasError) return null
    return this.props.children
  }
}

/**
 * Generates a high-DPI dynamic CanvasTexture depicting Alice Exam Proctor's live workspace
 * on the 3D laptop display, tinted dynamically to match the user's selected accent preset.
 */
function createAliceScreenTexture(accentHex = '#52e5ab') {
  const canvas = document.createElement('canvas')
  canvas.width = 1280
  canvas.height = 800
  const ctx = canvas.getContext('2d')
  if (!ctx) return null

  const draw = (accent) => {
    // Deep workspace backdrop
    const bg = ctx.createLinearGradient(0, 0, 1280, 800)
    bg.addColorStop(0, '#070a09')
    bg.addColorStop(0.55, '#0b100e')
    bg.addColorStop(1, '#040605')
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, 1280, 800)

    // Subtle radial accent aurora inside wallpaper
    const glow = ctx.createRadialGradient(640, 260, 20, 640, 320, 560)
    glow.addColorStop(0, `${accent}33`)
    glow.addColorStop(1, 'transparent')
    ctx.fillStyle = glow
    ctx.fillRect(0, 0, 1280, 800)

    // macOS top bar
    ctx.fillStyle = 'rgba(255,255,255,0.04)'
    ctx.fillRect(0, 0, 1280, 36)
    ctx.fillStyle = '#e4e4e7'
    ctx.font = '600 14px system-ui, -apple-system, sans-serif'
    ctx.fillText('Alice Proctor OS', 24, 23)
    ctx.fillStyle = '#a1a1aa'
    ctx.font = '500 13px monospace'
    ctx.fillText('0 MB VIDEO · <50MS SYNC · AES-256', 960, 23)

    // Main floating glass app window
    const wx = 120
    const wy = 78
    const ww = 1040
    const wh = 610
    ctx.fillStyle = 'rgba(16, 20, 18, 0.92)'
    ctx.beginPath()
    ctx.roundRect(wx, wy, ww, wh, 24)
    ctx.fill()
    ctx.strokeStyle = 'rgba(255,255,255,0.12)'
    ctx.lineWidth = 2
    ctx.stroke()

    // Traffic lights
    const dots = ['#ef4444', '#f59e0b', '#22c55e']
    dots.forEach((c, idx) => {
      ctx.fillStyle = c
      ctx.beginPath()
      ctx.arc(wx + 32 + idx * 20, wy + 28, 6, 0, Math.PI * 2)
      ctx.fill()
    })

    // App greeting & session status
    ctx.fillStyle = '#f4f4f5'
    ctx.font = '600 32px system-ui, -apple-system, sans-serif'
    ctx.fillText('Live Exam Room · CS-402 Midterm', wx + 44, wy + 96)

    ctx.fillStyle = accent
    ctx.font = '500 15px monospace'
    ctx.fillText('ON-DEVICE WASM VERIFIED · ZERO CLOUD VIDEO', wx + 44, wy + 128)

    // Left 4 live telemetry rows inside app window
    const rows = [
      ['468-Point FaceMesh', 'Candidate centered · Steady gaze', 'VERIFIED'],
      ['BlazeFace Bystander Scan', '1 face detected · 3.0s temporal lock', 'CLEAR'],
      ['Room Audio Calibration', 'Baseline 34 dB · Fan noise filtered', 'ACTIVE'],
      ['Encrypted WebSocket Sync', 'Faculty dashboard latency: 31 ms', 'LIVE'],
    ]

    rows.forEach(([title, sub, status], idx) => {
      const ry = wy + 168 + idx * 82
      ctx.fillStyle = 'rgba(255,255,255,0.035)'
      ctx.beginPath()
      ctx.roundRect(wx + 44, ry, 580, 68, 14)
      ctx.fill()
      ctx.strokeStyle = 'rgba(255,255,255,0.07)'
      ctx.lineWidth = 1.5
      ctx.stroke()

      ctx.fillStyle = '#f4f4f5'
      ctx.font = '600 17px system-ui, -apple-system, sans-serif'
      ctx.fillText(title, wx + 66, ry + 30)

      ctx.fillStyle = '#a1a1aa'
      ctx.font = '400 14px system-ui, -apple-system, sans-serif'
      ctx.fillText(sub, wx + 66, ry + 52)

      ctx.fillStyle = accent
      ctx.font = '600 12px monospace'
      ctx.fillText(status, wx + 530, ry + 39)
    })

    // Right column metric cards
    const cards = [
      ['468 pts', 'Facial Geometry'],
      ['31 ms', 'WS Latency'],
      ['0 MB', 'Video Uploaded'],
    ]
    cards.forEach(([big, label], idx) => {
      const cy = wy + 168 + idx * 112
      ctx.fillStyle = 'rgba(255,255,255,0.035)'
      ctx.beginPath()
      ctx.roundRect(wx + 652, cy, 344, 96, 16)
      ctx.fill()
      ctx.strokeStyle = idx === 1 ? `${accent}66` : 'rgba(255,255,255,0.08)'
      ctx.stroke()

      ctx.fillStyle = idx === 1 ? accent : '#ffffff'
      ctx.font = '700 32px system-ui, -apple-system, sans-serif'
      ctx.fillText(big, wx + 676, cy + 48)

      ctx.fillStyle = '#9ca3af'
      ctx.font = '400 14px system-ui, -apple-system, sans-serif'
      ctx.fillText(label, wx + 676, cy + 74)
    })

    // Bottom prompt/audit bar inside app window
    ctx.fillStyle = 'rgba(255,255,255,0.05)'
    ctx.beginPath()
    ctx.roundRect(wx + 44, wy + 516, 952, 54, 999)
    ctx.fill()
    ctx.strokeStyle = `${accent}55`
    ctx.stroke()

    ctx.fillStyle = '#d4d4d8'
    ctx.font = '400 16px system-ui, -apple-system, sans-serif'
    ctx.fillText('AES-256 integrity stream active — 142 candidate desks connected locally...', wx + 72, wy + 549)

    // Bottom dock bar
    ctx.fillStyle = 'rgba(255,255,255,0.09)'
    ctx.beginPath()
    ctx.roundRect(450, 728, 380, 48, 22)
    ctx.fill()
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = i === 2 ? accent : 'rgba(255,255,255,0.22)'
      ctx.beginPath()
      ctx.roundRect(474 + i * 58, 738, 30, 28, 8)
      ctx.fill()
    }
  }

  draw(accentHex)
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  tex.needsUpdate = true
  return { tex, redraw: (nextAccent) => { draw(nextAccent); tex.needsUpdate = true } }
}

function ProceduralLaptop({ mode = 'open', accentHex = '#52e5ab', progressRef, reducedMotion }) {
  const rootRef = useRef(null)
  const hingeRef = useRef(null)
  const screenBundle = useMemo(() => createAliceScreenTexture(accentHex), [])

  useEffect(() => {
    screenBundle?.redraw(accentHex)
  }, [accentHex, screenBundle])

  useEffect(() => {
    return () => {
      screenBundle?.tex?.dispose()
    }
  }, [screenBundle])

  useFrame((state, delta) => {
    if (!rootRef.current || !hingeRef.current) return
    const dt = Math.min(delta, 0.05)
    const p = THREE.MathUtils.clamp(progressRef?.current ?? (mode === 'open' ? 0 : 1), 0, 1)

    // Hero opens smoothly from peeking closed edge -> full centered open workstation
    // Closing stage smoothly transitions open -> closed lower deck
    const openAmt =
      mode === 'open'
        ? THREE.MathUtils.smoothstep(p, 0.05, 0.78)
        : 1 - THREE.MathUtils.smoothstep(p, 0.15, 0.85)

    const targetY =
      mode === 'open'
        ? THREE.MathUtils.lerp(-2.15, -0.45, THREE.MathUtils.smoothstep(p, 0.0, 0.72))
        : THREE.MathUtils.lerp(-0.45, -2.05, THREE.MathUtils.smoothstep(p, 0.15, 0.9))

    const targetScale =
      mode === 'open'
        ? THREE.MathUtils.lerp(0.86, 1.02, openAmt)
        : THREE.MathUtils.lerp(0.98, 0.82, 1 - openAmt)

    const targetTiltX =
      mode === 'open'
        ? THREE.MathUtils.lerp(0.24, 0.2, openAmt) + (reducedMotion ? 0 : -state.pointer.y * 0.04)
        : 0.24

    const targetRotY = reducedMotion ? 0 : state.pointer.x * 0.09

    // Hinged lid rotation: ~0.04 (almost shut) -> ~1.62 rad (open upright)
    const targetLidAngle = THREE.MathUtils.lerp(0.06, -1.78, openAmt)

    rootRef.current.position.y = THREE.MathUtils.damp(rootRef.current.position.y, targetY, 6, dt)
    rootRef.current.scale.setScalar(THREE.MathUtils.damp(rootRef.current.scale.x, targetScale, 6, dt))
    rootRef.current.rotation.x = THREE.MathUtils.damp(rootRef.current.rotation.x, targetTiltX, 6, dt)
    rootRef.current.rotation.y = THREE.MathUtils.damp(rootRef.current.rotation.y, targetRotY, 5, dt)

    hingeRef.current.rotation.x = THREE.MathUtils.damp(
      hingeRef.current.rotation.x,
      targetLidAngle,
      6.5,
      dt
    )
  })

  return (
    <>
      <hemisphereLight args={['#ffffff', '#050807', 0.65]} />
      <directionalLight position={[4, 6, 5]} intensity={1.75} color="#ffffff" />
      <directionalLight position={[-4, 3, -3]} intensity={0.8} color={accentHex} />
      <pointLight position={[0, 1.4, 2.5]} intensity={6} distance={9} color={accentHex} />

      <group ref={rootRef} position={[0, mode === 'open' ? -2.15 : -0.45, 0]}>
        {/* Aluminum Base Deck */}
        <mesh position={[0, 0, 0.98]}>
          <boxGeometry args={[3.4, 0.09, 2.15]} />
          <meshStandardMaterial color="#1b1e1d" metalness={0.85} roughness={0.28} />
        </mesh>

        {/* Keyboard Recess */}
        <mesh position={[0, 0.047, 0.66]}>
          <boxGeometry args={[2.9, 0.012, 1.05]} />
          <meshStandardMaterial color="#0b0d0c" metalness={0.4} roughness={0.7} />
        </mesh>

        {/* Subtle Glowing Trackpad */}
        <mesh position={[0, 0.048, 1.54]}>
          <boxGeometry args={[1.15, 0.01, 0.64]} />
          <meshStandardMaterial color="#141816" metalness={0.7} roughness={0.2} />
        </mesh>

        {/* Hinged Lid Assembly Pivoted at Rear Edge (z = -0.06) */}
        <group ref={hingeRef} position={[0, 0.045, -0.06]} rotation={[0.06, 0, 0]}>
          {/* Outer Aluminum Lid */}
          <mesh position={[0, 0.04, 1.05]}>
            <boxGeometry args={[3.4, 0.055, 2.12]} />
            <meshStandardMaterial color="#202422" metalness={0.88} roughness={0.22} />
          </mesh>

          {/* Dark Display Bezel */}
          <mesh position={[0, 0.01, 1.05]}>
            <boxGeometry args={[3.32, 0.012, 2.04]} />
            <meshStandardMaterial color="#050606" metalness={0.3} roughness={0.4} />
          </mesh>

          {/* Illuminated Alice OS Display Plane */}
          {screenBundle?.tex && (
            <mesh position={[0, 0.002, 1.05]} rotation={[Math.PI / 2, 0, 0]}>
              <planeGeometry args={[3.18, 1.94]} />
              <meshBasicMaterial map={screenBundle.tex} toneMapped={false} />
            </mesh>
          )}
        </group>
      </group>
    </>
  )
}

export default function Laptop3DCanvas({
  mode = 'open',
  accentHex = '#52e5ab',
  progressRef,
  className = '',
}) {
  const containerRef = useRef(null)
  const [inView, setInView] = useState(true)
  const prefersReduced = useReducedMotion()

  useEffect(() => {
    const el = containerRef.current
    if (!el || typeof IntersectionObserver === 'undefined') return undefined
    const io = new IntersectionObserver(
      ([entry]) => setInView(Boolean(entry?.isIntersecting)),
      { rootMargin: '180px' }
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <div ref={containerRef} className={`pointer-events-none h-full w-full ${className}`}>
      <LaptopWebGLBoundary>
        <Suspense fallback={null}>
          <Canvas
            dpr={[1, 1.5]}
            frameloop={inView ? 'always' : 'never'}
            camera={{ position: [0, 1.05, 5.1], fov: 36 }}
            gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
            className="touch-pan-y"
          >
            <ProceduralLaptop
              mode={mode}
              accentHex={accentHex}
              progressRef={progressRef}
              reducedMotion={Boolean(prefersReduced)}
            />
          </Canvas>
        </Suspense>
      </LaptopWebGLBoundary>
    </div>
  )
}
