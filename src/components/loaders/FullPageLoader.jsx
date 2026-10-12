import { useEffect, useRef } from 'react'

// ── Star field ────────────────────────────────────────────────────────────────
function StarField() {
  const canvasRef = useRef(null)
  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    let animId
    let W = window.innerWidth, H = window.innerHeight

    const COUNT = Math.floor((W * H) / 5000)
    const stars = Array.from({ length: COUNT }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      r: Math.random() * 1.2 + 0.2,
      base: Math.random() * 0.5 + 0.15,
      speed: Math.random() * 0.008 + 0.003,
      phase: Math.random() * Math.PI * 2,
    }))
    const BRIGHT = Math.floor(COUNT * 0.06)
    for (let i = 0; i < BRIGHT; i++) {
      stars[i].r = Math.random() * 1.6 + 1.0
      stars[i].base = Math.random() * 0.4 + 0.4
    }

    let t = 0
    const resize = () => { W = window.innerWidth; H = window.innerHeight; canvas.width = W; canvas.height = H }
    const draw = () => {
      ctx.clearRect(0, 0, W, H); t++
      for (const s of stars) {
        const alpha = Math.max(0, Math.min(1, s.base + Math.sin(t * s.speed + s.phase) * 0.18))
        ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(200,220,255,${alpha})`; ctx.fill()
      }
      animId = requestAnimationFrame(draw)
    }
    resize(); draw()
    window.addEventListener('resize', resize, { passive: true })
    return () => { cancelAnimationFrame(animId); window.removeEventListener('resize', resize) }
  }, [])
  return <canvas ref={canvasRef} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', zIndex: 0, pointerEvents: 'none' }} />
}

// ── Loader ────────────────────────────────────────────────────────────────────
export default function FullPageLoader() {

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 9999,
      background: '#0d1117',
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Inter, system-ui, sans-serif',
      overflow: 'hidden',
    }}>
      <style>{`
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(16px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes scan-line {
          0%   { transform: translateX(-100%); }
          100% { transform: translateX(400%); }
        }
        @keyframes log-in {
          from { opacity: 0; transform: translateX(-8px); }
          to   { opacity: 1; transform: translateX(0); }
        }
        @keyframes blink-cursor {
          0%, 100% { opacity: 1; } 50% { opacity: 0; }
        }
        @keyframes grid-drift {
          from { background-position: 0 0; }
          to   { background-position: 40px 40px; }
        }

        /* ── Shapes loader ── */
        .sh-loader {
          --path: #e6edf3;
          --dot: #3fb950;
          --duration: 3s;
          width: 44px;
          height: 44px;
          position: relative;
          display: inline-block;
          margin: 0 14px;
        }
        .sh-loader:before {
          content: '';
          width: 6px; height: 6px;
          border-radius: 50%;
          position: absolute;
          display: block;
          background: var(--dot);
          top: 37px; left: 19px;
          transform: translate(-18px, -18px);
          animation: dotRect var(--duration) cubic-bezier(0.785,0.135,0.15,0.86) infinite;
        }
        .sh-loader svg { display: block; width: 100%; height: 100%; }
        .sh-loader svg rect,
        .sh-loader svg polygon,
        .sh-loader svg circle {
          fill: none;
          stroke: var(--path);
          stroke-width: 10px;
          stroke-linejoin: round;
          stroke-linecap: round;
        }
        .sh-loader svg polygon {
          stroke-dasharray: 145 76 145 76;
          stroke-dashoffset: 0;
          animation: pathTriangle var(--duration) cubic-bezier(0.785,0.135,0.15,0.86) infinite;
        }
        .sh-loader svg rect {
          stroke-dasharray: 192 64 192 64;
          stroke-dashoffset: 0;
          animation: pathRect var(--duration) cubic-bezier(0.785,0.135,0.15,0.86) infinite;
        }
        .sh-loader svg circle {
          stroke-dasharray: 150 50 150 50;
          stroke-dashoffset: 75;
          animation: pathCircle var(--duration) cubic-bezier(0.785,0.135,0.15,0.86) infinite;
        }
        .sh-loader.triangle { width: 48px; }
        .sh-loader.triangle:before {
          left: 21px;
          transform: translate(-10px, -18px);
          animation: dotTriangle var(--duration) cubic-bezier(0.785,0.135,0.15,0.86) infinite;
        }

        @keyframes pathTriangle {
          33%  { stroke-dashoffset: 74; }
          66%  { stroke-dashoffset: 147; }
          100% { stroke-dashoffset: 221; }
        }
        @keyframes dotTriangle {
          33%  { transform: translate(0, 0); }
          66%  { transform: translate(10px, -18px); }
          100% { transform: translate(-10px, -18px); }
        }
        @keyframes pathRect {
          25%  { stroke-dashoffset: 64; }
          50%  { stroke-dashoffset: 128; }
          75%  { stroke-dashoffset: 192; }
          100% { stroke-dashoffset: 256; }
        }
        @keyframes dotRect {
          25%  { transform: translate(0, 0); }
          50%  { transform: translate(18px, -18px); }
          75%  { transform: translate(0, -36px); }
          100% { transform: translate(-18px, -18px); }
        }
        @keyframes pathCircle {
          25%  { stroke-dashoffset: 125; }
          50%  { stroke-dashoffset: 175; }
          75%  { stroke-dashoffset: 225; }
          100% { stroke-dashoffset: 275; }
        }

        /* ── Pencil ── */
        .pencil__body1,.pencil__body2,.pencil__body3,
        .pencil__eraser,.pencil__eraser-skew,
        .pencil__point,.pencil__rotate,.pencil__stroke {
          animation-duration: 3s;
          animation-timing-function: linear;
          animation-iteration-count: infinite;
        }
        .pencil__body1 { animation-name: pencilBody1; }
        .pencil__body2 { animation-name: pencilBody2; }
        .pencil__body3 { animation-name: pencilBody3; }
        .pencil__eraser { animation-name: pencilEraser; transform: rotate(-90deg) translate(49px,0); }
        .pencil__eraser-skew { animation-name: pencilEraserSkew; animation-timing-function: ease-in-out; }
        .pencil__point  { animation-name: pencilPoint;  transform: rotate(-90deg) translate(49px,-30px); }
        .pencil__rotate { animation-name: pencilRotate; }
        .pencil__stroke { animation-name: pencilStroke; transform: translate(100px,100px) rotate(-113deg); }

        @keyframes pencilBody1 {
          from,to { stroke-dashoffset:351.86; transform:rotate(-90deg); }
          50%     { stroke-dashoffset:150.8;  transform:rotate(-225deg); }
        }
        @keyframes pencilBody2 {
          from,to { stroke-dashoffset:406.84; transform:rotate(-90deg); }
          50%     { stroke-dashoffset:174.36; transform:rotate(-225deg); }
        }
        @keyframes pencilBody3 {
          from,to { stroke-dashoffset:296.88; transform:rotate(-90deg); }
          50%     { stroke-dashoffset:127.23; transform:rotate(-225deg); }
        }
        @keyframes pencilEraser {
          from,to { transform:rotate(-45deg) translate(49px,0); }
          50%     { transform:rotate(0deg)   translate(49px,0); }
        }
        @keyframes pencilEraserSkew {
          from,32.5%,67.5%,to { transform:skewX(0); }
          35%,65%             { transform:skewX(-4deg); }
          37.5%,62.5%         { transform:skewX(8deg); }
          40%,45%,50%,55%,60% { transform:skewX(-15deg); }
          42.5%,47.5%,52.5%,57.5% { transform:skewX(15deg); }
        }
        @keyframes pencilPoint {
          from,to { transform:rotate(-90deg)  translate(49px,-30px); }
          50%     { transform:rotate(-225deg) translate(49px,-30px); }
        }
        @keyframes pencilRotate {
          from { transform:translate(100px,100px) rotate(0); }
          to   { transform:translate(100px,100px) rotate(720deg); }
        }
        @keyframes pencilStroke {
          from    { stroke-dashoffset:439.82; transform:translate(100px,100px) rotate(-113deg); }
          50%     { stroke-dashoffset:164.93; transform:translate(100px,100px) rotate(-113deg); }
          75%,to  { stroke-dashoffset:439.82; transform:translate(100px,100px) rotate(112deg); }
        }
      `}</style>

      {/* Stars */}
      <StarField />

      {/* Subtle animated grid overlay */}
      <div style={{
        position: 'absolute', inset: 0, zIndex: 0, pointerEvents: 'none', opacity: 0.035,
        backgroundImage: 'linear-gradient(#3fb950 1px, transparent 1px), linear-gradient(90deg, #3fb950 1px, transparent 1px)',
        backgroundSize: '40px 40px',
        animation: 'grid-drift 8s linear infinite',
      }} />

      {/* Content */}
      <div style={{
        position: 'relative', zIndex: 1,
        display: 'flex', flexDirection: 'column', alignItems: 'center',
        animation: 'fade-in 0.6s ease',
        width: '100%', maxWidth: 440, padding: '0 24px',
      }}>

        {/* ── Pencil SVG ── */}
        <svg xmlns="http://www.w3.org/2000/svg" height="140px" width="140px" viewBox="0 0 200 200" style={{ display: 'block', marginBottom: 28 }}>
          <defs>
            <clipPath id="pencil-eraser">
              <rect height={30} width={30} ry={5} rx={5} />
            </clipPath>
          </defs>
          <circle transform="rotate(-113,100,100)" strokeLinecap="round" strokeDashoffset="439.82" strokeDasharray="439.82 439.82" strokeWidth={2} stroke="currentColor" fill="none" r={70} className="pencil__stroke" />
          <g transform="translate(100,100)" className="pencil__rotate">
            <g fill="none">
              <circle transform="rotate(-90)" strokeDashoffset={402} strokeDasharray="402.12 402.12" strokeWidth={30} stroke="hsl(223,90%,50%)" r={64} className="pencil__body1" />
              <circle transform="rotate(-90)" strokeDashoffset={465} strokeDasharray="464.96 464.96" strokeWidth={10} stroke="hsl(223,90%,60%)" r={74} className="pencil__body2" />
              <circle transform="rotate(-90)" strokeDashoffset={339} strokeDasharray="339.29 339.29" strokeWidth={10} stroke="hsl(223,90%,40%)" r={54} className="pencil__body3" />
            </g>
            <g transform="rotate(-90) translate(49,0)" className="pencil__eraser">
              <g className="pencil__eraser-skew">
                <rect height={30} width={30} ry={5} rx={5} fill="hsl(223,90%,70%)" />
                <rect clipPath="url(#pencil-eraser)" height={30} width={5} fill="hsl(223,90%,60%)" />
                <rect height={20} width={30} fill="hsl(223,10%,90%)" />
                <rect height={20} width={15} fill="hsl(223,10%,70%)" />
                <rect height={20} width={5}  fill="hsl(223,10%,80%)" />
                <rect height={2}  width={30} y={6}  fill="hsla(223,10%,10%,0.2)" />
                <rect height={2}  width={30} y={13} fill="hsla(223,10%,10%,0.2)" />
              </g>
            </g>
            <g transform="rotate(-90) translate(49,-30)" className="pencil__point">
              <polygon points="15 0,30 30,0 30" fill="hsl(33,90%,70%)" />
              <polygon points="15 0,6 30,0 30"  fill="hsl(33,90%,50%)" />
              <polygon points="15 0,20 10,10 10" fill="hsl(223,10%,10%)" />
            </g>
          </g>
        </svg>

        {/* ── Brand ── */}
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <div style={{ color: '#e6edf3', fontWeight: 800, fontSize: '1.4rem', letterSpacing: '-0.03em', marginBottom: 4 }}>
            Alice <span style={{ color: '#3fb950' }}>Exam Proctor</span>
          </div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6,
            background: 'rgba(63,185,80,0.06)', border: '1px solid rgba(63,185,80,0.15)',
            borderRadius: 20, padding: '3px 12px',
          }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#3fb950', display: 'inline-block', boxShadow: '0 0 6px #3fb950' }} />
            <span style={{ color: '#3fb950', fontSize: '0.68rem', fontWeight: 600, letterSpacing: '0.12em', textTransform: 'uppercase' }}>
              AI-Powered Proctoring
            </span>
          </div>
        </div>

        {/* ── Shapes loader: circle · triangle · square ── */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 28 }}>
          {/* Circle */}
          <div className="sh-loader">
            <svg viewBox="0 0 80 80">
              <circle r={32} cy={40} cx={40} />
            </svg>
          </div>
          {/* Triangle */}
          <div className="sh-loader triangle">
            <svg viewBox="0 0 86 80">
              <polygon points="43 8 79 72 7 72" />
            </svg>
          </div>
          {/* Square */}
          <div className="sh-loader">
            <svg viewBox="0 0 80 80">
              <rect height={64} width={64} y={8} x={8} />
            </svg>
          </div>
        </div>

      </div>

      {/* Bottom credit */}
      <div style={{
        position: 'absolute', bottom: 20,
        display: 'flex', alignItems: 'center', gap: 8,
      }}>
        <div style={{ height: 1, width: 24, background: 'linear-gradient(90deg, transparent, #2ea043)' }} />
        <span style={{ color: '#2ea043', fontSize: '0.65rem', fontFamily: 'monospace', letterSpacing: '0.15em' }}>
          A S R 🎀
        </span>
        <div style={{ height: 1, width: 24, background: 'linear-gradient(90deg, #2ea043, transparent)' }} />
      </div>
    </div>
  )
}
