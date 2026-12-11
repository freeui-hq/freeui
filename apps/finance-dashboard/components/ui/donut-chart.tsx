"use client"

import * as React from "react"
import { motion, useInView, useReducedMotion } from "motion/react"

import { cn } from "@/lib/utils"

/** One part of the whole. Defaults to the theme's chart colours in order. */
export type Slice = { id: string; label: string; value: number; color?: string }

export interface DonutChartProps extends Omit<React.ComponentProps<"figure">, "children"> {
  /** The parts, drawn clockwise from 12 o'clock in this order. Zero and negative values get no slice. */
  data: Slice[]
  /** Accessible name of the chart. */
  label: string
  /** What the hole shows while no slice is highlighted. Defaults to the formatted total. */
  centerLabel?: React.ReactNode
  /** Formats values in the legend and the hole. Defaults to currency. */
  formatValue?: (value: number) => string
  /** Width of the donut in px. It shrinks to fit a narrower container. */
  size?: number
  /** Currency of the default format. */
  currency?: string
  /** Locale of the default format and the shares. */
  locale?: string
  /** Show the list of slices beside the ring. Turn it off when the page lists the slices itself. */
  legend?: boolean
  /** The highlighted slice, to control it from outside, such as from a list of your own. null highlights none. */
  active?: string | null
  /** Called when hovering, focusing or tapping in the chart asks to highlight a slice, and with null when that ends. */
  onActiveChange?: (id: string | null) => void
}

const EASE = [0.22, 1, 0.36, 1] as const
const TAU = Math.PI * 2
/** Radii of the ring and width of the gap between slices, in viewBox units. The box is 100 wide. */
const OUTER = 50
const INNER = 34
const GAP = 1.2
const OUTER_PAD = Math.asin(GAP / 2 / OUTER)
const INNER_PAD = Math.asin(GAP / 2 / INNER)
/** The narrowest slice drawn, so a tiny share stays visible and can be hovered. */
const MIN_ANGLE = (3 / 360) * TAU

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

/**
 * The angle of each slice: its share of the circle, except that a slice too small to see gets
 * MIN_ANGLE and the others give up the difference in proportion.
 */
function sweep(values: number[]) {
  const total = values.reduce((sum, value) => sum + value, 0)
  const shown = values.filter((value) => value > 0).length
  // With no total, or too many slices to give each the minimum, plain shares.
  if (!total || shown * MIN_ANGLE >= TAU) return values.map((value) => (total ? (value / total) * TAU : 0))
  const raised = new Set<number>()
  for (;;) {
    const rest = values.reduce((sum, value, i) => (raised.has(i) ? sum : sum + value), 0)
    const room = TAU - raised.size * MIN_ANGLE
    const angles = values.map((value, i) => (raised.has(i) ? MIN_ANGLE : (value / rest) * room))
    const small = angles.findIndex((angle, i) => values[i]! > 0 && !raised.has(i) && angle < MIN_ANGLE)
    if (small === -1) return angles
    raised.add(small)
  }
}

/**
 * Rounded to hundredths, so the path is the same string on the server and in every browser even
 * where their sines differ in the last digit.
 */
function point(radius: number, angle: number) {
  const x = Math.round((50 + radius * Math.sin(angle)) * 100) / 100
  const y = Math.round((50 - radius * Math.cos(angle)) * 100) / 100
  return `${x} ${y}`
}

/**
 * A slice of the ring from start to end, clockwise from 12 o'clock in radians, with half the gap
 * taken off each side so the gaps have parallel edges. A slice too thin for the gap at the inner
 * edge narrows to a point there.
 */
function segment(start: number, end: number) {
  const middle = (start + end) / 2
  const a0 = start + OUTER_PAD
  const a1 = end - OUTER_PAD
  const b0 = Math.min(start + INNER_PAD, middle)
  const b1 = Math.max(end - INNER_PAD, middle)
  const large = (from: number, to: number) => (to - from > Math.PI ? 1 : 0)
  return (
    `M${point(OUTER, a0)}A${OUTER} ${OUTER} 0 ${large(a0, a1)} 1 ${point(OUTER, a1)}` +
    `L${point(INNER, b1)}A${INNER} ${INNER} 0 ${large(b0, b1)} 0 ${point(INNER, b0)}Z`
  )
}

/** The whole ring, for one slice or an empty chart. The inner circle runs the other way to cut the hole. */
const RING =
  `M50 ${50 - OUTER}A${OUTER} ${OUTER} 0 1 1 50 ${50 + OUTER}A${OUTER} ${OUTER} 0 1 1 50 ${50 - OUTER}Z` +
  `M50 ${50 - INNER}A${INNER} ${INNER} 0 1 0 50 ${50 + INNER}A${INNER} ${INNER} 0 1 0 50 ${50 - INNER}Z`

