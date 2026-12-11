"use client"

import * as React from "react"

import { ShaderBackground } from "@/registry/freeui/ui/shader-background"

export interface ContourBackgroundProps extends React.ComponentProps<"div"> {
  /** CSS pixels between lines, about: steep ground draws them closer, flat ground further apart. */
  spacing?: number
  /** How fast the land drifts. 0 holds it still, as does a visitor's reduced-motion setting. */
  speed?: number
  /** CSS pixels across a line. Every fifth line is a third wider. */
  lineWidth?: number
}

const BACKGROUND = "var(--background)"
/**
 * A tint of the theme colour that foreground text reads on. It starts from a middle lightness, or
 * a near-black or near-white theme would draw much harsher lines than a blue one.
 */
const tint = (share: number) =>
  `color-mix(in srgb, oklch(from var(--primary) 0.55 c h) ${share}%, var(--background))`
/** How strong the tint is in a line, and in every fifth line. */
const LINE = 38
const FIFTH = 62

/** The highest point of the land, as fractions of the box from its top left. */
const PEAK = [0.76, 0.3]
/** Seconds the hills take to rise out of the first paint's rings. */
const RISE = 3

/** The first frame in CSS: the land before its hills rise is a cone, so its lines are rings. */
function cssRings(spacing: number, lineWidth: number): React.CSSProperties {
  const center = PEAK.map((at) => `${at * 100}%`).join(" ")
  const rings = (share: number, every: number, width: number) => {
    const [inner, outer] = [(width - 1) / 2, (width + 1) / 2]
    // Light makes the lines fainter on one side of the land. Rings draw the average.
    const color = tint(Math.round(share * 0.68))
    return `repeating-radial-gradient(circle at ${center}, transparent ${outer}px ${every - outer}px, ${color} ${every - inner}px ${every + inner}px, transparent ${every + outer}px)`
  }
  return {
    backgroundColor: BACKGROUND,
    backgroundImage: [
      rings(FIFTH, spacing * 5, lineWidth * 1.35),
      rings(LINE, spacing, lineWidth),
    ].join(", "),
  }
}

const PAINT = `
uniform vec2 u_peak;
uniform float u_rise;
uniform float u_spacing;
uniform float u_line;

// The height of the land, counted in lines: a wide cone, and hills that drift over its slopes.
float land(vec2 p) {
  vec2 q = p / 480.0;
  q += 0.14 * sin(q.yx * 2.6 + u_time * vec2(0.05, -0.04) + vec2(0.4, 2.1));
  float hills = noise(q + u_time * vec2(0.012, 0.005));
  hills += 0.36 * noise(mat2(0.8, 0.6, -0.6, 0.8) * q * 2.1 - u_time * vec2(0.006, 0.014) + 11.0);
  vec2 peak = p - u_peak * u_size;
  return (120.0 * u_rise * hills - sqrt(dot(peak, peak) + 256.0 * u_rise)) / u_spacing;
}

vec3 paint(vec2 p) {
  float height = land(p);
  float line = floor(height + 0.5);
  float off = abs(height - line);
  // Most points are too far from any line to show one, however steep the land is there.
  if (off * u_spacing > 3.0 * (0.7 * u_line + u_pixel)) return u_colors[0];

  // How many drawn pixels away the line is.
  vec2 uphill = vec2(land(p + vec2(u_pixel, 0.0)), land(p + vec2(0.0, u_pixel))) - height;
  float slope = max(length(uphill), 1e-6);
  float fifth = step(mod(line + 0.5, 5.0), 1.0);
  float width = u_line * (1.0 + 0.35 * fifth) / u_pixel;
  float ink = clamp(0.5 + 0.5 * width - off / slope, 0.0, 1.0);

  // Light from the top left, as on a relief map. Dark lines are faint where the land faces it, and
  // the pale lines of a dark theme where the land turns away.
  float facing = dot(uphill / slope, vec2(0.707));
  float dark = sign(dot(u_colors[0] - u_colors[1], vec3(1.0)));
  ink *= 0.68 - 0.32 * facing * dark;

  return mix(u_colors[0], mix(u_colors[1], u_colors[2], fifth), ink);
}
`

/**
 * Contour lines of a land that drifts slowly, as on a survey map, in a tint of the theme colour
 * over the background, with your content on top. Every fifth line is stronger. Server render and
 * first paint show the same lines as rings in CSS, and the hills rise out of them. The rings stay
 * if WebGL is missing. The land pauses off screen and in hidden tabs and holds still for reduced
 * motion.
 */
export function ContourBackground({
  spacing = 26,
  speed = 1,
  lineWidth = 1,
  ...props
}: ContourBackgroundProps) {
  const risen = React.useRef(false)

  function values(time: number) {
    // Land that holds still has no rise to show.
    risen.current ||=
      !speed || time / speed >= RISE || matchMedia("(prefers-reduced-motion: reduce)").matches
    const rise = risen.current ? 1 : time / speed / RISE
    return {
      u_peak: PEAK,
      u_rise: rise * rise * (3 - 2 * rise),
      u_spacing: spacing,
      u_line: lineWidth,
    }
  }

  return (
    <ShaderBackground
      data-slot="contour-background"
      paint={PAINT}
      colors={[BACKGROUND, tint(LINE), tint(FIFTH)]}
      values={values}
      speed={speed}
      fallback={cssRings(spacing, lineWidth)}
      {...props}
    />
  )
}
