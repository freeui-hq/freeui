import * as React from "react"

import { cn } from "@/lib/utils"

export interface PulseRingProps extends Omit<React.ComponentProps<"span">, "color"> {
  /** Diameter of the centre dot, as any CSS length. The rings grow out from it. */
  size?: string
  /** How many rings are in flight at once. */
  count?: number
  /** Colour of the dot and the rings, ideally a theme token such as var(--destructive). */
  color?: string
  /** How many times the dot's size a ring grows to before it fades out. */
  spread?: number
  /** Seconds for one ring to grow and fade. */
  duration?: number
  /** What the marker means, for screen readers, such as "Live". Without it the marker is hidden from them. */
  label?: string
}

// Each ring starts a fraction of the cycle later than the one before, by a negative delay, so the
// rings are already spread out on the first frame. Reduced motion pauses them there: a still set
// of fading concentric rings.
const css = `@keyframes fui-pulse-ring{from{transform:scale(1);opacity:.55}to{transform:scale(var(--fui-pulse-spread));opacity:0}}[data-fui-pulse-ring]{animation:fui-pulse-ring var(--fui-pulse-duration) cubic-bezier(.22,1,.36,1) infinite}@media (prefers-reduced-motion:reduce){[data-fui-pulse-ring]{animation-play-state:paused}}`

/**
 * A dot with rings that grow out of it and fade, for a live badge, a recording light or a place on a map.
 */
export function PulseRing({
  size = "0.625rem",
  count = 2,
  color = "var(--primary)",
  spread = 3,
  duration = 2.4,
  label,
  className,
  style,
  ...props
}: PulseRingProps) {
  return (
    <span
      data-slot="pulse-ring"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={cn("relative inline-grid shrink-0 align-middle", className)}
      style={
        {
          width: size,
          height: size,
          "--fui-pulse-color": color,
          "--fui-pulse-spread": spread,
          "--fui-pulse-duration": `${duration}s`,
          ...style,
        } as React.CSSProperties
      }
      {...props}
    >
      <style href="fui-pulse-ring" precedence="default">
        {css}
      </style>
      {Array.from({ length: count }, (_, i) => (
        <span
          key={i}
          data-fui-pulse-ring=""
          className="pointer-events-none absolute inset-0 rounded-full bg-(--fui-pulse-color)"
          style={{ animationDelay: `${(-duration * i) / count}s` }}
        />
      ))}
      <span className="relative rounded-full bg-(--fui-pulse-color)" />
    </span>
  )
}
