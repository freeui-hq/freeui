"use client"

import * as React from "react"
import { animate, motion, useInView, useReducedMotion } from "motion/react"

import { cn } from "@/lib/utils"

/** An ISO date such as 2026-11-03 or 2026-11-03T09:30, read as UTC unless it has an offset, and its value. */
export type DotChartPoint = { date: string; value: number }

export interface DotChartProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** The readings, in any order. Values are 0 or more. */
  points: DotChartPoint[]
  /** What the chart shows. Screen readers hear it, and it captions the hidden data table. */
  label: string
  /** Formats values on the axis, in the tooltip and in the table. */
  formatValue?: (value: number) => string
  /** Formats the ISO dates on the axis, in the tooltip and in the table. */
  formatDate?: (date: string) => string
  /** Height in px, date labels included. It is rounded down to whole dots. */
  height?: number
  /** Value labels on the left. */
  yAxis?: boolean
  /** Any CSS colour for the dots. */
  color?: string
  /** Currency of the default value format. */
  currency?: string
  /** Locale of the default value and date formats. */
  locale?: string
}

/** Where a reading sits across the plot, from 0 to 1. */
type Place = { x: number }

const EASE = [0.22, 1, 0.36, 1] as const
/** The band under the plot that holds the date labels, in px. */
const X_AXIS = 24
/** Room above the top row, so the top value's label stays whole, in px. */
const TOP = 8
/** From one dot to the one above it, in px. */
const STEP = 8
/** The draw-in reveals the dots from the left. */
const HIDDEN = "inset(-8px 105% -8px -8px)"
const SHOWN = "inset(-8px -5% -8px -8px)"
const DAY = 86_400_000
const LABEL_GAP = 12
/** Date labels are 12px text; this overestimates their width so they never touch. */
const labelWidth = (text: string) => text.length * 7 + 4
/** The widest tier has no room for more labels than this, however short their text. */
const MOST_LABELS = 42

/**
 * How many columns of dots there are from which plot width, so dots stay about as far apart
 * sideways as they are upwards. The server draws every one and CSS shows the one that fits.
 */
const DENSITIES = [
  { from: 0, columns: 40, show: "@min-[27rem]:hidden" },
  { from: 432, columns: 72, show: "hidden @min-[27rem]:block @min-[46rem]:hidden" },
  { from: 736, columns: 112, show: "hidden @min-[46rem]:block" },
]

/**
 * Plot widths (px) at which more date labels fit, and the container query that shows a label from
 * there. Static class names, so Tailwind generates them; the server picks the labels, CSS the tier.
 */
const TIERS = [
  { width: 160, show: "" },
  { width: 240, show: "@min-[15rem]:block" },
  { width: 320, show: "@min-[20rem]:block" },
  { width: 400, show: "@min-[25rem]:block" },
  { width: 480, show: "@min-[30rem]:block" },
  { width: 640, show: "@min-[40rem]:block" },
  { width: 800, show: "@min-[50rem]:block" },
  { width: 960, show: "@min-[60rem]:block" },
]

const round = (n: number) => Math.round(n * 100) / 100

/**
 * Date.parse reads a date-time without an offset in the runtime's time zone, which differs between
 * the server and the browser. Adding Z reads it as UTC, as a date alone already is.
 */
const parseDate = (date: string) => Date.parse(/T[\d:.]+$/.test(date) ? `${date}Z` : date)

/** Round ticks from 0 to max or just past it, in about three steps of 1, 2, 2.5 or 5 times a power of ten. */
function niceTicks(max: number) {
  const raw = (max || 1) / 3
  let power = 1
  while (power * 10 <= raw) power *= 10
  while (power > raw) power /= 10
  const step = [1, 2, 2.5, 5, 10].map((n) => n * power).find((s) => s >= raw) ?? 10 * power
  return Array.from({ length: Math.ceil((max || 1) / step) + 1 }, (_, k) => Number((k * step).toPrecision(12)))
}

/** Significant digits in a number, so compact labels never round two ticks to the same text. */
const significant = (n: number) =>
  n === 0 ? 1 : Math.abs(n).toExponential().split("e")[0]!.replace(".", "").length

/**
 * Default date formats, picked from the spacing of the dates. Always UTC, so server and browser
 * agree. A date and a time are formatted apart and joined here: engines join them differently.
 */
