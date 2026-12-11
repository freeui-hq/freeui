"use client"

import * as React from "react"

import { ShaderBackground } from "@/registry/freeui/ui/shader-background"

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

const PAINT = `
uniform float u_noise;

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
float clouds(vec2 p, float t) {
  vec2 q = p / 170.0 + vec2(0.18, 0.06) * t;
  float v = valueNoise(q) * 0.62
    + valueNoise(q * 2.07 + vec2(5.2 - t * 0.13, 1.3)) * 0.27
    + valueNoise(q * 4.13 + vec2(1.7, 9.2 + t * 0.1)) * 0.11;
  return smoothstep(0.18, 0.82, v);
}

// Cells count from the top left and the field is laid out in CSS pixels, so it keeps its place and
// its scale whatever the box size or the cell size.
vec3 paint(vec2 p) {
  vec2 cell = floor(p / u_pixel);
  float level = (u_noise > 0.5 ? clouds(p, u_time) : waves(p, u_time)) * MAX_DENSITY;
  float on = step(bayer8(cell) + 0.5 / 64.0, level);
  return mix(u_colors[0], u_colors[1], on);
}
`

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
  ...props
}: DitherBackgroundProps) {
  return (
    <ShaderBackground
      data-slot="dither-background"
      paint={PAINT}
      colors={[BACKGROUND, DOTS]}
      values={{ u_noise: pattern === "noise" ? 1 : 0 }}
      speed={speed * PACE}
      pixelSize={pixelSize}
      fallback={cssDither(pixelSize)}
      {...props}
    />
  )
}
