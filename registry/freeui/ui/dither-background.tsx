"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

export interface DitherBackgroundProps extends React.ComponentProps<"div"> {
  /** CSS pixels per dither cell. Cells snap to whole device pixels, so they stay square and sharp. */
  pixelSize?: number
  /** How fast the field moves. 0 holds it still, as does a visitor's reduced-motion setting. */
  speed?: number
  /** Slow interfering waves, or drifting value noise. */
  pattern?: "waves" | "noise"
}

const BACKGROUND = "var(--background)"
/** A tint of the theme colour, light enough that foreground text stays readable on any dot. */
const DOTS = "color-mix(in srgb, var(--primary) 35%, var(--background))"
/** Shader time units per second at speed 1. */
const PACE = 0.25

/**
 * The first paint in CSS, and the fallback without WebGL: a dot in every other cell of every other
 * row, on the shader's grid. The shader draws exactly these cells at a quarter density, its average.
 */
function cssDither(pixelSize: number): React.CSSProperties {
  return {
    backgroundColor: BACKGROUND,
    backgroundImage: `conic-gradient(at ${pixelSize}px ${pixelSize}px, transparent 75%, ${DOTS} 0)`,
    backgroundSize: `${pixelSize * 2}px ${pixelSize * 2}px`,
  }
}

const VERTEX = `
attribute vec2 position;
void main() { gl_Position = vec4(position, 0.0, 1.0); }
`

