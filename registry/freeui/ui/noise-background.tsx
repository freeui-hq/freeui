import * as React from "react"

import { cn } from "@/lib/utils"

export interface NoiseBackgroundProps extends React.ComponentProps<"div"> {
  /** How strong the grain is, from 0 to 1. */
  grain?: number
  /** Soft glows from the theme colour under the grain. Turn off to put grain on a background of your own. */
  glow?: boolean
  /** Let the grain flicker like film. Still when the visitor prefers reduced motion. */
  animated?: boolean
}

// Fractal noise without colour, as a small tile the browser repeats.
const GRAIN = `url("data:image/svg+xml,${encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' width='180' height='180'><filter id='g'><feTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/><feColorMatrix type='saturate' values='0'/></filter><rect width='100%' height='100%' filter='url(#g)'/></svg>"
)}")`

const GLOWS = [
  "radial-gradient(ellipse 70% 60% at 15% 0%, oklch(from var(--primary) l c h / 0.3), transparent 70%)",
  "radial-gradient(ellipse 60% 55% at 90% 100%, oklch(from var(--primary) l c calc(h + 50) / 0.24), transparent 70%)",
].join(", ")

// Shipped with the component; React 19 hoists this <style> into <head> once.
const css = `@keyframes fui-grain{0%{transform:translate(0,0)}20%{transform:translate(-4%,-6%)}40%{transform:translate(-9%,3%)}60%{transform:translate(5%,-9%)}80%{transform:translate(-3%,8%)}100%{transform:translate(6%,2%)}}[data-fui-grain]{animation:fui-grain .9s steps(5) infinite}@media (prefers-reduced-motion:reduce){[data-fui-grain]{animation:none}}`

/**
 * A soft glow from the theme colour with fine film grain on top, so a flat section reads as a
 * surface. Decorative and CSS-only. Place it inside a `relative` parent.
 */
export function NoiseBackground({ grain = 0.35, glow = true, animated = false, className, style, ...props }: NoiseBackgroundProps) {
  return (
    <div
      aria-hidden
      data-slot="noise-background"
      className={cn("pointer-events-none absolute inset-0 -z-10 overflow-hidden", className)}
      style={style}
      {...props}
    >
      {glow ? <div className="absolute inset-0" style={{ backgroundImage: GLOWS }} /> : null}
      <div
        data-fui-grain={animated ? "" : undefined}
        className="absolute -inset-1/4 mix-blend-soft-light dark:mix-blend-overlay"
        style={{ backgroundImage: GRAIN, opacity: grain }}
      />
      {animated ? (
        <style href="fui-noise-background" precedence="default">
          {css}
        </style>
      ) : null}
    </div>
  )
}
