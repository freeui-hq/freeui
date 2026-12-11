"use client"

import * as React from "react"
import { motion, useInView, useReducedMotion } from "motion/react"

import { cn } from "@/lib/utils"

/**
 * One reading: an ISO date or date-time such as "2026-11-03" or "2026-11-03T09:30", read as UTC
 * unless it has an offset, and its value.
 */
export type TimePoint = { date: string; value: number }

/** A named series. Points may come in any order; a series with no reading on a date skips it. */
export type ChartSeries = {
  id: string
  label: string
  points: TimePoint[]
  /** Any CSS colour. Defaults to the theme's --chart-N for the series' place in the list. */
  color?: string
}

export interface AreaChartProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** One or more time series, drawn in order. */
  series: ChartSeries[]
  /** Soft areas filled down to zero, or lines that fit the data. */
  variant?: "area" | "line"
  /** What the chart shows, for screen readers: "Portfolio value, last 12 months". */
  label: string
  /** Formats values on the axis, in the tooltip and in the table. */
  formatValue?: (value: number) => string
  /** Formats the ISO dates on the axis, in the tooltip and in the table. */
  formatDate?: (date: string) => string
  /** Height in px, date labels included. */
  height?: number
  /** Value labels on the left. */
  yAxis?: boolean
  /** The least difference the height stands for, in the values' own units, so that a small change looks small. Without it lines fit the data, however close together it is. */
  minRange?: number
  /** Horizontal grid lines at each value label. */
  grid?: boolean
  /** A legend above the chart. Defaults to true for two or more series. */
  legend?: boolean
  /** ISO 4217 currency for the default value format. */
  currency?: string
  /** Locale for the default value and date formats. */
  locale?: string
}

type Column = { date: string; time: number; x: number }
type Plotted = {
  id: string
  label: string
  color: string
  values: (number | undefined)[]
  line: string
  area: string
  /** A series with a single reading has no line, so it shows as a dot. */
  dot: { x: number; y: number } | null
}
type Active = { index: number; by: "pointer" | "keyboard" }

const EASE = [0.22, 1, 0.36, 1] as const
/** The band under the plot that holds the date labels, in px. */
const X_AXIS = 24
/** Room above the top value, so its label and a line that touches it stay whole, in px. */
const TOP = 8
/** The plot's viewBox width. The SVG stretches to the plot; strokes keep their width. */
const VIEW_WIDTH = 1000
/** The draw-in reveals the marks from the left. The clip reaches past the plot so strokes stay whole. */
const HIDDEN = "inset(-8px 105% -8px -8px)"
const SHOWN = "inset(-8px -5% -8px -8px)"
const DAY = 86_400_000
const LABEL_GAP = 12
/** Date labels are 12px text; this overestimates their width so they never touch. */
const labelWidth = (text: string) => text.length * 7 + 4
/** The widest tier has no room for more labels than this, however short their text. */
const MOST_LABELS = 42