const FRAGMENT = `
precision highp float;
uniform vec2 u_cells;
uniform float u_cell;
uniform float u_time;
uniform int u_pattern;
uniform vec3 u_background;
uniform vec3 u_dots;

// At most every other cell, so the field stays a texture and never fills in solid.
const float MAX_DENSITY = 0.5;

// An 8x8 Bayer matrix built from the 2x2 one, so neighbouring cells get far-apart thresholds.
float bayer2(vec2 cell) {
  vec2 a = mod(cell, 2.0);
  return mod(2.0 * a.x + 3.0 * a.y, 4.0) / 4.0;
}

float bayer8(vec2 cell) {
  return bayer2(cell) + bayer2(floor(cell / 2.0)) / 4.0 + bayer2(floor(cell / 4.0)) / 16.0;
}

float hash(vec2 p) {
  vec3 q = fract(p.xyx * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}

float valueNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
    f.y
  );
}

// Two plane waves, each bent by a slower one, and a ring from below the box.
float waves(vec2 p, float t) {
  float v = sin(p.x * 0.010 + sin(p.y * 0.007 + t * 0.4) * 1.5 + t * 0.5)
    + sin(p.y * 0.014 + sin(p.x * 0.006 - t * 0.3) * 1.3 - t * 0.6)
    + sin(length(p - vec2(240.0, 1100.0)) * 0.011 - t * 0.45);
  return v / 6.0 + 0.5;
}

// Three octaves of value noise. The finer two drift against the coarse one, so it changes as it moves.
float noise(vec2 p, float t) {
  vec2 q = p / 170.0 + vec2(0.18, 0.06) * t;
  float v = valueNoise(q) * 0.62
    + valueNoise(q * 2.07 + vec2(5.2 - t * 0.13, 1.3)) * 0.27
    + valueNoise(q * 4.13 + vec2(1.7, 9.2 + t * 0.1)) * 0.11;
  return smoothstep(0.18, 0.82, v);
}

void main() {
  // Cells count from the top left and the field is laid out in CSS pixels, so it keeps its place
  // and its scale whatever the box size or the cell size.
  vec2 cell = floor(vec2(gl_FragCoord.x, u_cells.y - gl_FragCoord.y));
  vec2 p = (cell + 0.5) * u_cell;
  float level = (u_pattern == 1 ? noise(p, u_time) : waves(p, u_time)) * MAX_DENSITY;
  float on = step(bayer8(cell) + 0.5 / 64.0, level);
  gl_FragColor = vec4(mix(u_background, u_dots, on), 1.0);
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
    cells: uniform("u_cells"),
    cell: uniform("u_cell"),
    time: uniform("u_time"),
    pattern: uniform("u_pattern"),
    background: uniform("u_background"),
    dots: uniform("u_dots"),
  }
}

type Settings = Required<Pick<DitherBackgroundProps, "pixelSize" | "speed" | "pattern">>

/**
 * Draws the field into a canvas it adds to `layer`. Returns null when WebGL is missing, so the CSS
 * dots on the layer stay. A new canvas per mount: a released context cannot be reused.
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
  // Wide-gamut screens show the CSS colours beyond sRGB, so the canvas draws and reads in P3 too.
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

  // One buffer pixel per cell, scaled up without smoothing, so every cell is a sharp square.
  canvas.className = "absolute top-0 left-0 opacity-0 data-ready:opacity-100"
  canvas.style.imageRendering = "pixelated"
  // Colours resolve on a hidden element inside the layer: the theme's variables apply there, and a
  // hidden element never runs a site's colour transitions, which would return the old colour.
  const probe = document.createElement("span")
  probe.style.display = "none"
  layer.append(canvas, probe)

  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)")
  const listeners = new AbortController()
  const { signal } = listeners
  let settings: Settings | null = null
  let onScreen = false
  let time = 0
  let last = 0
  let frame = 0

  const draw = () => {
    if (!uniforms || !settings) return
    gl.uniform1f(uniforms.time, time)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    if ("ready" in canvas.dataset) return
    // Fade over the CSS dots, shorter for reduced motion as in Reveal. An animation, not a
    // transition, so a page that turns transitions off while it switches theme still fades.
    canvas.dataset.ready = ""
    canvas.animate(
      { opacity: [0, 1] },
      { duration: reducedMotion.matches ? 200 : 600, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
    )
  }

  // One buffer pixel per cell, and the settings into the shader. A cell is a whole number of device
  // pixels, so it stays sharp at any pixel ratio or zoom. The canvas overhangs the layer by less
  // than a cell, and the layer clips it.
  const configure = () => {
    if (!uniforms || !settings) return
    const ratio = window.devicePixelRatio || 1
    const cell = Math.max(1, Math.round(settings.pixelSize * ratio)) / ratio
    const columns = Math.max(1, Math.ceil(layer.clientWidth / cell))
    const rows = Math.max(1, Math.ceil(layer.clientHeight / cell))
    canvas.width = columns
    canvas.height = rows
    canvas.style.width = `${columns * cell}px`
    canvas.style.height = `${rows * cell}px`
    gl.viewport(0, 0, columns, rows)
    gl.uniform2f(uniforms.cells, columns, rows)
    gl.uniform1f(uniforms.cell, cell)
    gl.uniform1i(uniforms.pattern, settings.pattern === "noise" ? 1 : 0)
  }

  // getComputedStyle resolves var() and color-mix(); one painted pixel turns that into RGB.
  const readColors = () => {
    if (!uniforms) return
    for (const [location, color] of [
      [uniforms.background, BACKGROUND],
      [uniforms.dots, DOTS],
    ] as const) {
      probe.style.color = color
      reader.clearRect(0, 0, 1, 1)
      reader.fillStyle = getComputedStyle(probe).color
      reader.fillRect(0, 0, 1, 1)
      const [r = 0, g = 0, b = 0] = reader.getImageData(0, 0, 1, 1).data
      gl.uniform3f(location, r / 255, g / 255, b / 255)
    }
  }

  const tick = (now: number) => {
    if (last && settings) time += (Math.min(now - last, 100) / 1000) * settings.speed * PACE
    last = now
    draw()
    frame = requestAnimationFrame(tick)
  }

  // The loop runs only while the field is on screen, the tab is visible and motion is wanted.
  const sync = () => {
    const animate =
      !!uniforms && onScreen && !document.hidden && !reducedMotion.matches && !!settings?.speed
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

  const refit = () => {
    configure()
    draw()
  }

  // Zoom, or a move to another screen, changes the pixel ratio without always resizing the layer.
  const watchPixelRatio = () =>
    matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`).addEventListener(
      "change",
      () => {
        refit()
        watchPixelRatio()
      },
      { once: true, signal }
    )
  watchPixelRatio()

  const resize = new ResizeObserver(refit)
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
      configure()
      recolor()
      sync()
    },
    { signal }
  )

  return {
    update(next: Settings) {
      settings = next
      configure()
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
 * A slowly moving field drawn with ordered (Bayer) dithering in two colours: dots in a tint of the
 * theme colour over the background, with your content on top. Each cell is `pixelSize` CSS pixels
 * and stays a sharp square. Server render and first paint show an even pattern of the same dots in
 * CSS, which stays if WebGL is missing. The field pauses off screen and in hidden tabs and holds
 * still for reduced motion.
 */
export function DitherBackground({
  pixelSize = 3,
  speed = 1,
  pattern = "waves",
  className,
  children,
  ...props
}: DitherBackgroundProps) {
  const layer = React.useRef<HTMLDivElement>(null)
  const renderer = React.useRef<ReturnType<typeof createRenderer>>(null)

  React.useEffect(() => {
    const instance = layer.current && createRenderer(layer.current)
    renderer.current = instance
    return () => instance?.destroy()
  }, [])

  React.useEffect(() => {
    renderer.current?.update({ pixelSize, speed, pattern })
  }, [pixelSize, speed, pattern])

  return (
    <div
      data-slot="dither-background"
      className={cn("relative isolate overflow-hidden", className)}
      {...props}
    >
      <div
        ref={layer}
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
        style={cssDither(pixelSize)}
      />
      {children}
    </div>
  )
}
