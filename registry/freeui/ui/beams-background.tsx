import * as React from "react"

import { cn } from "@/lib/utils"

export interface BeamsBackgroundProps extends React.ComponentProps<"div"> {
  /** How many beams. */
  count?: number
  /** Tilt of the beams, in degrees. */
  angle?: number
  /** Let the beams drift slowly. Still when the visitor prefers reduced motion. */
  animated?: boolean
}

/** Spreads beams evenly without randomness, so the server and the browser draw the same picture. */
const GOLDEN = 0.618033988749895

// Shipped with the component; React 19 hoists this <style> into <head> once.
const css = `@keyframes fui-beam{0%,100%{transform:translateY(-6%);opacity:.6}50%{transform:translateY(6%);opacity:1}}[data-fui-beam]{animation:fui-beam 10s ease-in-out infinite}@media (prefers-reduced-motion:reduce){[data-fui-beam]{animation:none}}`

/**
 * Soft beams of the theme colour behind the content, tilted and fading at both ends, drifting
 * slowly unless `animated` is false. Decorative and CSS-only. Place it inside a `relative` parent.
 */
export function BeamsBackground({ count = 7, angle = 14, animated = true, className, style, ...props }: BeamsBackgroundProps) {
  const fade = "linear-gradient(to bottom, transparent, black 25%, black 75%, transparent)"
  return (
    <div
      aria-hidden
      data-slot="beams-background"
      className={cn("pointer-events-none absolute inset-0 -z-10 overflow-hidden", className)}
      style={{ maskImage: fade, WebkitMaskImage: fade, ...style }}
      {...props}
    >
      <div className="absolute -inset-1/4" style={{ transform: `rotate(${angle}deg)` }}>
        {Array.from({ length: count }, (_, index) => {
          const hue = ((index % 3) - 1) * 40
          return (
            <span
              key={index}
              data-fui-beam={animated ? "" : undefined}
              className="absolute -top-1/4 h-[150%] rounded-full blur-xl"
              style={{
                left: `${((index * GOLDEN) % 1) * 100}%`,
                width: `${1.5 + (index % 4)}%`,
                background: `linear-gradient(to bottom, transparent, oklch(from var(--primary) l c calc(h + ${hue}) / 0.55) 50%, transparent)`,
                animationDuration: `${9 + (index % 4) * 2.5}s`,
                animationDelay: `${-index * 1.7}s`,
              }}
            />
          )
        })}
      </div>
      {animated ? (
        <style href="fui-beams-background" precedence="default">
          {css}
        </style>
      ) : null}
    </div>
  )
}