function dateFormats(times: number[], locale: string) {
  const format = (options: Intl.DateTimeFormatOptions) => {
    const intl = new Intl.DateTimeFormat(locale, { ...options, timeZone: "UTC" })
    return (time: number) => intl.format(time)
  }
  const dates = times.map((time) => new Date(time))
  const first = dates[0] ?? new Date(0)
  const last = dates.at(-1) ?? first
  const span = last.getTime() - first.getTime()
  const intraday = dates.some((d) => d.getUTCHours() !== 0 || d.getUTCMinutes() !== 0)
  const monthly = !intraday && dates.every((d) => d.getUTCDate() === 1)
  const yearly = monthly && dates.every((d) => d.getUTCMonth() === 0)
  const months =
    (last.getUTCFullYear() - first.getUTCFullYear()) * 12 + last.getUTCMonth() - first.getUTCMonth()
  const day = format({ month: "short", day: "numeric" })
  const clock = format({ hour: "numeric", minute: "2-digit" })
  const hour = format({ hour: "numeric" })
  const [axis, full] = yearly
    ? [format({ year: "numeric" }), format({ year: "numeric" })]
    : monthly
      ? [
          format(months < 12 ? { month: "short" } : { month: "short", year: "numeric" }),
          format({ month: "long", year: "numeric" }),
        ]
      : intraday
        ? [
            span < DAY ? clock : (t: number) => `${day(t)}, ${hour(t)}`,
            (t: number) => `${day(t)}, ${clock(t)}`,
          ]
        : [
            span < 365 * DAY ? day : format({ month: "short", year: "numeric" }),
            format({ month: "short", day: "numeric", year: "numeric" }),
          ]
  return {
    axis: (date: string) => axis(parseDate(date)),
    full: (date: string) => full(parseDate(date)),
  }
}

/** Whether labels at these columns fit a plot this wide: inside it, and a gap apart. */
function fits(indices: number[], places: Place[], width: number, size: number) {
  let end = -Infinity
  for (const i of indices) {
    const x = places[i]!.x
    const left = x === 0 ? 0 : x === 1 ? width - size : x * width - size / 2
    if (left < 0 || left + size > width || left < end + LABEL_GAP) return false
    end = left + size
  }
  return true
}

/**
 * Which dates get a label, and from which plot width. Counting back from the latest date in steps
 * of 1, 2, 4, 8 and so on, each tier takes the smallest step that fits, so wider tiers only add labels.
 * How many fit depends on the text, which a browser may write longer or shorter than the server did.
 * React hydrates the same list either way: it also holds the dates with no room, which stay hidden.
 */
function axisLabels(places: Place[], size: number) {
  const n = places.length
  const every = (step: number, width: number) => {
    const picked: number[] = []
    for (let i = n - 1; i >= 0; i -= step) picked.unshift(i)
    // A label that would hang off the left edge is left out, rather than the whole tier.
    while (picked.length > 1 && places[picked[0]!]!.x > 0 && places[picked[0]!]!.x * width < size / 2) picked.shift()
    return picked
  }
  let smallest = 1
  while (n / smallest > MOST_LABELS) smallest *= 2
  const shownFrom = new Map<number, string>()
  for (const tier of TIERS) {
    let step = smallest
    while (step < n && !fits(every(step, tier.width), places, tier.width, size)) step *= 2
    const picked = every(step, tier.width)
    if (!fits(picked, places, tier.width, size)) continue
    for (const i of picked) if (!shownFrom.has(i)) shownFrom.set(i, tier.show)
  }
  return every(smallest, Infinity).map((index) => ({ index, show: shownFrom.get(index) }))
}

/**
 * A column of dots from the bottom row up. A dash of no length with a round cap is a dot, so one
 * line draws the column, and as the line grows its dots appear one by one.
 */
const topOf = (rows: number, bottom: number) => round(bottom - Math.max(0, rows - 1) * STEP - 0.5)
const isDrawn = (rows: number) => (rows < 0.5 ? "hidden" : "visible")

/**
 * One series over time as columns of dots, taller for more. Pointing at a date turns its column
 * solid and fades what came after. The geometry is computed from props, so the server renders the
 * finished chart at any width.
 */
