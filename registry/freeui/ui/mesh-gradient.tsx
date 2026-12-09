"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

export interface MeshGradientProps extends React.ComponentProps<"div"> {
  /**
   * Two to five CSS colours. The first fills the box and the rest glow over it. Defaults derive
   * from the theme's --accent and --primary.
   */
  colors?: string[]
  /** How fast the colours flow. 0 holds them still, as does a visitor's reduced-motion setting. */
  speed?: number
  /** A subtle film grain over the colours. */
  grain?: boolean
}

const DEFAULT_COLORS = [
  "var(--accent)",
  "var(--primary)",
  "oklch(from var(--primary) calc(l + 0.06) c calc(h + 40))",
  "oklch(from var(--primary) calc(l + 0.16) calc(c * 0.8) calc(h - 45))",
  "oklch(from var(--primary) calc(l - 0.12) calc(c * 0.9) calc(h + 15))",
]

type Glow = { x: number; y: number; reach: number; pace: [number, number]; phase: [number, number] }

/**
 * Where the second to fifth colours glow from, as fractions of the box from its top left, and how
 * each one circles that point at its own pace. The CSS gradient and the shader both read this.
 */
const GLOWS: Glow[] = [
  { x: 0.84, y: 0.78, reach: 0.18, pace: [0.23, 0.29], phase: [2.1, 2.73] },
  { x: 0.78, y: 0.18, reach: 0.15, pace: [0.37, 0.21], phase: [4.2, 5.46] },
  { x: 0.22, y: 0.84, reach: 0.17, pace: [0.26, 0.33], phase: [1.3, 1.69] },
  { x: 0.5, y: 0.5, reach: 0.2, pace: [0.19, 0.24], phase: [3.4, 4.42] },
]

/** Shader time units per second at speed 1. */
const PACE = 0.25
const GRAIN = 0.045
/** Without grain, a trace of noise still breaks up 8-bit banding. */
const DITHER = 1.5 / 255
/** Device pixels per CSS pixel, at most. The gradient is soft, so more would only cost battery. */
const MAX_DPR = 2

const glowCenter = (glow: Glow, time: number): [number, number] => [
  glow.x + glow.reach * Math.sin(time * glow.pace[0] + glow.phase[0]),
  glow.y + glow.reach * Math.cos(time * glow.pace[1] + glow.phase[1]),
]

/** The shader's smoothstep fade at five points, from the glow's centre to its edge. */
const FADE = [1, 0.84, 0.5, 0.16, 0]

/** The first frame in CSS: each glow fades out halfway to the farthest corner, as in the shader. */
function cssGradient([base, ...glows]: string[]): React.CSSProperties {
  return {
    backgroundColor: base,
    backgroundImage: glows
      .map((color, i) => {
        const [x, y] = glowCenter(GLOWS[i]!, 0).map((n) => (n * 100).toFixed(2))
        const stops = FADE.map(
          (alpha, step) =>
            `color-mix(in srgb, ${color} ${alpha * 100}%, transparent) ${step * 12.5}%`
        )
        return `radial-gradient(circle farthest-corner at ${x}% ${y}%, ${stops.join(", ")})`
      })
      .join(", "),
  }
}

const VERTEX = `
attribute vec2 position;
void main() { gl_Position = vec4(position, 0.0, 1.0); }
`

const FRAGMENT = `
precision highp float;
uniform vec2 u_size;
uniform float u_time;
uniform int u_count;
uniform vec3 u_colors[5];
uniform vec3 u_glows[4];
uniform float u_grain;

float noise(vec2 p) {
  vec3 q = fract(p.xyx * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}

void main() {
  vec2 uv = vec2(gl_FragCoord.x, u_size.y - gl_FragCoord.y) / u_size;
  // Two slow waves bend the space, so the glows flow rather than slide.
  uv += 0.06 * vec2(sin(uv.y * 4.0 + u_time * 0.4), sin(uv.x * 3.2 - u_time * 0.33));
  uv += 0.03 * vec2(sin(uv.y * 7.1 - u_time * 0.27 + 2.0), sin(uv.x * 6.3 + u_time * 0.45 + 1.0));
  vec3 color = u_colors[0];
  for (int i = 3; i >= 0; i--) {
    if (i + 1 >= u_count) continue;
    float fade = 1.0 - length((uv - u_glows[i].xy) * u_size) / u_glows[i].z;
    color = mix(color, u_colors[i + 1], smoothstep(0.0, 1.0, fade));
  }
  gl_FragColor = vec4(color + (noise(gl_FragCoord.xy) - 0.5) * u_grain, 1.0);
}
`

