import * as React from "react"

import { cn } from "@/lib/utils"

export interface FloatProps extends React.ComponentProps<"div"> {
  /** How far the content rises at the top of each bob, in px. */
  distance?: number
  /** Degrees the content tilts at the top of each bob. 0 keeps it level. */
  rotate?: number
  /** Seconds for one bob, up and back down. */
  duration?: number
  /**
   * Seconds into the cycle this float starts, so several fall out of step. It shifts the cycle
   * rather than waiting, so every float moves from the first frame.
   */
  delay?: number
}

// The keyframes move transform only, so Tailwind's translate, rotate and scale classes on the same
// element still apply. Reduced motion removes the animation, so the content rests where it was laid out.
const css = `@keyframes fui-float{0%,100%{transform:translateY(0) rotate(0)}50%{transform:translateY(calc(-1px * var(--fui-float-y))) rotate(calc(1deg * var(--fui-float-r)))}}[data-fui-float]{animation:fui-float var(--fui-float-duration) ease-in-out infinite;animation-delay:var(--fui-float-delay)}@media (prefers-reduced-motion:reduce){[data-fui-float]{animation:none}}`

/**
 * Makes its content bob gently up and down, and tilt a little if asked. CSS only.
 */
export function Float({
  distance = 6,
  rotate = 0,
  duration = 5,
  delay = 0,
  className,
  style,
  children,
  ...props
}: FloatProps) {
  return (
    <div
      data-slot="float"
      data-fui-float=""
      className={cn(className)}
      style={
        {
          "--fui-float-y": distance,
          "--fui-float-r": rotate,
          "--fui-float-duration": `${duration}s`,
          "--fui-float-delay": `${-delay}s`,
          ...style,
        } as React.CSSProperties
      }
      {...props}
    >
      <style href="fui-float" precedence="default">
        {css}
      </style>
      {children}
    </div>
  )
}
