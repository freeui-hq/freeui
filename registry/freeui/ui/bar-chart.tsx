"use client"

import * as React from "react"
import { motion, useInView, useReducedMotion } from "motion/react"

import { cn } from "@/lib/utils"

/**
 * One group of bars on the x axis, such as a month, with a value for each key. A partial group is
 * a period still under way, such as this month so far: its bars are hatched, and the tooltip and
 * the table say so.
 */
export type BarGroup = { label: string; values: Record<string, number>; partial?: boolean }

/** One series: a bar in every group. Defaults to the theme's chart colours in order. */
export type BarKey = { id: string; label: string; color?: string }

export interface BarChartProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** Groups from left to right, such as months. */
  data: BarGroup[]
  /** The bars in each group, in order. A key missing from a group's values counts as 0. */
  keys: BarKey[]
  /** Accessible name of the chart, also the caption of the data table screen readers get. */
  label: string
  /** Formats values in the tooltip, the table and on the axis. Defaults to currency, compact on the axis. */
  formatValue?: (value: number) => string
  /** Height of the plot in px. Given more height, such as flex-1 in a taller card, the plot grows to fill it. */
  height?: number
  /** Currency of the default format. */
  currency?: string
  /** Locale of the default format. */
  locale?: string
  /** What a partial group is called, in the legend and after its name in the tooltip and the table. */
  partialLabel?: string
}

type Spot = { left: number; top: number }

/** Where the tooltip waits, unseen, until it has been measured. */
const UNPLACED: React.CSSProperties = { left: 0, top: 0, visibility: "hidden" }

const EASE = [0.22, 1, 0.36, 1] as const
/** Widest a bar gets, and the space between bars in a group, in px. */
const BAR_WIDTH = 28
const BAR_GAP = 3
/** Space between the tooltip and the bars it describes, in px. */
const OFFSET = 8

/** Stripes of the bar's colour over a pale wash of it, for a period still under way. */
const hatch = (color: string) =>
  `repeating-linear-gradient(-45deg, ${color} 0 2px, color-mix(in srgb, ${color} 30%, transparent) 2px 6px)`

// --chart-1 to --chart-5 where the theme has them. Some themes have none, so each falls back to
// a colour built from tokens every shadcn/ui theme defines.
const FALLBACKS = [
  "var(--primary)",
  "var(--muted-foreground)",
  "color-mix(in srgb, var(--primary) 50%, var(--foreground))",
  "color-mix(in srgb, var(--muted-foreground) 45%, var(--foreground))",
  "color-mix(in srgb, var(--primary) 45%, var(--muted-foreground))",
]

/** The five chart colours, then tints and shades of them. */
function chartColor(index: number) {
  const base = `var(--chart-${(index % 5) + 1}, ${FALLBACKS[index % 5]})`
  const round = Math.floor(index / 5)
  if (round === 0) return base
  // The first round fades toward --muted-foreground, which every theme keeps readable on its
  // background. Toward --background it would sink into the card.
  const toward = round === 1 ? "var(--muted-foreground)" : round % 2 === 1 ? "var(--background)" : "var(--foreground)"
  return `color-mix(in srgb, ${base} ${round < 3 ? 60 : 35}%, ${toward})`
}

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(value, max))
const round = (value: number) => Math.round(value * 1000) / 1000

/**
 * About five evenly spaced round values from low to high. The magnitude is found by
 * multiplying rather than with Math.log10, which can differ in its last digit between engines
 * and so between the server and the browser.
 */
function niceTicks(low: number, high: number) {
  if (low === high) return [low]
  const rough = (high - low) / 5
  let magnitude = 1
  while (magnitude * 10 <= rough) magnitude *= 10
  while (magnitude > rough) magnitude /= 10
  const step = [1, 2, 2.5, 5, 10].map((m) => m * magnitude).find((s) => s >= rough) ?? magnitude * 10
  const first = Math.floor(low / step)
  const last = Math.ceil(high / step)
  return Array.from({ length: last - first + 1 }, (_, i) => Number(((first + i) * step).toPrecision(12)))
}

/**
 * Container queries that hide all but every second, third, … group label once the axis is too
 * narrow for all of them, keeping the last, and that pull the first and last label in from the
 * ends once a label is wider than its column. A label is about 0.62em a character and needs 0.8em
 * of space beside it. em in a container query is the axis's own font size, so this holds at any
 * width before any script runs.
 */
