"use client"

import * as React from "react"

import { ShaderBackground } from "@/registry/freeui/ui/shader-background"

export interface SilkBackgroundProps extends React.ComponentProps<"div"> {
  /**
   * CSS colours for the cloth, its sheen and its shadow. A shadow left out is a darker cloth.
   * Defaults take the hue of --primary, at lightnesses that text-primary-foreground reads on.
   */
  colors?: [cloth: string, sheen: string, shadow?: string]
  /** How fast the cloth moves. 0 holds it still, as does a visitor's reduced-motion setting. */
  speed?: number
  /** The size of the folds. 2 is twice as large. */
  scale?: number
}

/**
 * The hue of --primary at a lightness its text reads on: `deep` under light text, `pale` under
 * dark. What one of the mixed colours leaves out as `none`, color-mix takes from the other. The
 * darker a colour the less chroma a screen can show, and an orange with too much turns red.
 */
const silk = (deep: number, pale: number, chroma: number) =>
  `color-mix(in oklch, oklch(from var(--primary-foreground) clamp(${deep}, (0.75 - l) * 9, ${pale}) none none), oklch(from var(--primary) none calc(c * min(${chroma}, max(${deep} / l, (l - 0.73) * 20))) h))`

/** The cloth, its sheen and its shadow. */
const DEFAULT_COLORS: [string, string, string] = [
  silk(0.4, 0.9, 0.9),
  silk(0.51, 0.99, 1),
  silk(0.1, 0.8, 0.6),
]

/** CSS pixels from one fold to the next, at scale 1. */
const FOLD = 256
/** The folds are arcs round this point, in folds from the box's top left. */
const CENTER = [-2.25, -2]
/** Seconds the draught takes to bend the first paint's arcs. */
const STIR = 4

/** The light on a fold in CSS: how far into it, and the percentages of shadow and sheen there. */
const LIGHT = [
  [0, 54, 7],
  [0.1, 19, 36],
  [0.2, 8, 58],
  [0.3, 7, 44],
  [0.42, 15, 13],
  [0.6, 32, 0],
  [0.8, 48, 0],
  [1, 92, 0],
] as const

/** The first frame in CSS: folds no draught has bent yet are arcs. */
function cssFolds([cloth, sheen, shadow]: string[], fold: number): React.CSSProperties {
  const center = CENTER.map((at) => `${at * fold}px`).join(" ")
  const stops = LIGHT.map(([at, dark, shine]) => {
    const shaded = `color-mix(in srgb, var(--fui-shadow) ${dark}%, var(--fui-cloth))`
    return `color-mix(in srgb, var(--fui-sheen) ${shine}%, ${shaded}) ${at * fold}px`
  })
  return {
    "--fui-cloth": cloth,
    "--fui-sheen": sheen,
    "--fui-shadow": shadow,
    backgroundImage: `repeating-radial-gradient(circle at ${center}, ${stops.join(", ")})`,
  } as React.CSSProperties
}

const PAINT = `
uniform vec2 u_center;
uniform float u_fold;
uniform float u_draught;

float bump(float x, float width) {
  x /= width;
  return exp(-x * x);
}

vec3 paint(vec2 p) {
  vec3 cloth = u_colors[0];
  vec3 sheen = u_colors[1];
  vec3 shadow = u_colors[2];
  vec2 q = p / u_fold;
  float across = distance(q, u_center) - u_time * 0.01;
  float along = dot(q, vec2(0.46, -0.65));

  // Each fold lies over the one before it, as roof tiles do. From the top down, the first that
  // covers this point is the one we see, and those above it drop their shadow here.
  float fold = floor(across) + 2.0;
  float into = 0.0;
  float dark = 0.0;
  for (int i = 0; i < 3; i++) {
    fold -= 1.0;
    float bend = 0.2 * sin(along * (0.75 + 0.11 * mod(fold, 3.0)) + fold * 1.7 + u_time * 0.2)
      + 0.12 * sin(along * 1.7 - fold * 2.3 - u_time * 0.13);
    into = across - fold - u_draught * bend;
    if (into > 0.0) break;
    dark = max(dark, 0.7 * exp(7.0 * into));
  }
  // From 0 at the near edge of the fold to about 1 under the next.
  float t = into / (1.15 + u_draught * 0.25 * sin(fold * 2.1 + along * 0.5));

  // Light falls on the near edge, dies away further in and bounces back a little off the next fold.
  float bounce = (0.3 + 0.3 * u_draught * sin(along * 1.1 - fold * 2.7)) * bump(t - 0.68, 0.12);
  float threads = noise(vec2(t * 40.0, along * 0.6 + fold * 5.0));
  float shine = 0.6 + u_draught * (0.4 * sin(along * 0.8 + fold * 1.9) + 0.1 * threads);
  vec3 color = mix(cloth, shadow, smoothstep(0.1, 1.25, t) * (1.0 - bounce));
  color = mix(color, sheen, clamp(shine, 0.0, 1.0) * bump(t - 0.18, 0.15));
  color = mix(color, shadow, max(dark, 0.5 * exp(-16.0 * t)));
  color = mix(shadow, color, smoothstep(0.0, 2.0 * u_pixel / u_fold, into));

  // A trace of noise breaks up 8-bit banding.
  return color + (hash(gl_FragCoord.xy) - 0.5) * 0.012;
}
`

/**
 * Folds of silk in a slow draught, lit from the top left, in the theme colour, with your content
 * on top in text-primary-foreground. Server render and first paint show the same folds as a CSS
 * gradient, and the draught bends them. The gradient stays if WebGL is missing. The cloth pauses
 * off screen and in hidden tabs and holds still for reduced motion.
 */
export function SilkBackground({
  colors: [cloth, sheen, shadow] = DEFAULT_COLORS,
  speed = 1,
  scale = 1,
  ...props
}: SilkBackgroundProps) {
  const palette = [cloth, sheen, shadow ?? `oklch(from ${cloth} calc(l * 0.4) calc(c * 0.7) h)`]
  const fold = FOLD * scale
  const stirred = React.useRef(false)

  function values(time: number) {
    // Cloth that holds still has no draught to wait for.
    stirred.current ||=
      !speed || time / speed >= STIR || matchMedia("(prefers-reduced-motion: reduce)").matches
    const draught = stirred.current ? 1 : time / speed / STIR
    return {
      u_center: CENTER,
      u_fold: fold,
      u_draught: draught * draught * (3 - 2 * draught),
    }
  }

  return (
    <ShaderBackground
      data-slot="silk-background"
      paint={PAINT}
      colors={palette}
      values={values}
      speed={speed}
      fallback={cssFolds(palette, fold)}
      {...props}
    />
  )
}
