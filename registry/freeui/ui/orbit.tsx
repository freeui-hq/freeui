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

// The ring turns one way and every item turns back by the same angle at the same pace, so items
// circle the centre and stay upright. Both share one keyframe, so they stay in step while paused.
// Reduced motion pauses on the first frame: the items rest evenly spaced on their rings.
const css = `@keyframes fui-orbit{to{transform:rotate(1turn)}}[data-fui-orbit-turn]{animation:fui-orbit var(--fui-orbit-duration) linear infinite var(--fui-orbit-dir)}[data-fui-orbit-upright]{animation:fui-orbit var(--fui-orbit-duration) linear infinite var(--fui-orbit-back)}[data-fui-orbit][data-pause]:is(:hover,:focus-within) :is([data-fui-orbit-turn],[data-fui-orbit-upright]){animation-play-state:paused}@media (prefers-reduced-motion:reduce){:is([data-fui-orbit-turn],[data-fui-orbit-upright]){animation-play-state:paused}}`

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
          "--fui-orbit-back": reverse ? "normal" : "reverse",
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
      <div data-fui-orbit-turn="" className="absolute inset-0">
        {items.map((item, i) => (
          <div
            key={i}
            className="absolute top-1/2 left-1/2 size-0"
            style={{
              transform: `rotate(${startAngle - 90 + (360 / items.length) * i}deg) translateX(calc(var(--fui-orbit-r) * 50cqw)) rotate(${90 - startAngle - (360 / items.length) * i}deg)`,
            }}
          >
            <div data-fui-orbit-upright="" className="pointer-events-auto absolute w-max -translate-1/2">
              {item}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
