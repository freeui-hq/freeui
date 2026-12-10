"use client"

import * as React from "react"

import { ShaderBackground } from "@/registry/freeui/ui/shader-background"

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

const PAINT = `
uniform vec2 u_glows[4];
uniform float u_grain;

vec3 paint(vec2 p) {
  vec2 uv = p / u_size;
  // Two slow waves bend the space, so the glows flow rather than slide.
  uv += 0.06 * vec2(sin(uv.y * 4.0 + u_time * 0.4), sin(uv.x * 3.2 - u_time * 0.33));
  uv += 0.03 * vec2(sin(uv.y * 7.1 - u_time * 0.27 + 2.0), sin(uv.x * 6.3 + u_time * 0.45 + 1.0));
  vec3 color = u_colors[0];
  for (int i = COLORS - 1; i > 0; i--) {
    vec2 center = u_glows[i - 1];
    float farthestCorner = length(max(center, 1.0 - center) * u_size);
    float fade = 1.0 - length((uv - center) * u_size) / (farthestCorner / 2.0);
    color = mix(color, u_colors[i], smoothstep(0.0, 1.0, fade));
  }
  return color + (hash(gl_FragCoord.xy) - 0.5) * u_grain;
}
`

/**
 * A slow, flowing gradient of soft colour glows, drawn by a small WebGL shader, with your content
 * on top. Server render and first paint show the same colours as a CSS gradient, which stays if
 * WebGL is missing. The flow pauses off screen and in hidden tabs and holds still for reduced
 * motion.
 */
export function MeshGradient({ colors, speed = 1, grain = true, ...props }: MeshGradientProps) {
  const palette = (colors?.length ? colors : DEFAULT_COLORS).slice(0, 5)
  return (
    <ShaderBackground
      data-slot="mesh-gradient"
      paint={PAINT}
      colors={palette}
      values={(time) => ({
        u_glows: GLOWS.flatMap((glow) => glowCenter(glow, time)),
        u_grain: grain ? GRAIN : DITHER,
      })}
      speed={speed * PACE}
      fallback={cssGradient(palette)}
      {...props}
    />
  )
}
