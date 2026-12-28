import * as React from "react"

import { cn } from "@/lib/utils"

export interface AuroraBackgroundProps extends React.ComponentProps<"div"> {
  /** Up to three CSS colours. The defaults are derived from the theme's --primary. */
  colors?: [string, string?, string?]
  /** Overall strength, 0 to 1. */
  intensity?: number
  /** Seconds for one drift cycle. Larger is calmer. */
  speed?: number
}

// The less colour the theme's primary has, the fainter the light: a black or white primary at full
// strength is a grey cloud that hides the text in front of it.
const FAINT = "clamp(0.2, c * 6, 1)"
const DEFAULT_COLORS = [
  `oklch(from var(--primary) l c h / ${FAINT})`,
  `oklch(from var(--primary) calc(l + 0.1) c calc(h + 55) / ${FAINT})`,
  `oklch(from var(--primary) calc(l + 0.14) calc(c * 0.8) calc(h - 60) / ${FAINT})`,
] as const

const css = `@keyframes fui-aurora-1{0%,100%{transform:translate3d(0,0,0) scale(1)}50%{transform:translate3d(18%,12%,0) scale(1.2)}}@keyframes fui-aurora-2{0%,100%{transform:translate3d(0,0,0) scale(1.1)}50%{transform:translate3d(-16%,10%,0) scale(0.9)}}@keyframes fui-aurora-3{0%,100%{transform:translate3d(0,0,0) scale(0.95)}50%{transform:translate3d(10%,-14%,0) scale(1.15)}}[data-fui-aurora]>span{animation:var(--fui-name) var(--fui-speed) ease-in-out infinite}@media (prefers-reduced-motion:reduce){[data-fui-aurora]>span{animation:none}}`

const BLOBS = [
  { name: "fui-aurora-1", position: "-left-[10%] -top-[30%] w-[60%]" },
  { name: "fui-aurora-2", position: "-right-[10%] -top-[20%] w-[55%]" },
  { name: "fui-aurora-3", position: "-bottom-[40%] left-[20%] w-[60%]" },
] as const

/**
 * Soft, slowly drifting light behind a section. Decorative: it ignores pointer events
 * and is hidden from assistive technology. Place it inside a `relative` parent.
 */
export function AuroraBackground({
  colors,
  intensity = 0.55,
  speed = 18,
  className,
  style,
  ...props
}: AuroraBackgroundProps) {
  return (
    <div
      aria-hidden
      data-slot="aurora-background"
      data-fui-aurora=""
      className={cn("pointer-events-none absolute inset-0 -z-10 overflow-hidden", className)}
      style={{ opacity: intensity, ...style }}
      {...props}
    >
      <style href="fui-aurora" precedence="default">
        {css}
      </style>
      {BLOBS.map((blob, i) => (
        <span
          key={blob.name}
          className={cn("absolute aspect-square rounded-full will-change-transform", blob.position)}
          style={
            {
              background: `radial-gradient(closest-side, ${colors?.[i] ?? DEFAULT_COLORS[i]}, transparent)`,
              "--fui-name": blob.name,
              "--fui-speed": `${speed + i * 4}s`,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  )
}