function thinningCss(key: string, count: number, chars: number) {
  const width = chars * 0.62
  const room = count * (width + 0.8)
  const axis = `[data-thin="${key}"]`
  let css = `@container (width < ${(count * width).toFixed(2)}em){${axis}>:first-child{justify-content:flex-start}${axis}>:last-child{justify-content:flex-end}}`
  for (let step = 2; step <= count; step++) {
    const below = (room / (step - 1)).toFixed(2)
    const from = (room / step).toFixed(2)
    const query = step < count ? `(${from}em <= width < ${below}em)` : `(width < ${below}em)`
    css += `@container ${query}{${axis}>:not(:nth-last-child(${step}n+1)){visibility:hidden}}`
  }
  return css
}

/**
 * Beside the group's bars on the side with room, level with their top. When neither side has
 * room, above the bars, rising over the legend if it must. It may cover the axis and the legend
 * but stays inside the chart, so a parent that clips its overflow never cuts it off.
 */
function placeTooltip(plot: HTMLElement, tooltip: HTMLElement, bars: HTMLElement, reach: number): Spot {
  const area = plot.getBoundingClientRect()
  const frame = (plot.closest('[data-slot="bar-chart"]') ?? plot).getBoundingClientRect()
  const box = bars.getBoundingClientRect()
  const width = tooltip.offsetWidth
  const height = tooltip.offsetHeight
  const minX = frame.left - area.left
  const maxX = frame.right - area.left - width
  const barsTop = area.height * reach
  const top = Math.max(0, Math.min(barsTop, area.height - height))
  const right = box.right - area.left + OFFSET
  if (right <= maxX) return { left: right, top }
  const left = box.left - area.left - OFFSET - width
  if (left >= minX) return { left, top }
  return {
    left: clamp(box.left - area.left + box.width / 2 - width / 2, minX, Math.max(minX, maxX)),
    top: Math.max(frame.top - area.top, barsTop - OFFSET - height),
  }
}

/**
 * Grouped bars, one group per period and one bar per key, with a legend, a tooltip per group and
 * a data table for screen readers. The plot is one tab stop: arrow keys, Home and End move
 * between groups and announce them. Bars grow in once, the first time the chart is in view.
 */
