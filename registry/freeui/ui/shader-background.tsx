"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

type Values = Record<string, number | number[]>

export interface ShaderBackgroundProps extends React.ComponentProps<"div"> {
  /**
   * WebGL 1 GLSL that defines `vec3 paint(vec2 p)`: the colour at `p`, in CSS pixels from the top
   * left. It can read `u_size` (the box in CSS pixels), `u_time` (seconds, times `speed`),
   * `u_colors[COLORS]` (your colours) and `u_pixel` (CSS pixels per drawn pixel, for sharp edges),
   * and call `hash(vec2)` (random, 0 to 1) and `noise(vec2)` (smooth hills about one unit wide,
   * -1 to 1).
   */
  paint: string
  /** CSS colours for `u_colors`, such as `var(--primary)`. They follow the theme, without transparency. */
  colors: string[]
  /**
   * Numbers for uniforms that `paint` declares itself, by name: one for a float, an array for a
   * vector or an array of them. A function is called with `u_time` before each frame.
   */
  values?: Values | ((time: number) => Values)
  /** Seconds of `u_time` per second. 0 holds it still, as does a visitor's reduced-motion setting. */
  speed?: number
  /** Draws in squares of this many CSS pixels, snapped to whole device pixels so they stay sharp. */
  pixelSize?: number
  /** The first paint in CSS, which stays where WebGL is missing. */
  fallback?: React.CSSProperties
}

type Settings = Pick<ShaderBackgroundProps, "paint" | "colors" | "values" | "pixelSize"> & {
  speed: number
}

/** Drawn pixels per CSS pixel, at most. More would cost battery for little to see. */
const MAX_DPR = 2

const VERTEX = `
attribute vec2 position;
void main() { gl_Position = vec4(position, 0.0, 1.0); }
`

/** `paint` inside a whole fragment shader. Compile errors count lines from the top of `paint`. */
const fragmentShader = ({ paint, colors }: Settings) => `
precision highp float;
#define COLORS ${Math.max(1, colors.length)}
uniform vec2 u_size;
uniform float u_time;
uniform float u_pixel;
uniform float u_rows;
uniform vec3 u_colors[COLORS];

float hash(vec2 p) {
  vec3 q = fract(p.xyx * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}

// Simplex noise: each corner of a triangle tilts the value in its own random direction.
float noise(vec2 p) {
  vec2 corner = floor(p + (p.x + p.y) * 0.3660254);
  vec2 a = p - corner + (corner.x + corner.y) * 0.2113249;
  vec2 side = a.x > a.y ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec2 b = a - side + 0.2113249;
  vec2 c = a - 0.5773503;
  vec3 angle = 6.2831853 * vec3(hash(corner), hash(corner + side), hash(corner + 1.0));
  vec3 tilt = cos(angle) * vec3(a.x, b.x, c.x) + sin(angle) * vec3(a.y, b.y, c.y);
  vec3 near = max(0.5 - vec3(dot(a, a), dot(b, b), dot(c, c)), 0.0);
  near *= near;
  return 99.2 * dot(near * near, tilt);
}

#line 1
${paint}

void main() {
  gl_FragColor = vec4(paint(vec2(gl_FragCoord.x, u_rows - gl_FragCoord.y) * u_pixel), 1.0);
}
`

/** Compiles the shader. Returns a setter for each uniform it uses, or null if it does not compile. */
function compile(gl: WebGLRenderingContext, fragment: string) {
  const program = gl.createProgram()
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type)
    if (!shader) return null
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  gl.bindAttribLocation(program, 0, "position")
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    // React exports this in development only. `process.env` would need Node's types.
    if ("captureOwnerStack" in React && !gl.isContextLost()) {
      const shaders = gl.getAttachedShaders(program) ?? []
      const log = shaders.map((shader) => gl.getShaderInfoLog(shader)).join("")
      console.error(
        `Shader Background: paint does not compile.\n${log || gl.getProgramInfoLog(program)}`
      )
    }
    return null
  }
  gl.useProgram(program)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0)
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)

  const setters: Record<number, "uniform1fv" | "uniform2fv" | "uniform3fv" | "uniform4fv"> = {
    [gl.FLOAT]: "uniform1fv",
    [gl.FLOAT_VEC2]: "uniform2fv",
    [gl.FLOAT_VEC3]: "uniform3fv",
    [gl.FLOAT_VEC4]: "uniform4fv",
  }
  const uniforms = new Map<string, (value: number[]) => void>()
  const count: number = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS)
  for (let i = 0; i < count; i++) {
    const { name, type } = gl.getActiveUniform(program, i)!
    const setter = setters[type]
    const location = gl.getUniformLocation(program, name)
    if (setter) uniforms.set(name.replace("[0]", ""), (value) => gl[setter](location, value))
  }
  return uniforms
}