export function DotChart({
  points,
  label,
  formatValue,
  formatDate,
  height = 240,
  yAxis = true,
  color = "var(--chart-1, var(--primary))",
  currency = "USD",
  locale = "en-US",
  className,
  ...props
}: DotChartProps) {
  const id = React.useId()
  const plotRef = React.useRef<HTMLDivElement>(null)
  const dotsRef = React.useRef<HTMLDivElement>(null)
  const tipRef = React.useRef<HTMLDivElement>(null)
  const inView = useInView(plotRef, { once: true, amount: 0.3 })
  const reduce = useReducedMotion()
  const [active, setActive] = React.useState<{ index: number; by: "pointer" | "keyboard" } | null>(null)

  const chart = React.useMemo(() => {
    // One reading per moment, the last one given, oldest first.
    const byTime = new Map<number, DotChartPoint>()
    for (const point of points) {
      const time = parseDate(point.date)
      if (Number.isFinite(time) && Number.isFinite(point.value)) byTime.set(time, point)
    }
    const times = [...byTime.keys()].sort((a, b) => a - b)
    const start = times[0] ?? 0
    const span = (times.at(-1) ?? 0) - start
    const readings = times.map((time) => ({ ...byTime.get(time)!, time, x: span ? (time - start) / span : 0.5 }))

    const rows = Math.max(4, Math.floor((height - X_AXIS - TOP) / STEP))
    const ticks = niceTicks(Math.max(0, ...readings.map((r) => r.value)))
    const top = ticks.at(-1)!
    // Anything above zero keeps a dot, so little never looks like none.
    const rowsOf = (value: number) => (value > 0 ? Math.max(1, Math.round((value / top) * rows)) : 0)

    // Each column shows the reading nearest its date. Averages would show values nobody had.
    const plots = DENSITIES.map((density) => {
      let nearest = 0
      const columns = !readings.length
        ? []
        : Array.from({ length: density.columns }, (_, c) => {
            const x = c / (density.columns - 1)
            while (
              nearest < readings.length - 1 &&
              Math.abs(readings[nearest + 1]!.x - x) <= Math.abs(readings[nearest]!.x - x)
            )
              nearest++
            return { reading: nearest, rows: rowsOf(readings[nearest]!.value) }
          })
      return { ...density, cells: columns, stops: [...new Set(columns.map((column) => column.reading))] }
    })

    const dates = dateFormats(times, locale)
    const axisDate = formatDate ?? dates.axis
    const texts = readings.map((reading) => axisDate(reading.date))
    const size = labelWidth(texts.reduce((a, b) => (b.length > a.length ? b : a), ""))
    const compact = new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      notation: "compact",
      maximumSignificantDigits: Math.min(21, Math.max(1, ...ticks.map(significant))),
    })
    const full = new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      ...(readings.every((r) => Number.isInteger(r.value))
        ? { minimumFractionDigits: 0, maximumFractionDigits: 0 }
        : {}),
    })

    return {
      readings,
      plots,
      ticks,
      plotHeight: TOP + rows * STEP,
      y: (value: number) => TOP + rows * STEP * (1 - value / top),
      labels: axisLabels(readings, size).map((l) => ({ ...l, text: texts[l.index]! })),
      tickText: formatValue ?? ((n: number) => compact.format(n)),
      valueText: formatValue ?? ((n: number) => full.format(n)),
      dateText: formatDate ?? dates.full,
    }
  }, [points, height, formatValue, formatDate, currency, locale])

  const { readings, plots, ticks, plotHeight, y } = chart
  const count = readings.length
  const index = active && active.index < count ? active.index : null
  const bottom = plotHeight - STEP / 2

  // New readings grow or shrink each column from where it stands, a little later towards the right.
  // React has already drawn the end of it, and one animation moves every column there.
  const standing = React.useRef<number[][] | null>(null)
  React.useLayoutEffect(() => {
    const goal = plots.map((plot) => plot.cells.map((column) => column.rows))
    const from = standing.current
    const lines = plots.map((_, p) => [
      ...(dotsRef.current?.querySelectorAll<SVGLineElement>(`[data-density="${p}"] [data-column]`) ?? []),
    ])
    function draw(at: number[][]) {
      standing.current = at
      at.forEach((columns, p) =>
        columns.forEach((rows, c) => {
          const line = lines[p]?.[c]
          line?.setAttribute("y2", String(topOf(rows, bottom)))
          line?.setAttribute("visibility", isDrawn(rows))
        })
      )
    }
    const isSame = from?.every((columns, p) => columns.every((rows, c) => rows === goal[p]?.[c]))
    if (!from || isSame || reduce) {
      draw(goal)
      return
    }
    const move = (progress: number) =>
      draw(
        goal.map((columns, p) =>
          columns.map((rows, c) => {
            const start = from[p]?.[c] ?? 0
            const own = Math.min(1, Math.max(0, progress * 1.5 - (0.5 * c) / columns.length))
            return own === 1 ? rows : start + (rows - start) * (1 - (1 - own) ** 3)
          })
        )
      )
    move(0)
    const controls = animate(0, 1, { duration: 0.7, ease: "linear", onUpdate: move })
    return () => controls.stop()
  }, [plots, bottom, reduce])

  // The tooltip sits beside its column, on the side with room, and never leaves the plot.
  React.useLayoutEffect(() => {
    const tip = tipRef.current
    const plot = plotRef.current
    if (!tip || !plot || index === null) return
    const width = plot.clientWidth
    const x = chart.readings[index]!.x * width
    const size = tip.offsetWidth
    const left = x + 12 + size <= width ? x + 12 : x - 12 - size
    tip.style.left = `${Math.max(0, Math.min(left, width - size))}px`
  }, [index, chart])

  // A tap anywhere outside the chart hides the reading. Blur is not enough, because iOS keeps focus
  // where it is when plain text is tapped.
  const reading = index !== null
  React.useEffect(() => {
    if (!reading) return
    function onPointerDown(event: PointerEvent) {
      if (!plotRef.current?.contains(event.target as Node)) setActive(null)
    }
    document.addEventListener("pointerdown", onPointerDown)
    return () => document.removeEventListener("pointerdown", onPointerDown)
  }, [reading])

  /** The plot that CSS shows at this width. */
  const plotAt = (width: number) => plots.findLast((plot) => width >= plot.from) ?? plots[0]!

  function pointAt(event: React.PointerEvent<HTMLDivElement>) {
    if (!count) return
    const rect = event.currentTarget.getBoundingClientRect()
    const { cells } = plotAt(rect.width)
    const column = Math.floor(((event.clientX - rect.left) / rect.width) * cells.length)
    setActive({ index: cells[Math.max(0, Math.min(column, cells.length - 1))]!.reading, by: "pointer" })
  }

  function onKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (!count) return
    if (event.key === "Escape" && index !== null) {
      event.preventDefault()
      setActive(null)
      return
    }
    // The keys stop at the readings that have a column, so each press moves the solid one.
    const { stops } = plotAt(event.currentTarget.clientWidth)
    const last = stops.length - 1
    const at = index === null ? last : stops.findLastIndex((stop) => stop <= index)
    const jump = Math.max(2, Math.round(stops.length / 10))
    const moves: Record<string, number> = {
      ArrowLeft: at - 1,
      ArrowRight: at + 1,
      PageUp: at - jump,
      PageDown: at + jump,
      Home: 0,
      End: last,
    }
    const to = moves[event.key]
    if (to === undefined) return
    event.preventDefault()
    setActive({ index: stops[Math.max(0, Math.min(to, last))]!, by: "keyboard" })
  }

  return (
    <div
      data-slot="dot-chart"
      className={cn(
        "relative grid w-full min-w-0 text-xs",
        yAxis ? "grid-cols-[auto_minmax(0,1fr)]" : "grid-cols-[minmax(0,1fr)]",
        className
      )}
      {...props}
    >
      {yAxis ? (
        <div
          aria-hidden
          className="text-muted-foreground grid pr-3 text-right tabular-nums"
          style={{ height: plotHeight }}
        >
          {ticks.map((tick) => (
            <span
              key={tick}
              suppressHydrationWarning
              className="col-start-1 row-start-1 self-start leading-4 whitespace-nowrap"
              style={{ marginTop: `calc(${round(y(tick))}px - 0.5rem)` }}
            >
              {chart.tickText(tick)}
            </span>
          ))}
        </div>
      ) : null}

      <div
        ref={plotRef}
        role="group"
        aria-roledescription="chart"
        suppressHydrationWarning
        aria-label={label}
        aria-describedby={count ? `${id}-hint` : undefined}
        tabIndex={count ? 0 : undefined}
        onPointerDown={pointAt}
        onPointerMove={pointAt}
        onPointerLeave={(event) => {
          // A tap keeps its reading until the next tap.
          if (event.pointerType !== "touch") setActive(null)
        }}
        onPointerCancel={() => setActive(null)}
        onKeyDown={onKeyDown}
        onFocus={(event) => {
          if (count && event.currentTarget.matches(":focus-visible"))
            setActive({ index: index ?? count - 1, by: "keyboard" })
        }}
        onBlur={() => setActive(null)}
        className="focus-visible:ring-ring/50 @container relative touch-pan-y touch-pinch-zoom rounded-sm outline-none focus-visible:ring-[3px]"
        style={{ height: plotHeight }}
      >
        {/* Print shows the finished chart, even one that was never scrolled into view. */}
        <motion.div
          ref={dotsRef}
          aria-hidden
          className="pointer-events-none absolute inset-0 print:[clip-path:none]!"
          initial={{ clipPath: HIDDEN }}
          animate={{ clipPath: inView ? SHOWN : HIDDEN }}
          transition={reduce ? { duration: 0 } : { duration: 0.9, ease: EASE }}
        >
          {plots.map((plot, p) => (
            <svg
              key={plot.columns}
              data-density={p}
              className={cn("absolute inset-0 size-full overflow-visible", plot.show)}
            >
              <defs>
                {/* Strongest at the top of the plot, so the shape reads before the amount of ink. */}
                <linearGradient
                  id={`${id}-${p}`}
                  gradientUnits="userSpaceOnUse"
                  x1="0"
                  x2="0"
                  y1={TOP}
                  y2={plotHeight}
                >
                  <stop offset="0" style={{ stopColor: color }} />
                  <stop offset="1" style={{ stopColor: color, stopOpacity: 0.35 }} />
                </linearGradient>
              </defs>
              {Array.from({ length: plot.columns }, (_, c) => {
                const column = plot.cells[c]
                const x = `${round(((c + 0.5) / plot.columns) * 100)}%`
                const isActive = index !== null && column?.reading === index
                return (
                  <g key={c} strokeWidth={4} strokeLinecap="round" strokeDasharray={`0 ${STEP}`}>
                    <line
                      x1={x}
                      x2={x}
                      y1={bottom}
                      y2={TOP + STEP / 2 - 0.5}
                      className="stroke-muted-foreground/15 forced-colors:hidden"
                    />
                    {column ? (
                      <line
                        data-column
                        data-active={isActive || undefined}
                        x1={x}
                        x2={x}
                        y1={bottom}
                        y2={topOf(column.rows, bottom)}
                        visibility={isDrawn(column.rows)}
                        className={cn(
                          "transition-opacity duration-150 motion-reduce:transition-none forced-colors:stroke-[CanvasText]!",
                          index !== null && column.reading > index && "opacity-35"
                        )}
                        style={{ stroke: isActive ? "var(--foreground)" : `url(#${id}-${p})` }}
                      />
                    ) : null}
                  </g>
                )
              })}
            </svg>
          ))}
        </motion.div>

        {index !== null ? (
          <div
            ref={tipRef}
            aria-hidden
            className="bg-popover text-popover-foreground pointer-events-none absolute top-0 z-10 w-max rounded-lg border px-3 py-2 shadow-md"
          >
            <p className="text-muted-foreground">{chart.dateText(readings[index]!.date)}</p>
            <p className="mt-0.5 text-sm font-medium tabular-nums">{chart.valueText(readings[index]!.value)}</p>
          </div>
        ) : null}

        {count === 0 ? (
          <p className="text-muted-foreground absolute inset-0 grid place-items-center text-sm">
            <span className="bg-card rounded-md px-2 py-1">No data</span>
          </p>
        ) : null}
      </div>

      {yAxis ? <span aria-hidden /> : null}
      <div
        // React keeps the server's class names, which fit the server's text. The key gives new text new labels.
        key={JSON.stringify(chart.labels)}
        aria-hidden
        className="text-muted-foreground @container relative"
        style={{ height: X_AXIS }}
      >
        {chart.labels.map(({ index: at, show, text }) => {
          const x = readings[at]!.x
          return (
            <span
              key={at}
              suppressHydrationWarning
              className={cn(
                "absolute top-1.5 leading-4 whitespace-nowrap",
                x !== 0 && x !== 1 && "-translate-x-1/2",
                x === 1 && "-translate-x-full",
                show !== "" && cn("hidden", show)
              )}
              style={{ left: `${x * 100}%` }}
            >
              {text}
            </span>
          )
        })}
      </div>

      {count ? (
        <>
          <p id={`${id}-hint`} hidden>
            Use the left and right arrow keys to move between dates, Page Up and Page Down to move
            in larger steps, and Home and End for the first and last.
          </p>
          <p aria-live="polite" aria-atomic className="sr-only">
            {active?.by === "keyboard" && index !== null
              ? `${chart.dateText(readings[index]!.date)}: ${chart.valueText(readings[index]!.value)}`
              : ""}
          </p>
          <div className="sr-only">
            <table>
              <caption suppressHydrationWarning>{label}</caption>
              <thead>
                <tr>
                  <th scope="col">Date</th>
                  <th scope="col">Value</th>
                </tr>
              </thead>
              <tbody>
                {readings.map((item) => (
                  <tr key={item.time}>
                    <th scope="row" suppressHydrationWarning>
                      {chart.dateText(item.date)}
                    </th>
                    <td suppressHydrationWarning>{chart.valueText(item.value)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      ) : null}
    </div>
  )
}