export function BarChart({
  data,
  keys,
  label,
  formatValue,
  height = 240,
  currency = "USD",
  locale = "en-US",
  partialLabel = "so far",
  className,
  ...props
}: BarChartProps) {
  const plotRef = React.useRef<HTMLDivElement>(null)
  const tooltipRef = React.useRef<HTMLDivElement>(null)
  const inView = useInView(plotRef, { once: true, amount: 0.3 })
  const reduce = useReducedMotion()
  const hintId = React.useId()
  const [active, setActive] = React.useState<number | null>(null)
  const [spot, setSpot] = React.useState<Spot | null>(null)
  const [announcement, setAnnouncement] = React.useState("")

  const count = data.length
  const current = active !== null && active < count ? active : null
  const valueOf = (group: BarGroup, key: BarKey) => {
    const value = group.values[key.id]
    return value !== undefined && Number.isFinite(value) ? value : 0
  }
  const values = data.flatMap((group) => keys.map((key) => valueOf(group, key)))
  const whole = values.every(Number.isInteger)
  const format =
    formatValue ??
    new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      ...(whole ? { minimumFractionDigits: 0, maximumFractionDigits: 0 } : {}),
    }).format
  const formatTick =
    formatValue ??
    new Intl.NumberFormat(locale, { style: "currency", currency, notation: "compact", maximumSignificantDigits: 3 })
      .format

  const ticks = niceTicks(Math.min(0, ...values), Math.max(0, ...values))
  const low = ticks[0]!
  const span = ticks[ticks.length - 1]! - low || 1
  const percent = (value: number) => round(((value - low) / span) * 100)
  const zero = percent(0)
  const colors = keys.map((key, i) => key.color ?? chartColor(i))
  const chars = Math.max(1, ...data.map((group) => Array.from(group.label).length))
  const thin = `${count}-${chars}`
  const columns = { gridTemplateColumns: `repeat(${Math.max(count, 1)}, minmax(0, 1fr))` }
  // How far down the plot the active group's tallest bar ends, for the tooltip.
  const reach =
    current === null ? 0 : 1 - percent(Math.max(0, ...keys.map((key) => valueOf(data[current]!, key)))) / 100

  React.useLayoutEffect(() => {
    const plot = plotRef.current
    const tooltip = tooltipRef.current
    const bars = plot?.querySelector<HTMLElement>(`[data-group="${current}"] [data-bars]`)
    if (current === null || !plot || !tooltip || !bars) return
    const update = () => setSpot(placeTooltip(plot, tooltip, bars, reach))
    update()
    const observer = new ResizeObserver(update)
    observer.observe(plot)
    observer.observe(tooltip)
    return () => observer.disconnect()
  }, [current, reach])

  // A tap shows a group until the next tap anywhere else.
  React.useEffect(() => {
    if (current === null) return
    function onPointerDown(event: PointerEvent) {
      if (plotRef.current?.contains(event.target as Node)) return
      setActive(null)
      setAnnouncement("")
    }
    document.addEventListener("pointerdown", onPointerDown)
    return () => document.removeEventListener("pointerdown", onPointerDown)
  }, [current])

  const nameOf = (group: BarGroup) => (group.partial ? `${group.label}, ${partialLabel}` : group.label)
  const anyPartial = data.some((group) => group.partial)

  function show(index: number) {
    const group = data[index]!
    setActive(index)
    setAnnouncement(`${nameOf(group)}: ${keys.map((key) => `${key.label} ${format(valueOf(group, key))}`).join(", ")}`)
  }

  // The live region empties with the tooltip, so showing the same group again announces it again.
  function hide() {
    setActive(null)
    setAnnouncement("")
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape" && current !== null) {
      event.preventDefault()
      hide()
      return
    }
    // Left and right follow the screen. In right-to-left text the groups run leftward, so the two swap.
    const forward = getComputedStyle(event.currentTarget).direction === "rtl" ? -1 : 1
    const steps: Record<string, number> = { ArrowRight: forward, ArrowDown: 1, ArrowLeft: -forward, ArrowUp: -1 }
    const step = steps[event.key]
    let next: number
    if (event.key === "Home") next = 0
    else if (event.key === "End") next = count - 1
    else if (step) next = current === null ? (step > 0 ? 0 : count - 1) : current + step
    else return
    event.preventDefault()
    if (count) show(clamp(next, 0, count - 1))
  }

  return (
    <div data-slot="bar-chart" className={cn("flex w-full min-w-0 flex-col gap-4 text-xs", className)} {...props}>
      <ul aria-hidden className="flex flex-wrap items-center gap-x-4 gap-y-1 text-muted-foreground">
        {keys.map((key, i) => (
          <li key={key.id} className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-[3px]" style={{ background: colors[i] }} />
            {key.label}
          </li>
        ))}
        {anyPartial ? (
          <li className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-[3px]" style={{ background: hatch("var(--muted-foreground)") }} />
            <span className="first-letter:uppercase">{partialLabel}</span>
          </li>
        ) : null}
      </ul>

      <div className="grid flex-1 grid-cols-[auto_minmax(0,1fr)] grid-rows-[1fr_auto] gap-x-3">
        {/* Ticks are evenly spaced, so spreading the labels from top to bottom lines each one up
            with its grid line. The negative margins put the first and last label's middle on the
            plot's edges. */}
        <div
          aria-hidden
          className={cn(
            "-my-2 flex flex-col text-right leading-4 text-muted-foreground tabular-nums",
            ticks.length > 1 ? "justify-between" : "justify-end"
          )}
        >
          {[...ticks].reverse().map((tick) => (
            <span key={tick} suppressHydrationWarning className="whitespace-nowrap">
              {formatTick(tick)}
            </span>
          ))}
        </div>

        <div
          ref={plotRef}
          role="group"
          aria-roledescription="bar chart"
          suppressHydrationWarning
          aria-label={label}
          aria-describedby={count > 1 ? hintId : undefined}
          tabIndex={count ? 0 : undefined}
          onKeyDown={handleKeyDown}
          onFocus={(event) => {
            if (count && event.currentTarget.matches(":focus-visible")) show(current ?? 0)
          }}
          onBlur={hide}
          onPointerLeave={(event) => {
            if (event.pointerType !== "touch") hide()
          }}
          className="relative rounded-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
          style={{ minHeight: height }}
        >
          {ticks.map((tick) =>
            tick === 0 ? null : (
              <div
                key={tick}
                aria-hidden
                className="absolute inset-x-0 border-t border-dashed border-border"
                style={{ bottom: `${percent(tick)}%` }}
              />
            )
          )}

          <div className="absolute inset-0 grid" style={columns}>
            {data.map((group, i) => (
              <div
                key={i}
                data-group={i}
                className="relative flex justify-center px-[14%]"
                onPointerEnter={(event) => {
                  if (event.pointerType !== "touch") setActive(i)
                }}
                onPointerDown={(event) => {
                  if (event.pointerType === "touch") setActive(current === i ? null : i)
                }}
              >
                <div
                  aria-hidden
                  className={cn(
                    "absolute inset-y-0 inset-x-[6%] rounded-md bg-muted opacity-0 transition-opacity duration-150 motion-reduce:transition-none",
                    current === i && "opacity-100"
                  )}
                />
                <div
                  data-bars
                  className={cn(
                    "relative flex h-full w-full transition-opacity duration-150 motion-reduce:transition-none",
                    current !== null && current !== i && "opacity-50"
                  )}
                  style={{ gap: BAR_GAP, maxWidth: keys.length * (BAR_WIDTH + BAR_GAP) - BAR_GAP }}
                >
                  {keys.map((key, k) => {
                    const value = valueOf(group, key)
                    const size = `${round(Math.abs(percent(value) - zero))}%`
                    return (
                      <div key={key.id} className="relative h-full min-w-0 flex-1">
                        {/* Print shows every bar grown, even in a chart never scrolled into view.
                            Forced colours replace backgrounds with the page's own, so bars take
                            the text colour there. */}
                        {value === 0 ? null : (
                          <motion.div
                            data-partial={group.partial ? "" : undefined}
                            className={cn(
                              "absolute inset-x-0 min-h-0.5 print:[transform:none]! forced-colors:bg-[CanvasText]! forced-colors:bg-none!",
                              value > 0 ? "rounded-t-[4px]" : "rounded-b-[4px]"
                            )}
                            style={{
                              ...(value > 0 ? { bottom: `${zero}%` } : { top: `${round(100 - zero)}%` }),
                              height: size,
                              background: group.partial ? hatch(colors[k]!) : colors[k],
                              ...(group.partial ? { boxShadow: `inset 0 0 0 1px ${colors[k]}` } : {}),
                              transformOrigin: value > 0 ? "bottom" : "top",
                            }}
                            initial={{ scaleY: 0 }}
                            animate={{ scaleY: inView ? 1 : 0 }}
                            transition={reduce ? { duration: 0 } : { duration: 0.6, ease: EASE, delay: i * 0.05 }}
                          />
                        )}
                      </div>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>

          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 border-t border-muted-foreground/40"
            style={{ bottom: `${zero}%` }}
          />

          {count === 0 ? (
            <p className="absolute inset-0 grid place-items-center text-sm text-muted-foreground">No data</p>
          ) : null}

          {current === null ? null : (
            <div
              ref={tooltipRef}
              aria-hidden
              className="pointer-events-none absolute z-10 w-max min-w-36 rounded-lg border bg-popover px-3 py-2 text-popover-foreground shadow-lg transition-opacity duration-150 starting:opacity-0 motion-reduce:transition-none"
              style={spot ?? UNPLACED}
            >
              <p className="mb-1.5 font-medium">
                {data[current]!.label}
                {data[current]!.partial ? <span className="font-normal text-muted-foreground"> · {partialLabel}</span> : null}
              </p>
              <div className="grid grid-cols-[auto_1fr_auto] items-center gap-x-2 gap-y-1">
                {keys.map((key, k) => (
                  <React.Fragment key={key.id}>
                    <span className="size-2 rounded-[2px]" style={{ background: colors[k] }} />
                    <span className="text-muted-foreground">{key.label}</span>
                    <span className="text-right font-medium tabular-nums">{format(valueOf(data[current]!, key))}</span>
                  </React.Fragment>
                ))}
              </div>
            </div>
          )}
        </div>

        <div
          // React keeps the server's data-thin, which fits the server's labels. The key gives new labels a new axis.
          key={data.map((group) => group.label).join("\n")}
          aria-hidden
          suppressHydrationWarning
          data-thin={thin}
          className="@container col-start-2 grid pt-2 text-muted-foreground"
          style={columns}
        >
          {data.map((group, i) => (
            <span
              key={i}
              suppressHydrationWarning
              className={cn("flex justify-center whitespace-nowrap transition-colors", current === i && "text-foreground")}
            >
              {group.label}
            </span>
          ))}
        </div>
      </div>

      {count > 1 ? (
        <p id={hintId} hidden suppressHydrationWarning>
          Left and right arrow keys move from {data[0]!.label} to {data[count - 1]!.label}.
        </p>
      ) : null}
      {/* A table shrinks to its content, so sr-only on the table itself lets a long caption
          widen the page. The wrapper is the 1px box. */}
      <div className="sr-only">
        <table>
          <caption suppressHydrationWarning>{label}</caption>
          <thead>
            <tr>
              <td />
              {keys.map((key) => (
                <th key={key.id} scope="col">
                  {key.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((group, i) => (
              <tr key={i}>
                <th scope="row" suppressHydrationWarning>
                  {nameOf(group)}
                </th>
                {keys.map((key) => (
                  <td key={key.id} suppressHydrationWarning>
                    {format(valueOf(group, key))}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p aria-live="polite" aria-atomic="true" className="sr-only">
        {announcement}
      </p>
      {count > 1 ? (
        <style href={`fui-bar-chart-${thin}`} precedence="default">
          {thinningCss(thin, count, chars)}
        </style>
      ) : null}
    </div>
  )
}
