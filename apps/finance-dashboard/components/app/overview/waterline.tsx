"use client"

import * as React from "react"
import { motion, useReducedMotion } from "motion/react"

import type { Point } from "@/lib/finance/balances"
import { calm, curve, plot } from "@/lib/finance/waterline"
import { formatDate, formatMoney } from "@/lib/format"

const WIDTH = 1000
const HEIGHT = 240
/** Where today is. A little water lies beyond it, so that the sun stands clear of the panel's edge. */
const TODAY_X = 970
/** Where the highest and the lowest value sit, in px from the top. The rest, below, is water. */
const TOP = 16
const BOTTOM = 132
const EASE = [0.22, 1, 0.36, 1] as const

/** The depth contours under the line, as on a sea chart: each one deeper, calmer and fainter. */
const DEPTHS = [
  { down: 22, reach: 2, opacity: 0.34 },
  { down: 47, reach: 5, opacity: 0.24 },
  { down: 75, reach: 9, opacity: 0.16 },
  { down: 106, reach: 14, opacity: 0.1 },
]

/**
 * Net worth as the surface of the water: the line, the depths under it, and the sun where it
 * stands today. Hover, tap or use the arrow keys to read a day.
 */
export function Waterline({ points, label }: { points: Point[]; label: string }) {
  const id = React.useId()
  const reduce = useReducedMotion()
  const [active, setActive] = React.useState<{ index: number; by: "pointer" | "keyboard" } | null>(null)

  // A single day is as wide as any other stretch of time, and calm.
  const values = points.map((point) => point.value)
  const surface = plot(values.length === 1 ? [...values, ...values] : values, TODAY_X, TOP, BOTTOM)
  const toEdge = `H${WIDTH}`
  const line = curve(surface) + toEdge
  const depths = DEPTHS.map(({ down, reach, opacity }) => ({
    opacity,
    // Calmer than the surface, and never out of the water.
    d: curve(calm(surface, reach).map(({ x, y }, i) => ({ x, y: Math.max(y + down, surface[i]!.y + down / 2) }))) + toEdge,
  }))

  const last = points.length - 1
  const at = active && active.index <= last ? active.index : null
  const shown = at ?? last
  const spot = points.length === 1 ? surface[1] : surface[shown]
  const reading = at === null ? null : points[at]!
  const left = spot ? (spot.x / WIDTH) * 100 : 100

  function pointAt(event: React.PointerEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect()
    const x = ((event.clientX - rect.left) / rect.width) * (WIDTH / TODAY_X)
    setActive({ index: Math.max(0, Math.min(last, Math.round(x * last))), by: "pointer" })
  }

  function onKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape" && at !== null) return setActive(null)
    const from = at ?? last
    const jump = Math.max(2, Math.round(points.length / 10))
    const to = {
      ArrowLeft: from - 1,
      ArrowRight: from + 1,
      PageUp: from - jump,
      PageDown: from + jump,
      Home: 0,
      End: last,
    }[event.key]
    if (to === undefined) return
    event.preventDefault()
    setActive({ index: Math.max(0, Math.min(last, to)), by: "keyboard" })
  }

  return (
    <div
      role="group"
      aria-roledescription="chart"
      aria-label={label}
      aria-describedby={`${id}-hint`}
      tabIndex={0}
      onPointerDown={pointAt}
      onPointerMove={pointAt}
      onPointerLeave={(event) => {
        if (event.pointerType !== "touch") setActive(null)
      }}
      onPointerCancel={() => setActive(null)}
      onKeyDown={onKeyDown}
      onBlur={() => setActive(null)}
      className="relative h-60 touch-pan-y outline-none focus-visible:ring-[3px] focus-visible:ring-ring/60 focus-visible:ring-inset"
    >
      <motion.svg
        key={`${points[0]?.date}${points.length}`}
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        preserveAspectRatio="none"
        aria-hidden
        className="absolute inset-0 size-full"
        initial={{ clipPath: "inset(0% 100% 0% 0%)" }}
        animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
        transition={reduce ? { duration: 0 } : { duration: 0.9, ease: EASE }}
      >
        <defs>
          <linearGradient id={`${id}-water`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.36} />
            <stop offset="100%" stopColor="var(--chart-1)" stopOpacity={0} />
          </linearGradient>
        </defs>
        <path d={`${line}V${HEIGHT}H0Z`} fill={`url(#${id}-water)`} />
        {depths.map(({ d, opacity }) => (
          <path key={opacity} d={d} fill="none" stroke="var(--chart-1)" strokeOpacity={opacity} vectorEffect="non-scaling-stroke" />
        ))}
        <path d={line} fill="none" stroke="var(--chart-1)" strokeWidth={2.5} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
      </motion.svg>

      {reading ? <span aria-hidden className="absolute inset-y-0 w-px bg-foreground/30" style={{ left: `${left}%` }} /> : null}
      {spot ? (
        <span
          aria-hidden
          className="absolute size-3 -translate-1/2 rounded-full bg-warm shadow-[0_0_0_4px_color-mix(in_oklab,var(--warm)_28%,transparent)]"
          style={{ left: `${left}%`, top: spot.y }}
        />
      ) : null}
      {reading ? (
        <div
          aria-hidden
          className="pointer-events-none absolute top-0 w-max rounded-lg bg-popover px-2.5 py-1.5 text-xs text-popover-foreground shadow-md"
          style={left > 50 ? { right: `calc(${100 - left}% + 0.75rem)` } : { left: `calc(${left}% + 0.75rem)` }}
        >
          <p className="text-muted-foreground">{formatDate(reading.date, "full")}</p>
          <p className="mt-0.5 text-sm font-medium tabular-nums">{formatMoney(reading.value)}</p>
        </div>
      ) : null}

      <p id={`${id}-hint`} hidden>
        Use the left and right arrow keys to read each day, and Home and End for the first and last.
      </p>
      <p aria-live="polite" className="sr-only">
        {active?.by === "keyboard" && reading ? `${formatDate(reading.date, "full")}: ${formatMoney(reading.value)}` : ""}
      </p>
    </div>
  )
}