// Themes without --chart-N tokens still give each series a distinct colour.
const FALLBACKS = [
  "var(--primary)",
  "var(--muted-foreground)",
  "color-mix(in srgb, var(--primary) 50%, var(--foreground))",
  "color-mix(in srgb, var(--primary) 40%, var(--muted-foreground))",
  "var(--foreground)",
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

/**
 * Round ticks that cover min to max in about `count` steps of 1, 2, 2.5 or 5 times a power of ten.
 * Only exact arithmetic, so every JavaScript engine picks the same ticks and hydration matches.
 */
function niceTicks(min: number, max: number, count: number) {
  if (min === max) {
    const pad = Math.abs(min) / 10 || 1
    min -= pad
    max += pad
  }
  const raw = (max - min) / count
  let power = 1
  while (power * 10 <= raw) power *= 10
  while (power > raw) power /= 10
  const step = [1, 2, 2.5, 5, 10].map((n) => n * power).find((s) => s >= raw) ?? 10 * power
  const ticks: number[] = []
  for (let k = Math.floor(min / step); k <= Math.ceil(max / step); k++)
    ticks.push(Number((k * step).toPrecision(12)))
  return ticks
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
function fits(indices: number[], columns: Column[], width: number, size: number) {
  let end = -Infinity
  for (const i of indices) {
    const x = columns[i]!.x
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
function axisLabels(columns: Column[], size: number) {
  const n = columns.length
  const every = (step: number, width: number) => {
    const picked: number[] = []
    for (let i = n - 1; i >= 0; i -= step) picked.unshift(i)
    // A label that would hang off the left edge is left out, rather than the whole tier.
    while (picked.length > 1 && columns[picked[0]!]!.x > 0 && columns[picked[0]!]!.x * width < size / 2) picked.shift()
    return picked
  }
  let smallest = 1
  while (n / smallest > MOST_LABELS) smallest *= 2
  const shownFrom = new Map<number, string>()
  for (const tier of TIERS) {
    let step = smallest
    while (step < n && !fits(every(step, tier.width), columns, tier.width, size)) step *= 2
    const picked = every(step, tier.width)
    if (!fits(picked, columns, tier.width, size)) continue
    for (const i of picked) if (!shownFrom.has(i)) shownFrom.set(i, tier.show)
  }
  return every(smallest, Infinity).map((index) => ({ index, show: shownFrom.get(index) }))
}

/**
 * A responsive time-series chart: soft areas or lines, round value labels, a few dates that never
 * collide, and a crosshair tooltip for every series at a date, by pointer or by arrow keys. The
 * geometry is computed from props, so the server renders the finished chart at any width.
 */
export function AreaChart({
  series,
  variant = "area",
  label,
  formatValue,
  formatDate,
  height = 240,
  minRange = 0,
  yAxis = true,
  grid = true,
  legend,
  currency = "USD",
  locale = "en-US",
  className,
  ...props
}: AreaChartProps) {
  const plotRef = React.useRef<HTMLDivElement>(null)
  const tipRef = React.useRef<HTMLDivElement>(null)
  const id = React.useId()
  const inView = useInView(plotRef, { once: true, amount: 0.4 })
  const reduce = useReducedMotion()
  const [active, setActive] = React.useState<Active | null>(null)

  const chart = React.useMemo(() => {
    const plotHeight = Math.max(height - X_AXIS, 4 * TOP)

    // Every distinct date across the series is a column; x runs from 0 to 1 in proportion to time.
    const firstDates = new Map<number, string>()
    const readings = series.map((s) => {
      const byTime = new Map<number, number>()
      for (const point of s.points) {
        const time = parseDate(point.date)
        if (Number.isNaN(time) || !Number.isFinite(point.value)) continue
        byTime.set(time, point.value)
        if (!firstDates.has(time)) firstDates.set(time, point.date)
      }
      return byTime
    })
    const times = [...firstDates.keys()].sort((a, b) => a - b)
    const start = times[0] ?? 0
    const span = (times.at(-1) ?? 0) - start
    const columns: Column[] = times.map((time) => ({
      date: firstDates.get(time)!,
      time,
      x: span ? (time - start) / span : 0.5,
    }))

    // Areas encode size, so their axis includes zero. Lines fit the data.
    const values = readings.flatMap((byTime) => [...byTime.values()])
    let min = Infinity
    let max = -Infinity
    for (const value of values) {
      min = Math.min(min, value)
      max = Math.max(max, value)
    }
    if (variant === "area") {
      min = Math.min(min, 0)
      max = Math.max(max, 0)
    }
    // Values closer together than minRange sit in the middle of it.
    if (max - min < minRange) {
      const middle = (min + max) / 2
      min = middle - minRange / 2
      max = middle + minRange / 2
    }
    const ticks = values.length
      ? niceTicks(min, max, Math.max(2, Math.round((plotHeight - TOP) / 56)))
      : []
    const bottom = ticks[0] ?? 0
    const top = ticks.at(-1) ?? 1
    const y = (value: number) => TOP + ((top - value) / (top - bottom)) * (plotHeight - TOP)
    const zero = y(Math.min(Math.max(0, bottom), top))

    const lines: Plotted[] = series.map((s, i) => {
      const byTime = readings[i]!
      const columnValues = times.map((time) => byTime.get(time))
      const points = columns.flatMap((column, c) => {
        const value = columnValues[c]
        return value === undefined ? [] : [{ x: column.x, y: y(value) }]
      })
      const path = points
        .map((p, k) => `${k ? "L" : "M"}${round(p.x * VIEW_WIDTH)} ${round(p.y)}`)
        .join("")
      const first = points[0]
      const last = points.at(-1)
      return {
        id: s.id,
        label: s.label,
        color: s.color ?? `var(--chart-${(i % 5) + 1}, ${FALLBACKS[i % 5]})`,
        values: columnValues,
        line: points.length > 1 ? path : "",
        area:
          points.length > 1 && first && last
            ? `${path}L${round(last.x * VIEW_WIDTH)} ${round(zero)}L${round(first.x * VIEW_WIDTH)} ${round(zero)}Z`
            : "",
        dot: points.length === 1 ? points[0]! : null,
      }
    })

    const dates = dateFormats(times, locale)
    const axisDate = formatDate ?? dates.axis
    const texts = columns.map((column) => axisDate(column.date))
    const size = labelWidth(texts.reduce((a, b) => (b.length > a.length ? b : a), ""))
    const whole = values.every(Number.isInteger)
    const compact = new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      notation: "compact",
      maximumSignificantDigits: Math.min(21, Math.max(1, ...ticks.map(significant))),
    })
    const full = new Intl.NumberFormat(
      locale,
      whole
        ? { style: "currency", currency, minimumFractionDigits: 0, maximumFractionDigits: 0 }
        : { style: "currency", currency }
    )

    return {
      plotHeight,
      columns,
      lines,
      ticks,
      y,
      zero,
      labels: axisLabels(columns, size).map((label) => ({ ...label, text: texts[label.index]! })),
      tickText: formatValue ?? ((n: number) => compact.format(n)),
      valueText: formatValue ?? ((n: number) => full.format(n)),
      dateText: formatDate ?? dates.full,
    }
  }, [series, variant, height, minRange, formatValue, formatDate, currency, locale])

  const { plotHeight, columns, lines, ticks, y } = chart
  const count = columns.length
  const index = active && active.index < count ? active.index : null
  const showLegend = legend ?? series.length > 1

  // The tooltip sits beside the crosshair, on the side with room, and never leaves the plot. When
  // neither side has room, it moves above or below the points it describes instead of covering them.
  React.useLayoutEffect(() => {
    const tip = tipRef.current
    const plot = plotRef.current
    if (!tip || !plot || index === null) return
    const width = plot.clientWidth
    const x = chart.columns[index]!.x * width
    const size = tip.offsetWidth
    const after = x + 12
    const before = x - 12 - size
    const useAfter = chart.columns[index]!.x <= 0.5 ? after + size <= width : before < 0
    const left = Math.max(0, Math.min(useAfter ? after : before, width - size))
    let top = 0
    if (left < x + 8 && left + size > x - 8) {
      const ys = chart.lines.flatMap((line) => {
        const value = line.values[index]
        return value === undefined ? [] : [chart.y(value)]
      })
      const fitsAbove = Math.min(...ys) - 10 >= tip.offsetHeight
      const fitsBelow = Math.max(...ys) + 10 + tip.offsetHeight <= chart.plotHeight
      if (!fitsAbove && fitsBelow) top = chart.plotHeight - tip.offsetHeight
    }
    tip.style.left = `${left}px`
    tip.style.top = `${top}px`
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

  function readout(at: number) {
    const parts = lines.flatMap((line) => {
      const value = line.values[at]
      return value === undefined ? [] : [`${line.label} ${chart.valueText(value)}`]
    })
    return `${chart.dateText(columns[at]!.date)}: ${parts.join(", ")}`
  }

  function pointAt(event: React.PointerEvent<HTMLDivElement>) {
    if (!count) return
    const rect = event.currentTarget.getBoundingClientRect()
    const x = (event.clientX - rect.left) / rect.width
    let nearest = 0
    for (let i = 1; i < count; i++) {
      if (Math.abs(columns[i]!.x - x) < Math.abs(columns[nearest]!.x - x)) nearest = i
    }
    setActive({ index: nearest, by: "pointer" })
  }

  function onKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (!count) return
    if (event.key === "Escape" && index !== null) {
      event.preventDefault()
      setActive(null)
      return
    }
    const from = index ?? count - 1
    // Page Up and Page Down move a tenth of the dates, and always more than one.
    const jump = Math.max(2, Math.round(count / 10))
    const moves: Record<string, number> = {
      ArrowLeft: from - 1,
      ArrowRight: from + 1,
      PageUp: from - jump,
      PageDown: from + jump,
      Home: 0,
      End: count - 1,
    }
    const to = moves[event.key]
    if (to === undefined) return
    event.preventDefault()
    setActive({ index: Math.max(0, Math.min(to, count - 1)), by: "keyboard" })
  }

  const fade = `linear-gradient(black, rgb(0 0 0 / 0.15) ${round((chart.zero / plotHeight) * 100)}%, black)`
  const activeX = index === null ? 0 : columns[index]!.x * 100

  return (
    <div
      data-slot="area-chart"
      data-variant={variant}
      className={cn(
        "relative grid w-full min-w-0 text-xs",
        yAxis ? "grid-cols-[auto_minmax(0,1fr)]" : "grid-cols-[minmax(0,1fr)]",
        className
      )}
      {...props}
    >
      {showLegend ? (
        <ul className="text-muted-foreground col-span-full mb-4 flex flex-wrap items-center gap-x-4 gap-y-1.5">
          {lines.map((line) => (
            <li key={line.id} className="flex items-center gap-1.5">
              <span
                aria-hidden
                className={variant === "area" ? "size-2.5 rounded-[3px]" : "h-0.5 w-3 rounded-full"}
                style={{ background: line.color }}
              />
              {line.label}
            </li>
          ))}
        </ul>
      ) : null}

      {yAxis ? (
        <div
          aria-hidden
          className="text-muted-foreground grid pr-2 text-right tabular-nums"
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
          if (
            count &&
            event.target === event.currentTarget &&
            event.currentTarget.matches(":focus-visible")
          ) {
            setActive({ index: index ?? count - 1, by: "keyboard" })
          }
        }}
        onBlur={() => setActive(null)}
        className="focus-visible:ring-ring/50 relative touch-pan-y touch-pinch-zoom rounded-sm outline-none focus-visible:ring-[3px]"
        style={{ height: plotHeight }}
      >
        {grid
          ? ticks.map((tick) => (
              <div
                key={tick}
                aria-hidden
                className={cn(
                  "pointer-events-none absolute inset-x-0 border-t",
                  tick === 0 ? "border-muted-foreground/35" : "border-border"
                )}
                style={{ top: Math.round(y(tick)) }}
              />
            ))
          : null}

        {/* Print shows the finished chart, even one that was never scrolled into view. */}
        <motion.div
          aria-hidden
          className="pointer-events-none absolute inset-0 print:[clip-path:none]!"
          initial={{ clipPath: HIDDEN }}
          animate={{ clipPath: inView ? SHOWN : HIDDEN }}
          transition={reduce ? { duration: 0 } : { duration: 0.7, ease: EASE }}
        >
          {variant === "area" ? (
            <svg
              viewBox={`0 0 ${VIEW_WIDTH} ${plotHeight}`}
              preserveAspectRatio="none"
              className="absolute inset-0 size-full overflow-visible"
              style={{ maskImage: fade }}
            >
              {lines.map((line) =>
                line.area ? (
                  <path
                    key={line.id}
                    d={line.area}
                    style={{ fill: line.color }}
                    fillOpacity={0.24}
                  />
                ) : null
              )}
            </svg>
          ) : null}
          <svg
            viewBox={`0 0 ${VIEW_WIDTH} ${plotHeight}`}
            preserveAspectRatio="none"
            className="absolute inset-0 size-full overflow-visible"
          >
            {lines.map((line) =>
              line.line ? (
                <path
                  key={line.id}
                  d={line.line}
                  fill="none"
                  style={{ stroke: line.color }}
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  vectorEffect="non-scaling-stroke"
                />
              ) : null
            )}
          </svg>
          {lines.map((line) =>
            line.dot ? (
              <span
                key={line.id}
                className="ring-background absolute size-2.5 -translate-1/2 rounded-full ring-2"
                style={{
                  left: `${line.dot.x * 100}%`,
                  top: round(line.dot.y),
                  background: line.color,
                }}
              />
            ) : null
          )}
        </motion.div>

        {index !== null ? (
          <>
            <span
              aria-hidden
              className="bg-muted-foreground/40 pointer-events-none absolute inset-y-0 w-px"
              style={{ left: `calc(${activeX}% - 0.5px)` }}
            />
            {lines.map((line) => {
              const value = line.values[index]
              return value === undefined ? null : (
                <span
                  key={line.id}
                  aria-hidden
                  className="ring-background pointer-events-none absolute size-2.5 -translate-1/2 rounded-full ring-2"
                  style={{ left: `${activeX}%`, top: round(y(value)), background: line.color }}
                />
              )
            })}
            <div
              ref={tipRef}
              aria-hidden
              className="bg-popover text-popover-foreground pointer-events-none absolute top-0 z-10 w-max min-w-32 rounded-lg border px-3 py-2 shadow-md"
            >
              <p className="text-muted-foreground mb-1.5">{chart.dateText(columns[index]!.date)}</p>
              <ul className="grid gap-1">
                {lines.map((line) => {
                  const value = line.values[index]
                  return value === undefined ? null : (
                    <li key={line.id} className="flex items-center gap-2">
                      <span
                        className="h-0.5 w-3 shrink-0 rounded-full"
                        style={{ background: line.color }}
                      />
                      <span className="text-muted-foreground">{line.label}</span>
                      <span className="text-foreground ml-auto pl-4 font-medium tabular-nums">
                        {chart.valueText(value)}
                      </span>
                    </li>
                  )
                })}
              </ul>
            </div>
          </>
        ) : null}

        {count === 0 ? (
          <p className="text-muted-foreground absolute inset-0 grid place-items-center text-sm">
            No data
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
          const x = columns[at]!.x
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
            {active?.by === "keyboard" && index !== null ? readout(index) : ""}
          </p>
          <div className="sr-only">
            <table>
              <caption suppressHydrationWarning>{label}</caption>
              <thead>
                <tr>
                  <th scope="col">Date</th>
                  {lines.map((line) => (
                    <th key={line.id} scope="col">
                      {line.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {columns.map((column, c) => (
                  <tr key={column.time}>
                    <th scope="row" suppressHydrationWarning>
                      {chart.dateText(column.date)}
                    </th>
                    {lines.map((line) => {
                      const value = line.values[c]
                      return (
                        <td key={line.id} suppressHydrationWarning>
                          {value === undefined ? "" : chart.valueText(value)}
                        </td>
                      )
                    })}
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
