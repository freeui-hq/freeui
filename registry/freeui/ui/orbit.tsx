import * as React from "react"

import { cn } from "@/lib/utils"

export interface OrbitProps extends React.ComponentProps<"div"> {
  /** Stop every ring while the pointer is over the orbit or focus is inside it. */
  pauseOnHover?: boolean
}

export interface OrbitRingProps extends React.ComponentProps<"div"> {
  /** The ring's radius as a share of half the orbit's width: 1 touches the edge. */
  radius?: number
  /** Seconds for one full turn. */
  duration?: number
  /** Turn anticlockwise instead of clockwise. */
  reverse?: boolean
  /** Where the first item sits, in degrees clockwise from the top. The rest follow at even spacing. */
  startAngle?: number
  /** Draw the ring's path as a hairline circle. */
  path?: boolean
}

// Each item turns out to its place on the ring, then back by the same angle, so it circles the centre
// and stays upright. Nothing larger than an item ever rotates: a turning layer around them would swing
// its corners out and make a narrow page scroll sideways. Reduced motion pauses on the first frame:
// the items rest evenly spaced on their rings.
// The keyframes name both ends because Safari does not move the items when "from" is left out.
const place = (angle: string) =>
  `transform:rotate(${angle}) translateX(calc(var(--fui-orbit-r)*50cqw)) rotate(calc(-1*${angle}))`
const start = place("var(--fui-orbit-angle)")
const end = place("calc(var(--fui-orbit-angle) + 1turn)")
const css = `@keyframes fui-orbit{from{${start}}to{${end}}}[data-fui-orbit-item]{${start};animation:fui-orbit var(--fui-orbit-duration) linear infinite var(--fui-orbit-dir)}[data-fui-orbit][data-pause]:is(:hover,:focus-within) [data-fui-orbit-item]{animation-play-state:paused}@media (prefers-reduced-motion:reduce){[data-fui-orbit-item]{animation-play-state:paused}}`

/**
 * A square stage for one or more OrbitRings. Anything else inside it, such as a logo, sits in the centre.
 */
export function Orbit({ pauseOnHover = true, className, children, ...props }: OrbitProps) {
  return (
    <div
      data-slot="orbit"
      data-fui-orbit=""
      data-pause={pauseOnHover || undefined}
      className={cn("@container relative grid aspect-square w-full max-w-80 place-items-center", className)}
      {...props}
    >
      <style href="fui-orbit" precedence="default">
        {css}
      </style>
      {children}
    </div>
  )
}

/**
 * One ring of items, spaced evenly and circling the centre of its Orbit at a steady pace.
 */
export function OrbitRing({
  radius = 0.75,
  duration = 40,
  reverse = false,
  startAngle = 0,
  path = true,
  className,
  style,
  children,
  ...props
}: OrbitRingProps) {
  const items = React.Children.toArray(children)
  return (
    <div
      data-slot="orbit-ring"
      className={cn("pointer-events-none absolute inset-0", className)}
      style={
        {
          "--fui-orbit-r": radius,
          "--fui-orbit-duration": `${duration}s`,
          "--fui-orbit-dir": reverse ? "reverse" : "normal",
          ...style,
        } as React.CSSProperties
      }
      {...props}
    >
      {path && (
        <div
          aria-hidden
          className="border-border absolute top-1/2 left-1/2 aspect-square -translate-1/2 rounded-full border"
          style={{ width: "calc(var(--fui-orbit-r) * 100cqw)" }}
        />
      )}
      {items.map((item, i) => (
        <div
          key={i}
          data-fui-orbit-item=""
          className="pointer-events-auto absolute top-1/2 left-1/2 w-max -translate-1/2"
          style={{ "--fui-orbit-angle": `${startAngle - 90 + (360 / items.length) * i}deg` } as React.CSSProperties}
        >
          {item}
        </div>
      ))}
    </div>
  )
}