/**
 * Draws the shader into a canvas it adds to `layer`. Returns null when WebGL is missing, so the
 * fallback on the layer stays. A new canvas per mount: a released context cannot be reused.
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
  // Wide-gamut screens show CSS colours beyond sRGB, so the canvas draws and reads in P3 too.
  const wide = matchMedia("(color-gamut: p3)").matches && "drawingBufferColorSpace" in gl
  if (wide) gl.drawingBufferColorSpace = "display-p3"
  const reader = document.createElement("canvas").getContext("2d", {
    colorSpace: wide ? "display-p3" : "srgb",
    willReadFrequently: true,
  })
  if (!reader) return null

  canvas.className = "absolute top-0 left-0 opacity-0 data-ready:opacity-100"
  // Colours resolve on a hidden element inside the layer: the theme's variables apply there, and a
  // hidden element never runs a site's colour transitions, which would return the old colour.
  const probe = document.createElement("span")
  probe.style.display = "none"
  layer.append(canvas, probe)

  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)")
  const listeners = new AbortController()
  const { signal } = listeners
  let settings: Settings = { paint: "", colors: [], speed: 0 }
  let source = ""
  // Null while there is nothing to draw with: the shader does not compile, or the context is lost.
  let uniforms: ReturnType<typeof compile> = null
  let colors: number[] = []
  // The layer's size, and a drawn pixel's, in CSS pixels.
  let width = 0
  let height = 0
  let pixel = 1
  let fade: Animation | undefined
  let onScreen = false
  let time = 0
  let last = 0
  let frame = 0

  const draw = () => {
    if (!uniforms || !width || !height) return
    const values: Values = {
      u_size: [width, height],
      u_time: time,
      u_pixel: pixel,
      u_rows: canvas.height,
      u_colors: colors,
      ...(typeof settings.values === "function" ? settings.values(time) : settings.values),
    }
    for (const [name, value] of Object.entries(values)) uniforms.get(name)?.([value].flat())
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    if ("ready" in canvas.dataset) return
    // Fade over the fallback, shorter for reduced motion as in Reveal. An animation, not a
    // transition, so a page that turns transitions off while it switches theme still fades.
    canvas.dataset.ready = ""
    fade?.cancel()
    fade = canvas.animate(
      { opacity: [0, 1] },
      { duration: reducedMotion.matches ? 200 : 600, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
    )
  }

  const tick = (now: number) => {
    frame = requestAnimationFrame(tick)
    if (last) time += (Math.min(now - last, 100) / 1000) * settings.speed
    last = now
    draw()
  }

  // The loop runs only while the layer is on screen, the tab is visible and motion is wanted.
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

  // Brings the canvas in line with the settings, the theme, the layer's size and the pixel ratio.
  const refresh = () => {
    const wanted = fragmentShader(settings)
    if (source !== wanted) {
      source = wanted
      uniforms = compile(gl, source)
      if (!uniforms) delete canvas.dataset.ready
    }

    // getComputedStyle resolves var() and relative colours; one painted pixel turns that into RGB.
    colors = settings.colors.flatMap((color) => {
      probe.style.color = color
      reader.clearRect(0, 0, 1, 1)
      reader.fillStyle = getComputedStyle(probe).color
      reader.fillRect(0, 0, 1, 1)
      const [r = 0, g = 0, b = 0] = reader.getImageData(0, 0, 1, 1).data
      return [r / 255, g / 255, b / 255]
    })

    // A drawn pixel is one device pixel up to MAX_DPR, or a whole number of them with `pixelSize`,
    // so it stays sharp. The canvas overhangs the layer by less than one, and the layer clips it.
    const ratio = window.devicePixelRatio
    pixel = settings.pixelSize
      ? Math.max(1, Math.round(settings.pixelSize * ratio)) / ratio
      : 1 / Math.min(ratio, MAX_DPR)
    const fit = () => {
      const columns = Math.ceil(width / pixel)
      const rows = Math.ceil(height / pixel)
      if (canvas.width !== columns || canvas.height !== rows) {
        canvas.width = columns
        canvas.height = rows
      }
      return Math.max(columns / gl.drawingBufferWidth, rows / gl.drawingBufferHeight)
    }
    // A layer as long as a page can be more than the graphics card draws. It gets fewer pixels than
    // it asked for then, which would stretch the picture, so it asks for larger ones.
    const short = fit()
    if (short > 1 && Number.isFinite(short)) {
      pixel *= short
      fit()
    }
    canvas.style.width = `${canvas.width * pixel}px`
    canvas.style.height = `${canvas.height * pixel}px`
    canvas.style.imageRendering = settings.pixelSize ? "pixelated" : ""
    gl.viewport(0, 0, canvas.width, canvas.height)

    draw()
    sync()
  }

  // Zoom, or a move to another screen, changes the pixel ratio without always resizing the layer.
  const watchPixelRatio = () =>
    matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`).addEventListener(
      "change",
      () => {
        refresh()
        watchPixelRatio()
      },
      { once: true, signal }
    )
  watchPixelRatio()

  // Up to whole CSS pixels: a browser may snap the canvas to them, which would stretch the picture.
  const resize = new ResizeObserver((entries) => {
    const box = entries.at(-1)!.contentRect
    width = Math.ceil(box.width)
    height = Math.ceil(box.height)
    refresh()
  })
  const view = new IntersectionObserver((entries) => {
    onScreen = entries.at(-1)!.isIntersecting
    sync()
  })
  const theme = new MutationObserver(refresh)
  resize.observe(layer)
  view.observe(layer)
  theme.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class", "data-theme"],
  })

  document.addEventListener("visibilitychange", sync, { signal })
  reducedMotion.addEventListener("change", sync, { signal })
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", refresh, { signal })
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
      source = ""
      refresh()
    },
    { signal }
  )

  return {
    update(next: Settings) {
      settings = next
      refresh()
    },
    destroy() {
      listeners.abort()
      resize.disconnect()
      view.disconnect()
      theme.disconnect()
      cancelAnimationFrame(frame)
      // Until its fade is cancelled, Safari keeps the canvas and its context in memory.
      fade?.cancel()
      gl.getExtension("WEBGL_lose_context")?.loseContext()
      canvas.remove()
      probe.remove()
    },
  }
}

/**
 * A background drawn by one GLSL function you write, in your theme's colours, with your content on
 * top. Server render and first paint show `fallback`, which stays if WebGL is missing. The picture
 * follows the theme, is drawn at up to two dots a CSS pixel, pauses off screen and in hidden tabs and
 * holds still for reduced motion.
 */
export function ShaderBackground({
  paint,
  colors,
  values,
  speed = 1,
  pixelSize,
  fallback,
  className,
  children,
  ...props
}: ShaderBackgroundProps) {
  const layer = React.useRef<HTMLDivElement>(null)
  const renderer = React.useRef<ReturnType<typeof createRenderer>>(null)

  React.useEffect(() => {
    const instance = layer.current && createRenderer(layer.current)
    renderer.current = instance
    return () => instance?.destroy()
  }, [])

  // After every render, since `values` may be a new function: the renderer skips what is unchanged.
  React.useEffect(() => {
    renderer.current?.update({ paint, colors, values, speed, pixelSize })
  })

  return (
    <div
      data-slot="shader-background"
      className={cn("relative isolate overflow-hidden", className)}
      {...props}
    >
      <div
        ref={layer}
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
        style={fallback}
      />
      {children}
    </div>
  )
}
