import * as React from "react"

import { cn } from "@/lib/utils"

export interface GridBackgroundProps extends React.ComponentProps<"div"> {
  /** Draw lines or dots. */
  variant?: "lines" | "dots"
  /** Cell size in px. */
  size?: number
  /** Where the pattern stays visible before fading out. */
  fade?: "center" | "top" | "bottom" | "none"
  /** Pattern colour. Defaults to the theme border colour. */
  color?: string
}

const MASKS = {
  center: "radial-gradient(ellipse 60% 55% at 50% 45%, #000 20%, transparent 100%)",
  top: "radial-gradient(ellipse 80% 65% at 50% 0%, #000 30%, transparent 100%)",
  bottom: "radial-gradient(ellipse 80% 65% at 50% 100%, #000 30%, transparent 100%)",
  none: undefined,
} as const

/**
 * A quiet grid or dot pattern that fades out toward the edges. Decorative and CSS-only.
 * Place it inside a `relative` parent.
 */
export function GridBackground({
  variant = "lines",
  size = 40,
  fade = "top",
  color,
  className,
  style,
  ...props
}: GridBackgroundProps) {
  const ink =
    color ??
    (variant === "dots" ? "color-mix(in oklch, var(--foreground) 22%, transparent)" : "var(--border)")
  const backgroundImage =
    variant === "lines"
      ? `linear-gradient(to right, ${ink} 1px, transparent 1px), linear-gradient(to bottom, ${ink} 1px, transparent 1px)`
      : `radial-gradient(circle at center, ${ink} 1px, transparent 1.5px)`
  const mask = MASKS[fade]

  return (
    <div
      aria-hidden
      data-slot="grid-background"
      className={cn("pointer-events-none absolute inset-0 -z-10", className)}
      style={{
        backgroundImage,
        backgroundSize: `${size}px ${size}px`,
        backgroundPosition: "center top",
        maskImage: mask,
        WebkitMaskImage: mask,
        ...style,
      }}
      {...props}
    />
  )
}
