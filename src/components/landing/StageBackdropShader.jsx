import { useEffect, useRef } from 'react'

const hexToRgb = (hex) => {
  const clean = hex.replace('#', '')
  const n = parseInt(clean.length === 3 ? clean.replace(/(.)/g, '$1$1') : clean, 16)
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]
}

const VERT = `#version 300 es
in vec2 aPos;
out vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}`

const FRAG = `#version 300 es
precision highp float;
in vec2 vUv;
uniform float uTime;
uniform float uProgress;
uniform vec2 uRes;
uniform vec3 uBase;
uniform vec3 uMid;
uniform vec3 uGlow;
uniform vec3 uAccent;
out vec4 fragColor;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p = rot * p * 2.04 + vec2(1.7, 9.2);
    a *= 0.5;
  }
  return v;
}

void main() {
  vec2 uv = vUv;
  float aspect = uRes.x / max(uRes.y, 1.0);
  vec2 p = vec2((uv.x - 0.5) * aspect, uv.y - 0.5);

  float t = uTime * 0.14;
  float flow = fbm(p * 1.45 + vec2(t * 0.7, -t * 0.5 + uProgress * 0.6));
  float mist = fbm(p * 2.3 + vec2(flow * 1.3 - t * 0.4, flow * 0.9 + t * 0.3));

  // Center radial core intensifies smoothly as laptop opens
  float openBoost = smoothstep(0.18, 0.85, uProgress);
  float dist = length(p * vec2(0.9, 1.25));
  float aurora = exp(-dist * dist * (3.1 - openBoost * 1.15)) * (0.45 + 0.55 * mist);

  // Diagonal luminous aurora veil
  float ribbon = exp(-abs(p.y + sin(p.x * 2.1 + t * 1.4) * 0.14 + (flow - 0.5) * 0.28) * 6.0);
  ribbon *= smoothstep(1.3, 0.2, abs(p.x));

  vec3 col = uBase;
  col = mix(col, uMid, smoothstep(0.18, 0.9, mist) * 0.78);
  col += uGlow * aurora * (0.65 + openBoost * 0.9);
  col += uAccent * ribbon * (0.14 + openBoost * 0.24);

  // Bottom vignette fade into next canvas sheet
  float bottomFade = smoothstep(0.0, 0.24, uv.y);
  col = mix(uBase * 0.85, col, bottomFade);

  fragColor = vec4(col, 1.0);
}`

/**
 * Lightweight WebGL2 aurora & volumetric glow canvas matching the Jade/Multi-accent
 * Hero & Closing laptop stages. Pauses automatically when offscreen via IntersectionObserver.
 */
export default function StageBackdropShader({ preset, progressRef }) {
  const wrapRef = useRef(null)
  const canvasRef = useRef(null)
  const presetRef = useRef(preset)
  presetRef.current = preset

  useEffect(() => {
    const wrap = wrapRef.current
    const canvas = canvasRef.current
    if (!wrap || !canvas) return undefined

    const gl = canvas.getContext('webgl2', {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'high-performance',
    })
    if (!gl) return undefined

    const compile = (type, src) => {
      const s = gl.createShader(type)
      if (!s) return null
      gl.shaderSource(s, src)
      gl.compileShader(s)
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        gl.deleteShader(s)
        return null
      }
      return s
    }

    const vs = compile(gl.VERTEX_SHADER, VERT)
    const fs = compile(gl.FRAGMENT_SHADER, FRAG)
    const prog = vs && fs ? gl.createProgram() : null
    if (!prog || !vs || !fs) return undefined

    gl.attachShader(prog, vs)
    gl.attachShader(prog, fs)
    gl.linkProgram(prog)
    gl.deleteShader(vs)
    gl.deleteShader(fs)
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      gl.deleteProgram(prog)
      return undefined
    }

    const vao = gl.createVertexArray()
    const buf = gl.createBuffer()
    gl.bindVertexArray(vao)
    gl.bindBuffer(gl.ARRAY_BUFFER, buf)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const loc = gl.getAttribLocation(prog, 'aPos')
    gl.enableVertexAttribArray(loc)
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)

    const uTime = gl.getUniformLocation(prog, 'uTime')
    const uProgress = gl.getUniformLocation(prog, 'uProgress')
    const uRes = gl.getUniformLocation(prog, 'uRes')
    const uBase = gl.getUniformLocation(prog, 'uBase')
    const uMid = gl.getUniformLocation(prog, 'uMid')
    const uGlow = gl.getUniformLocation(prog, 'uGlow')
    const uAccent = gl.getUniformLocation(prog, 'uAccent')

    let visible = true
    let raf = 0
    const start = performance.now()
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

    const resize = () => {
      const w = Math.max(1, Math.round(wrap.clientWidth * 0.65))
      const h = Math.max(1, Math.round(wrap.clientHeight * 0.65))
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w
        canvas.height = h
      }
    }

    const renderFrame = (now) => {
      if (!visible && !reduced) {
        raf = 0
        return
      }
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.useProgram(prog)
      gl.bindVertexArray(vao)

      const cur = presetRef.current
      gl.uniform1f(uTime, reduced ? 0.5 : (now - start) / 1000)
      gl.uniform1f(uProgress, progressRef?.current ?? 0)
      gl.uniform2f(uRes, canvas.width, canvas.height)
      gl.uniform3fv(uBase, hexToRgb(cur.base))
      gl.uniform3fv(uMid, hexToRgb(cur.mid))
      gl.uniform3fv(uGlow, hexToRgb(cur.glow))
      gl.uniform3fv(uAccent, hexToRgb(cur.accent))
      gl.drawArrays(gl.TRIANGLES, 0, 3)

      if (!reduced && visible) {
        raf = requestAnimationFrame(renderFrame)
      } else {
        raf = 0
      }
    }

    const io = new IntersectionObserver(([entry]) => {
      visible = Boolean(entry?.isIntersecting)
      if (visible && !raf) raf = requestAnimationFrame(renderFrame)
    })
    io.observe(wrap)

    const ro = new ResizeObserver(() => {
      resize()
      if (!raf) raf = requestAnimationFrame(renderFrame)
    })
    ro.observe(wrap)

    resize()
    raf = requestAnimationFrame(renderFrame)

    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
      ro.disconnect()
      if (!gl.isContextLost()) {
        gl.deleteBuffer(buf)
        gl.deleteVertexArray(vao)
        gl.deleteProgram(prog)
      }
    }
  }, [progressRef])

  return (
    <div ref={wrapRef} className="pointer-events-none absolute inset-0 overflow-hidden bg-[var(--stage-base)]">
      <canvas ref={canvasRef} className="block h-full w-full" aria-hidden="true" />
      <div className="stage-grain-overlay pointer-events-none absolute inset-0 opacity-75" />
    </div>
  )
}
