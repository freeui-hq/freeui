import * as React from "react"

import { cn } from "@/lib/utils"

export interface MarqueeProps extends React.ComponentProps<"div"> {
  /** Scroll the other way. */
  reverse?: boolean
  /** Pause while the pointer is over the marquee. */
  pauseOnHover?: boolean
  /** Scroll vertically instead of horizontally. */
  vertical?: boolean
  /** How many copies of the children to render. Raise it when the content is shorter than the container. */
  repeat?: number
  /** Seconds for one full loop. */
  duration?: number
  /** Space between items, as any CSS length. */
  gap?: string
  /** Fade the leading and trailing edges into the background. */
  fade?: boolean
}

// Keyframes ship with the component. React 19 hoists this <style> into <head> once, however many marquees render.
const css = `@keyframes fui-marquee-x{to{transform:translateX(calc(-100% - var(--fui-gap)))}}@keyframes fui-marquee-y{to{transform:translateY(calc(-100% - var(--fui-gap)))}}[data-fui-marquee]>[data-track]{animation:fui-marquee-x var(--fui-duration) linear infinite}[data-fui-marquee][data-vertical]>[data-track]{animation-name:fui-marquee-y}[data-fui-marquee][data-reverse]>[data-track]{animation-direction:reverse}[data-fui-marquee][data-pause]:hover>[data-track]{animation-play-state:paused}@media (prefers-reduced-motion:reduce){[data-fui-marquee]>[data-track]{animation-play-state:paused}}`

/**
 * An endless, seamless loop of content: logos, testimonials, tags. CSS-only and GPU-friendly.
 */
export function Marquee({
  reverse = false,
  pauseOnHover = false,
  vertical = false,
  repeat = 4,
  duration = 40,
  gap = "1rem",
  fade = true,
  className,
  style,
  children,
  ...props
}: MarqueeProps) {
  return (
    <div
      data-slot="marquee"
      data-fui-marquee=""
      data-vertical={vertical || undefined}
      data-reverse={reverse || undefined}
      data-pause={pauseOnHover || undefined}
      className={cn(
        "flex overflow-hidden [gap:var(--fui-gap)]",
        vertical ? "flex-col" : "flex-row",
        fade &&
          (vertical
            ? "[mask-image:linear-gradient(to_bottom,transparent,#000_12%,#000_88%,transparent)]"
            : "[mask-image:linear-gradient(to_right,transparent,#000_10%,#000_90%,transparent)]"),
        className
      )}
      style={{ "--fui-gap": gap, "--fui-duration": `${duration}s`, ...style } as React.CSSProperties}
      {...props}
    >
      <style href="fui-marquee" precedence="default">
        {css}
      </style>
      {Array.from({ length: repeat }, (_, i) => (
        <div
          key={i}
          data-track=""
          aria-hidden={i > 0 || undefined}
          inert={i > 0 || undefined}
          className={cn(
            "flex shrink-0 justify-around [gap:var(--fui-gap)]",
            vertical ? "flex-col" : "flex-row"
          )}
        >
          {children}
        </div>
      ))}
    </div>
  )
}
