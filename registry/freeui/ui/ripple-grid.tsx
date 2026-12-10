"use client"

import * as React from "react"

import { ShaderBackground } from "@/registry/freeui/ui/shader-background"

export interface RippleGridProps extends React.ComponentProps<"div"> {
  /** CSS pixels from one dot to the next. */
  gap?: number
  /** CSS pixels across a dot at rest. Dots grow to three times this as a ring lifts them. */
  dotSize?: number
  /** How high the rings lift the dots, from 0 (a still grid) to 1. */
  strength?: number
}

const BACKGROUND = "var(--background)"
const DOT = "color-mix(in srgb, var(--foreground) 16%, var(--background))"
/** The theme colour at a middle lightness, so foreground text reads on it in any theme. */
const LIFTED = "color-mix(in srgb, oklch(from var(--primary) 0.58 c h) 88%, var(--background))"

/** How far a ring spreads, in CSS pixels, how many seconds that takes and how high it lifts dots. */
const PRESS = { reach: 640, life: 1.6, height: 1 }
const WAKE = { reach: 80, life: 0.8, height: 0.4 }
/** CSS pixels a pointer travels from one ring of its wake to the next. */
const STRIDE = 28
/** Rings at a time. The oldest, almost flat by then, gives way to the newest. */
const RINGS = 24

type Ring = typeof PRESS & {
  x: number
  y: number
  /** The shader's clock at the first frame that draws it. */
  born?: number
}

/** The grid at rest, in CSS: what the shader draws when nothing moves. */
function cssDots(gap: number, dotSize: number): React.CSSProperties {
  const radius = dotSize / 2
  return {
    backgroundColor: BACKGROUND,
    backgroundImage: `radial-gradient(circle, ${DOT} ${radius - 0.5}px, transparent ${radius + 0.5}px)`,
    backgroundSize: `${gap}px ${gap}px`,
  }
}

const PAINT = `
uniform vec4 u_rings[${RINGS}]; // x, y, radius, height
uniform float u_gap;
uniform float u_dot;

vec3 paint(vec2 p) {
  vec2 home = (floor(p / u_gap) + 0.5) * u_gap;
  // Most points are out of reach of any dot, however high a ring lifts it.
  if (distance(p, home) > 0.22 * u_gap + 1.5 * u_dot + u_pixel) return u_colors[0];

  float lift = 0.0;
  vec2 push = vec2(0.0);
  for (int i = 0; i < ${RINGS}; i++) {
    vec4 ring = u_rings[i];
    if (ring.w == 0.0) break;
    vec2 away = home - ring.xy;
    float far = length(away);
    // Ahead of the ring dots rise at once. Behind it they settle slowly.
    float ahead = (far - ring.z) / 30.0;
    float height = ring.w * (1.0 - smoothstep(0.0, 1.2, ahead)) * exp(0.5 * min(ahead, 0.0));
    if (height > lift) {
      lift = height;
      push = height * away / max(far, 1.0);
    }
  }
  vec2 at = home + 0.22 * u_gap * push;
  float radius = min(u_dot * (0.5 + lift), 0.28 * u_gap);
  float ink = clamp(0.5 + (radius - distance(p, at)) / u_pixel, 0.0, 1.0);
  vec3 color = mix(u_colors[1], u_colors[2], smoothstep(0.0, 0.6, lift));
  return mix(u_colors[0], color, ink);
}
`

/**
 * A still grid of small dots that answers the visitor: the pointer leaves a faint wake and a press
 * sends out a ring, which lift the dots as they pass. Your content goes on top and works as usual.
 * Server render and first paint show the grid in CSS, which stays if WebGL is missing. Nothing
 * runs while the grid is at rest, and reduced motion keeps it there.
 */
export function RippleGrid({
  gap = 20,
  dotSize = 2,
  strength = 1,
  onPointerDown,
  onPointerMove,
  ...props
}: RippleGridProps) {
  const rings = React.useRef<Ring[]>([])
  const [moving, setMoving] = React.useState(false)

  function startRing(kind: typeof PRESS, event: React.PointerEvent<HTMLDivElement>) {
    // With reduced motion the clock stands still, so a ring would never fade.
    if (!strength || matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const box = event.currentTarget.getBoundingClientRect()
    const x = event.clientX - box.left
    const y = event.clientY - box.top
    const last = rings.current.at(-1)
    if (kind === WAKE && last && Math.hypot(x - last.x, y - last.y) < STRIDE) return
    rings.current = [...rings.current, { ...kind, x, y }].slice(-RINGS)
    setMoving(true)
  }

  function values(time: number) {
    rings.current = rings.current.filter((ring) => time - (ring.born ??= time) < ring.life)
    if (!rings.current.length) setMoving(false)
    return {
      u_gap: gap,
      u_dot: dotSize,
      u_rings: Array.from({ length: RINGS }, (_, i) => {
        const ring = rings.current[i]
        if (!ring) return [0, 0, 0, 0]
        const left = 1 - (time - ring.born!) / ring.life
        return [
          ring.x,
          ring.y,
          ring.reach * (1 - left * left),
          ring.height * left * (2 - left) * strength,
        ]
      }).flat(),
    }
  }

  return (
    <ShaderBackground
      data-slot="ripple-grid"
      paint={PAINT}
      colors={[BACKGROUND, DOT, LIFTED]}
      values={values}
      speed={moving ? 1 : 0}
      fallback={cssDots(gap, dotSize)}
      onPointerDown={(event) => {
        onPointerDown?.(event)
        startRing(PRESS, event)
      }}
      onPointerMove={(event) => {
        onPointerMove?.(event)
        if (event.pointerType !== "touch") startRing(WAKE, event)
      }}
      {...props}
    />
  )
}
