'use client'

import { useEffect, useRef } from 'react'

/**
 * "Living aura" — a small hand-written WebGL fragment shader (no three.js).
 * Flowing domain-warped noise in the brand palette. Reacts softly to the
 * pointer and to a `breath` value (0..1) driven by the breathing game.
 *
 * Performance/accessibility: DPR capped at 1.5, renders only while on screen and
 * the tab is visible, a single static frame for prefers-reduced-motion, and the
 * CSS art surface underneath shows if WebGL is unavailable.
 */

const VERT = `attribute vec2 p; void main(){ gl_Position = vec4(p,0.,1.); }`

const FRAG = `
precision mediump float;
uniform vec2 u_res; uniform float u_t; uniform vec2 u_ptr; uniform float u_breath;
vec3 NAVY=vec3(0.090,0.165,0.227); vec3 GREEN=vec3(0.059,0.231,0.180);
vec3 GREEN2=vec3(0.106,0.302,0.243); vec3 GOLD=vec3(0.788,0.627,0.388); vec3 IVORY=vec3(0.980,0.969,0.945);
float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
float fbm(vec2 p){ float v=0., a=.5; for(int i=0;i<5;i++){ v+=a*n(p); p*=2.02; a*=.5; } return v; }
void main(){
  vec2 uv = gl_FragCoord.xy / u_res.xy;
  vec2 p = (gl_FragCoord.xy - .5*u_res.xy) / min(u_res.x,u_res.y);
  float t = u_t*.045;
  vec2 q = vec2(fbm(p*1.4+t), fbm(p*1.4-t+3.1));
  vec2 r = vec2(fbm(p*1.6+q*1.8+vec2(1.7,9.2)+t*.7), fbm(p*1.6+q*1.8+vec2(8.3,2.8)-t*.6));
  float f = fbm(p*1.2 + r*1.6);
  vec3 col = mix(NAVY, GREEN, smoothstep(.15,.75,f));
  col = mix(col, GREEN2, smoothstep(.45,.95,r.x)*.8);
  // warm aura glow around the pointer, swelling with the breath
  vec2 ptr = (u_ptr - .5) * vec2(u_res.x/min(u_res.x,u_res.y), u_res.y/min(u_res.x,u_res.y));
  float d = length(p - ptr*.6);
  float glow = exp(-d*d*(3.2 - 1.8*u_breath)) * (.35 + .45*u_breath);
  col = mix(col, GOLD, glow*smoothstep(.2,.9,f+.25));
  col += IVORY * pow(glow, 3.) * .25;
  // concentric aura ripples
  float rings = sin(d*28. - u_t*.6 - u_breath*6.) * .5 + .5;
  col += GOLD * pow(rings, 18.) * .05 * (1. - smoothstep(.2, 1.1, d));
  col *= .92 + .08*uv.y;
  gl_FragColor = vec4(col, 1.);
}`

export type ShaderHandle = { setBreath: (v: number) => void }

export function AuraShader({ breathRef, className = '' }: { breathRef?: React.MutableRefObject<number>; className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' })
    if (!gl) {
      canvas.style.display = 'none'
      return
    }
    const compile = (type: number, src: string) => {
      const s = gl.createShader(type)!
      gl.shaderSource(s, src)
      gl.compileShader(s)
      return s
    }
    const prog = gl.createProgram()!
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT))
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG))
    gl.linkProgram(prog)
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      canvas.style.display = 'none'
      return
    }
    gl.useProgram(prog)
    const buf = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buf)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const loc = gl.getAttribLocation(prog, 'p')
    gl.enableVertexAttribArray(loc)
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
    const uRes = gl.getUniformLocation(prog, 'u_res')
    const uT = gl.getUniformLocation(prog, 'u_t')
    const uPtr = gl.getUniformLocation(prog, 'u_ptr')
    const uBreath = gl.getUniformLocation(prog, 'u_breath')

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const ptr = { x: 0.62, y: 0.55, tx: 0.62, ty: 0.55 }
    let breath = 0
    let raf = 0
    let visible = true
    let running = false
    const start = performance.now()

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      const w = Math.max(1, Math.floor(canvas.clientWidth * dpr))
      const h = Math.max(1, Math.floor(canvas.clientHeight * dpr))
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w
        canvas.height = h
        gl.viewport(0, 0, w, h)
      }
    }
    const draw = (now: number) => {
      resize()
      ptr.x += (ptr.tx - ptr.x) * 0.04
      ptr.y += (ptr.ty - ptr.y) * 0.04
      breath += ((breathRef?.current ?? 0) - breath) * 0.06
      gl.uniform2f(uRes, canvas.width, canvas.height)
      gl.uniform1f(uT, reduce ? 40 : (now - start) / 1000)
      gl.uniform2f(uPtr, ptr.x, ptr.y)
      gl.uniform1f(uBreath, breath)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }
    const loop = (now: number) => {
      draw(now)
      raf = requestAnimationFrame(loop)
    }
    const play = () => {
      if (running || reduce) return
      running = true
      raf = requestAnimationFrame(loop)
    }
    const stop = () => {
      running = false
      cancelAnimationFrame(raf)
    }
    const io = new IntersectionObserver(([e]) => {
      visible = Boolean(e?.isIntersecting)
      if (visible && !document.hidden) play()
      else stop()
    })
    io.observe(canvas)
    const onVis = () => (document.hidden || !visible ? stop() : play())
    document.addEventListener('visibilitychange', onVis)
    const onMove = (ev: PointerEvent) => {
      const r = canvas.getBoundingClientRect()
      ptr.tx = (ev.clientX - r.left) / r.width
      ptr.ty = 1 - (ev.clientY - r.top) / r.height
      if (reduce) draw(performance.now())
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    const onResize = () => draw(performance.now())
    window.addEventListener('resize', onResize)
    draw(performance.now())
    if (!reduce) play()

    return () => {
      stop()
      io.disconnect()
      document.removeEventListener('visibilitychange', onVis)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('resize', onResize)
      gl.getExtension('WEBGL_lose_context')?.loseContext()
    }
  }, [breathRef])

  return <canvas ref={canvasRef} className={`aura-shader ${className}`} aria-hidden="true" />
}