function compile(gl: WebGLRenderingContext) {
  const program = gl.createProgram()
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type)
    if (!shader) return null
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  gl.bindAttribLocation(program, 0, "position")
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null
  gl.useProgram(program)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0)
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
  const uniform = (name: string) => gl.getUniformLocation(program, name)
  return {
    size: uniform("u_size"),
    time: uniform("u_time"),
    count: uniform("u_count"),
    colors: uniform("u_colors"),
    glows: uniform("u_glows"),
    grain: uniform("u_grain"),
  }
}

type Settings = { colors: string[]; speed: number; grain: boolean }

/**
 * Draws the gradient into a canvas it adds to `layer`. Returns null when WebGL is missing, so the
 * CSS gradient on the layer stays. A new canvas per mount: a released context cannot be reused.
 */
function createRenderer(layer: HTMLElement) {
  const canvas = document.createElement("canvas")
  const gl = canvas.getContext("webgl", {
    alpha: false,
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: "low-power",
  })
  if (!gl) return null
  // Wide-gamut screens show the CSS gradient beyond sRGB, so the canvas draws and reads in P3 too.
  const wide = matchMedia("(color-gamut: p3)").matches && "drawingBufferColorSpace" in gl
  if (wide) gl.drawingBufferColorSpace = "display-p3"
  const reader = document.createElement("canvas").getContext("2d", {
    colorSpace: wide ? "display-p3" : "srgb",
    willReadFrequently: true,
  })
  let uniforms = compile(gl)
  if (!reader || !uniforms) {
    gl.getExtension("WEBGL_lose_context")?.loseContext()
    return null
  }

  canvas.className = "absolute inset-0 size-full opacity-0 data-ready:opacity-100"
  // Colours resolve on a hidden element inside the layer: the theme's variables apply there, and a
  // hidden element never runs a site's colour transitions, which would return the old colour.
  const probe = document.createElement("span")
  probe.style.display = "none"
  layer.append(canvas, probe)

  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)")
  const listeners = new AbortController()
  const glows = new Float32Array(GLOWS.length * 3)
  let settings: Settings = { colors: [], speed: 0, grain: false }
  let sized = false
  let onScreen = false
  let time = 0
  let last = 0
  let frame = 0

  const draw = () => {
    if (!uniforms || !sized || !settings.colors.length) return
    const { width, height } = canvas
    GLOWS.forEach((glow, i) => {
      const [x, y] = glowCenter(glow, time)
      const farthestCorner = Math.hypot(Math.max(x, 1 - x) * width, Math.max(y, 1 - y) * height)
      glows.set([x, y, farthestCorner / 2], i * 3)
    })
    gl.uniform1f(uniforms.time, time)
    gl.uniform3fv(uniforms.glows, glows)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    if ("ready" in canvas.dataset) return
    // Fade over the matching CSS gradient, shorter for reduced motion as in Reveal. An animation,
    // not a transition, so a page that turns transitions off while it switches theme still fades.
    canvas.dataset.ready = ""
    canvas.animate(
      { opacity: [0, 1] },
      { duration: reducedMotion.matches ? 200 : 600, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
    )
  }

  const fit = () => {
    if (!uniforms) return
    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.uniform2f(uniforms.size, canvas.width, canvas.height)
  }

  // getComputedStyle resolves var() and relative colours; one painted pixel turns that into RGB.
  const readColors = () => {
    if (!uniforms) return
    const values = new Float32Array(15)
    settings.colors.forEach((color, i) => {
      probe.style.color = color
      reader.clearRect(0, 0, 1, 1)
      reader.fillStyle = getComputedStyle(probe).color
      reader.fillRect(0, 0, 1, 1)
      const [r = 0, g = 0, b = 0] = reader.getImageData(0, 0, 1, 1).data
      values.set([r / 255, g / 255, b / 255], i * 3)
    })
    gl.uniform3fv(uniforms.colors, values)
    gl.uniform1i(uniforms.count, settings.colors.length)
    gl.uniform1f(uniforms.grain, settings.grain ? GRAIN : DITHER)
  }

  const tick = (now: number) => {
    if (last) time += (Math.min(now - last, 100) / 1000) * settings.speed * PACE
    last = now
    draw()
    frame = requestAnimationFrame(tick)
  }

  // The loop runs only while the gradient is on screen, the tab is visible and motion is wanted.
  const sync = () => {
    const animate =
      !!uniforms && onScreen && !document.hidden && !reducedMotion.matches && settings.speed !== 0
    if (animate && !frame) frame = requestAnimationFrame(tick)
    if (!animate && frame) {
      cancelAnimationFrame(frame)
      frame = 0
      last = 0
    }
  }

  const recolor = () => {
    readColors()
    draw()
  }

  const resize = new ResizeObserver(() => {
    const scale = Math.min(window.devicePixelRatio || 1, MAX_DPR)
    canvas.width = Math.max(1, Math.round(layer.clientWidth * scale))
    canvas.height = Math.max(1, Math.round(layer.clientHeight * scale))
    sized = true
    fit()
    draw()
  })
  const view = new IntersectionObserver((entries) => {
    onScreen = entries.at(-1)?.isIntersecting ?? false
    sync()
  })
  const theme = new MutationObserver(recolor)
  resize.observe(layer)
  view.observe(layer)
  theme.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class", "data-theme"],
  })

  const { signal } = listeners
  document.addEventListener("visibilitychange", sync, { signal })
  reducedMotion.addEventListener("change", sync, { signal })
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", recolor, { signal })
  canvas.addEventListener(
    "webglcontextlost",
    (event) => {
      event.preventDefault()
      uniforms = null
      delete canvas.dataset.ready
      sync()
    },
    { signal }
  )
  canvas.addEventListener(
    "webglcontextrestored",
    () => {
      uniforms = compile(gl)
      fit()
      recolor()
      sync()
    },
    { signal }
  )

  return {
    update(next: Settings) {
      settings = next
      recolor()
      sync()
    },
    destroy() {
      listeners.abort()
      resize.disconnect()
      view.disconnect()
      theme.disconnect()
      cancelAnimationFrame(frame)
      gl.getExtension("WEBGL_lose_context")?.loseContext()
      canvas.remove()
      probe.remove()
    },
  }
}

/**
 * A slow, flowing gradient of soft colour glows, drawn by a small WebGL shader, with your content
 * on top. Server render and first paint show the same colours as a CSS gradient, which stays if
 * WebGL is missing. The flow pauses off screen and in hidden tabs and holds still for reduced
 * motion.
 */
export function MeshGradient({
  colors,
  speed = 1,
  grain = true,
  className,
  children,
  ...props
}: MeshGradientProps) {
  const layer = React.useRef<HTMLDivElement>(null)
  const renderer = React.useRef<ReturnType<typeof createRenderer>>(null)
  const palette = (colors?.length ? colors : DEFAULT_COLORS).slice(0, 5)
  const paletteKey = palette.join("\n")

  React.useEffect(() => {
    const instance = layer.current && createRenderer(layer.current)
    renderer.current = instance
    return () => instance?.destroy()
  }, [])

  React.useEffect(() => {
    renderer.current?.update({ colors: paletteKey.split("\n"), speed, grain })
  }, [paletteKey, speed, grain])

  return (
    <div
      data-slot="mesh-gradient"
      className={cn("relative isolate overflow-hidden", className)}
      {...props}
    >
      <div
        ref={layer}
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10"
        style={cssGradient(palette)}
      />
      {children}
    </div>
  )
}
