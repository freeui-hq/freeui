import * as React from "react"

import { cn } from "@/lib/utils"

/** How high the water stands in the window, from 0 to 1: when the goal is empty, and when it is full. */
const EMPTY = 0.04
const FULL = 0.74

/** A wave two windows wide, so that one window's width of it can pass by and begin again unseen. */
const wave = (y: number, height: number) => `M0,${y}q50,${-height} 100,0t100,0t100,0t100,0`

/** The depth contours under the surface, as on a sea chart: each one deeper, calmer and fainter. */
const DEPTHS = [
  { down: 14, height: 3.2, opacity: 0.34 },
  { down: 32, height: 2.4, opacity: 0.24 },
  { down: 54, height: 1.6, opacity: 0.16 },
  { down: 80, height: 1, opacity: 0.1 },
]

const BOLTS = [22.5, 67.5, 112.5, 157.5, 202.5, 247.5, 292.5, 337.5]

const EASE = "ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
const SWELL = "absolute top-0 left-0 h-full w-[200%] overflow-visible motion-reduce:animate-none"

/**
 * A goal as a porthole: calm water that stands as high as the goal is full, up to the dotted line,
 * and the sun coming up over it once it gets there. It says no figures, so write them beside it.
 */
export function Porthole({
  value,
  className,
}: {
  /** How full the goal is, from 0 to 1. */
  value: number
  className?: string
}) {
  const id = React.useId()
  const reached = value >= 1
  const level = EMPTY + Math.max(0, Math.min(1, value)) * (FULL - EMPTY)
  /** Where the water stands when the goal is full, in percent from the top of the window. */
  const line = (1 - FULL) * 100
  const dawn = cn("transition-[translate,opacity] duration-1200", EASE, reached ? "delay-200" : "opacity-0")

  return (
    <div
      aria-hidden
      className={cn(
        "porthole relative aspect-square shrink-0 rounded-full border border-foreground/15 bg-linear-150 shadow-xs",
        "from-[color-mix(in_oklab,var(--foreground)_5%,var(--card))] to-[color-mix(in_oklab,var(--foreground)_14%,var(--card))]",
        className
      )}
    >
      <svg viewBox="0 0 200 200" className="absolute inset-0 size-full fill-foreground/25">
        {BOLTS.map((angle) => (
          <circle key={angle} cx="192.5" cy="100" r="2.2" transform={`rotate(${angle} 100 100)`} />
        ))}
      </svg>

      <div className="absolute inset-[7.5%] isolate overflow-hidden rounded-full bg-[linear-gradient(var(--sky))]">
        {/* The sky at dawn, a little past the line so that no trough of a wave shows the night behind it, and the sun. */}
        <div className={cn("absolute inset-x-0 top-0 bg-[linear-gradient(var(--dawn))]", dawn)} style={{ height: `${line + 4}%` }} />
        <div
          className={cn(
            "absolute left-[62%] aspect-square w-[21%] -translate-x-1/2 rounded-full bg-(--sun)",
            dawn,
            reached ? "-translate-y-1/2" : "translate-y-1/2"
          )}
          style={{ top: `${line}%` }}
        />

        <div
          className={cn("absolute inset-0 transition-transform duration-900 starting:translate-y-full", EASE)}
          style={{ transform: `translateY(${(1 - level) * 100}%)` }}
        >
          <svg viewBox="0 0 400 200" className={cn(SWELL, "animate-[swell_19s_linear_infinite_reverse]")}>
            <path d={`${wave(-2, 7)}V200H0Z`} className="fill-(--water)" fillOpacity={0.3} />
          </svg>
          <svg viewBox="0 0 400 200" className={cn(SWELL, "animate-[swell_13s_linear_infinite]")}>
            <defs>
              <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="color-mix(in oklab, var(--water) 52%, var(--sea))" />
                <stop offset="70%" stopColor="color-mix(in oklab, var(--water) 12%, var(--sea))" />
              </linearGradient>
            </defs>
            <path d={`${wave(0, 6)}V220H0Z`} fill={`url(#${id})`} />
            <g fill="none" className="stroke-(--water)">
              {DEPTHS.map(({ down, height, opacity }) => (
                <path key={down} d={wave(down, height)} strokeOpacity={opacity} vectorEffect="non-scaling-stroke" />
              ))}
              <path d={wave(0, 6)} strokeWidth={2} vectorEffect="non-scaling-stroke" />
            </g>
          </svg>
          {/* The sun's light on the water. */}
          <svg viewBox="0 0 200 200" strokeWidth={3} strokeLinecap="round" className={cn("absolute inset-0 size-full stroke-(--sun)", dawn)}>
            <path d="M107,13H141" strokeOpacity={0.75} />
            <path d="M113,22H135" strokeOpacity={0.5} />
            <path d="M118,31H130" strokeOpacity={0.3} />
          </svg>
        </div>

        {/* The line the water stands at when the goal is full, and the light on the glass. */}
        <svg viewBox="0 0 200 200" fill="none" strokeLinecap="round" className="absolute inset-0 size-full">
          <path
            d={`M0,${line * 2}H200`}
            className={cn("stroke-sea-foreground transition-opacity duration-500", EASE, reached && "opacity-0")}
            strokeOpacity={0.5}
            strokeWidth={2}
            strokeDasharray="0 7"
          />
          <path d="M26,74A80,80 0 0 1 74,26" className="stroke-sea-foreground" strokeOpacity={0.28} strokeWidth={5} />
        </svg>
        <span
          className={cn(
            "absolute left-[58%] -translate-x-1/2 -translate-y-full pb-1 text-[0.6875rem]/none text-sea-foreground/75 transition-opacity duration-500",
            EASE,
            reached && "opacity-0"
          )}
          style={{ top: `${line}%` }}
        >
          Full
        </span>
        <div className="absolute inset-0 rounded-full inset-shadow-[0_3px_9px_rgb(0_0_0/0.45)] inset-ring-2 inset-ring-black/25" />
      </div>
    </div>
  )
}
