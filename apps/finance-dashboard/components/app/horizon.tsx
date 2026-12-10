import * as React from "react"

import { cn } from "@/lib/utils"

const WIDTH = 1200
const HEIGHT = 300

/** The depths under the surface, as on a sea chart: each line further down, longer and fainter. */
const DEPTHS = [
  { y: 0, length: 400, rise: 4, opacity: 0.6 },
  { y: 26, length: 600, rise: 6, opacity: 0.36 },
  { y: 62, length: 400, rise: 7, opacity: 0.27 },
  { y: 110, length: 600, rise: 10, opacity: 0.19 },
  { y: 172, length: 400, rise: 9, opacity: 0.13 },
  { y: 248, length: 1200, rise: 14, opacity: 0.08 },
]

/** The sun on the water, a dash at a time, shorter and fainter as it comes nearer. */
const GLINTS = ["top-3.5 w-24 opacity-65", "top-8 w-16 opacity-45", "top-14 w-9 opacity-30"]

/** A swell from one side to the other, `length` from crest to crest. */
function swell({ y, length, rise }: (typeof DEPTHS)[number]) {
  const quarter = length / 4
  const wave = `c${quarter},0 ${quarter},${-rise} ${quarter * 2},${-rise}s${quarter},${rise} ${quarter * 2},${rise}`
  return `M0,${y}${wave.repeat(WIDTH / length)}`
}

/**
 * Deep water with the sun going down on it, in the colours of `.sea`. What is put inside it floats on
 * the water, and the sky takes up the rest of its height.
 */
export function Horizon({ className, children }: { className?: string; children: React.ReactNode }) {
  const id = React.useId()
  return (
    <div className={cn("sea flex flex-col overflow-hidden", className)}>
      <div aria-hidden className="relative min-h-24 flex-1 overflow-hidden">
        <span className="absolute top-full left-[70%] size-[36rem] -translate-1/2 bg-[radial-gradient(closest-side,color-mix(in_oklab,var(--warm)_42%,transparent),color-mix(in_oklab,var(--warm)_11%,transparent)_55%,transparent)]" />
        <span className="absolute top-full left-[70%] size-28 -translate-1/2 rounded-full bg-warm sm:size-34" />
      </div>
      <div className="relative">
        <svg
          aria-hidden
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          preserveAspectRatio="none"
          className="absolute inset-0 size-full overflow-visible"
        >
          <defs>
            <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.3} />
              <stop offset="100%" stopColor="var(--chart-1)" stopOpacity={0} />
            </linearGradient>
          </defs>
          <path d={`${swell(DEPTHS[0])}V${HEIGHT}H0Z`} fill={`url(#${id})`} />
          {DEPTHS.map((depth) => (
            <path
              key={depth.y}
              d={swell(depth)}
              fill="none"
              stroke="var(--chart-1)"
              strokeOpacity={depth.opacity}
              vectorEffect="non-scaling-stroke"
            />
          ))}
        </svg>
        {GLINTS.map((glint) => (
          <span
            key={glint}
            aria-hidden
            className={cn("absolute left-[70%] h-0.75 -translate-x-1/2 rounded-full bg-warm", glint)}
          />
        ))}
        <div className="relative">{children}</div>
      </div>
    </div>
  )
}