/** A font size that fits a line of this many characters across the hole. */
const fit = (text: string) => `clamp(0.6875rem, ${Math.round(700 / Math.max(text.length, 4)) / 10}cqw, 1.75rem)`

/**
 * A ring of slices with a gap between them, the total in the hole and a legend with each value and
 * share. Hovering a slice or a legend row, focusing a row or tapping either highlights that slice,
 * dims the rest and shows it in the hole. The legend is the accessible list: one tab stop, with
 * arrow keys, Home and End between rows. The ring sweeps in once, the first time it is in view.
 * With `legend={false}`, `active` and `onActiveChange`, a list of your own takes the legend's place.
 */
export function DonutChart({
  data,
  label,
  centerLabel,
  formatValue,
  size = 200,
  currency = "USD",
  locale = "en-US",
  legend = true,
  active,
  onActiveChange,
  className,
  ...props
}: DonutChartProps) {
  const bodyRef = React.useRef<HTMLDivElement>(null)
  const ringRef = React.useRef<HTMLDivElement>(null)
  const inView = useInView(ringRef, { once: true, amount: 0.4 })
  const reduce = useReducedMotion()
  const maskId = React.useId()
  const [swept, setSwept] = React.useState(false)
  const [hovered, setHovered] = React.useState<string | null>(null)
  const [focused, setFocused] = React.useState<string | null>(null)
  const [pinned, setPinned] = React.useState<string | null>(null)
  const [stop, setStop] = React.useState(0)

  const parts = data.map((slice) => (Number.isFinite(slice.value) && slice.value > 0 ? slice.value : 0))
  const total = parts.reduce((sum, part) => sum + part, 0)
  const whole = data.every((slice) => Number.isInteger(slice.value))
  const format =
    formatValue ??
    new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      ...(whole ? { minimumFractionDigits: 0, maximumFractionDigits: 0 } : {}),
    }).format
  const percent = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 0 })
  const share = (part: number) => {
    const fraction = total ? part / total : 0
    return fraction > 0 && fraction < 0.005 ? `<${percent.format(0.01)}` : percent.format(fraction)
  }

  const angles = sweep(parts)
  const starts: number[] = []
  let cursor = 0
  for (const angle of angles) {
    starts.push(cursor)
    cursor += angle
  }
  const visible = parts.filter((part) => part > 0).length
  const slices = data.map((slice, i) => ({
    ...slice,
    color: slice.color ?? chartColor(i),
    path: !parts[i] ? null : visible === 1 ? RING : segment(starts[i]!, starts[i]! + angles[i]!),
    amount: format(slice.value),
    share: share(parts[i]!),
  }))
  const activeId = active === undefined ? (hovered ?? focused ?? pinned) : active
  const highlighted = slices.find((slice) => slice.id === activeId)
  const tabStop = clamp(stop, 0, Math.max(0, slices.length - 1))
  const totalText = format(total)

  // A tap highlights a slice until the next tap anywhere else.
  React.useEffect(() => {
    if (pinned === null) return
    function onPointerDown(event: PointerEvent) {
      if (bodyRef.current?.contains(event.target as Node)) return
      setPinned(null)
      onActiveChange?.(null)
    }
    document.addEventListener("pointerdown", onPointerDown)
    return () => document.removeEventListener("pointerdown", onPointerDown)
  }, [pinned, onActiveChange])

  // Mouse and pen hover, touch taps to pin. A tap also fires enter and leave, which are ignored.
  const pointer = (id: string) => ({
    onPointerEnter: (event: React.PointerEvent) => {
      if (event.pointerType === "touch") return
      setHovered(id)
      onActiveChange?.(id)
    },
    onPointerDown: (event: React.PointerEvent) => {
      if (event.pointerType !== "touch") return
      const next = pinned === id ? null : id
      setPinned(next)
      onActiveChange?.(next)
    },
  })
  const leave = (event: React.PointerEvent) => {
    if (event.pointerType === "touch") return
    setHovered(null)
    onActiveChange?.(null)
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLUListElement>) {
    const rows = Array.from(event.currentTarget.children) as HTMLElement[]
    const index = rows.indexOf(event.target as HTMLElement)
    const moves: Record<string, number> = {
      ArrowDown: index + 1,
      ArrowRight: index + 1,
      ArrowUp: index - 1,
      ArrowLeft: index - 1,
      Home: 0,
      End: rows.length - 1,
    }
    const next = moves[event.key]
    if (index === -1 || next === undefined) return
    event.preventDefault()
    rows[clamp(next, 0, rows.length - 1)]?.focus()
  }

  return (
    <figure data-slot="donut-chart" aria-label={label} className={cn("@container w-full", className)} {...props}>
      <div ref={bodyRef} className={cn("flex flex-col items-center gap-6", legend && "@md:flex-row @md:gap-8")}>
        <div ref={ringRef} className="@container relative aspect-square max-w-full shrink-0" style={{ width: size }}>
          <svg viewBox="0 0 100 100" aria-hidden className="block size-full overflow-visible" onPointerLeave={leave}>
            <mask id={maskId} maskUnits="userSpaceOnUse" x="-2" y="-2" width="104" height="104">
              {/* A circle with a stroke as wide as the ring reveals it clockwise. One dash as long as
                  the circle slides in as the offset runs from 1 to 0, and the gap after it is longer
                  than the circle, so no second dash shows at the end. It starts half a degree past
                  12 o'clock, inside the gap before the first slice. */}
              <g transform="rotate(-89.5 50 50)">
                <motion.circle
                  cx={50}
                  cy={50}
                  r={26}
                  fill="none"
                  stroke="white"
                  strokeWidth={52}
                  pathLength={1}
                  strokeDasharray="1 2"
                  initial={{ strokeDashoffset: 1 }}
                  animate={{ strokeDashoffset: inView ? 0 : 1 }}
                  transition={reduce ? { duration: 0 } : { duration: 0.7, ease: EASE }}
                  onAnimationComplete={() => {
                    if (inView) setSwept(true)
                  }}
                />
              </g>
            </mask>
            {/* The mask comes off once the sweep ends, so its seam at 12 o'clock never shows. Print
                drops it too, so a ring that was never scrolled into view still prints whole. */}
            <g mask={swept ? undefined : `url(#${maskId})`} className="print:[mask:none]">
              {total ? null : <path d={RING} className="fill-muted" />}
              {slices.map((slice) =>
                slice.path ? (
                  <path
                    key={slice.id}
                    d={slice.path}
                    fill={slice.color}
                    className={cn(
                      "transition-opacity duration-200 motion-reduce:transition-none",
                      highlighted && highlighted.id !== slice.id && "opacity-30"
                    )}
                    {...pointer(slice.id)}
                  />
                ) : null
              )}
            </g>
          </svg>
          <div className="pointer-events-none absolute inset-[18%] grid place-items-center text-center leading-tight">
            <div
              className={cn(
                "col-start-1 row-start-1 flex max-w-full flex-col items-center gap-0.5 transition-opacity duration-150 motion-reduce:transition-none",
                highlighted && "opacity-0"
              )}
            >
              {centerLabel ?? (
                <>
                  <span className="text-xs text-muted-foreground">Total</span>
                  {/* React keeps the server's font size, which fits the server's text. The key gives new text a new span. */}
                  <span
                    key={totalText}
                    suppressHydrationWarning
                    className="font-semibold tracking-tight tabular-nums"
                    style={{ fontSize: fit(totalText) }}
                  >
                    {totalText}
                  </span>
                </>
              )}
            </div>
            {highlighted ? (
              <div
                aria-hidden
                className="col-start-1 row-start-1 flex max-w-full flex-col items-center gap-0.5 transition-opacity duration-150 starting:opacity-0 motion-reduce:transition-none"
              >
                <span className="max-w-full truncate text-xs text-muted-foreground">{highlighted.label}</span>
                <span
                  key={highlighted.amount}
                  suppressHydrationWarning
                  className="font-semibold tracking-tight tabular-nums"
                  style={{ fontSize: fit(highlighted.amount) }}
                >
                  {highlighted.amount}
                </span>
                <span suppressHydrationWarning className="text-xs text-muted-foreground tabular-nums">
                  {highlighted.share}
                </span>
              </div>
            ) : null}
          </div>
        </div>

        {legend ? (
          <ul className="flex w-full min-w-0 flex-col gap-0.5 text-sm" onKeyDown={handleKeyDown} onPointerLeave={leave}>
            {slices.map((slice, i) => (
              <li
                key={slice.id}
                tabIndex={i === tabStop ? 0 : -1}
                suppressHydrationWarning
                aria-label={`${slice.label}, ${slice.amount}, ${slice.share}`}
                data-active={highlighted?.id === slice.id || undefined}
                onFocus={(event) => {
                  setStop(i)
                  if (!event.currentTarget.matches(":focus-visible")) return
                  setFocused(slice.id)
                  onActiveChange?.(slice.id)
                }}
                onBlur={() => {
                  if (focused === null) return
                  setFocused(null)
                  onActiveChange?.(null)
                }}
                {...pointer(slice.id)}
                className="grid grid-cols-[auto_minmax(0,1fr)_auto_2.75rem] items-center gap-x-3 rounded-md px-2 py-1.5 outline-none transition-colors pointer-coarse:min-h-11 focus-visible:ring-[3px] focus-visible:ring-ring/50 data-active:bg-muted"
              >
                <span aria-hidden className="size-2.5 rounded-full" style={{ background: slice.color }} />
                <span className="truncate">{slice.label}</span>
                <span suppressHydrationWarning className="tabular-nums">
                  {slice.amount}
                </span>
                <span suppressHydrationWarning className="text-right text-muted-foreground tabular-nums">
                  {slice.share}
                </span>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </figure>
  )
}
