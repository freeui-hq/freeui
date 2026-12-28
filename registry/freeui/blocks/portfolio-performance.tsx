"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { AreaChart, type TimePoint } from "@/registry/freeui/ui/area-chart"
import { DonutChart } from "@/registry/freeui/ui/donut-chart"
import { NumberTicker } from "@/registry/freeui/ui/number-ticker"
import { SegmentedControl } from "@/registry/freeui/ui/segmented-control"

/** How far back the card looks, counted from the latest value. ALL is the whole history. */
export type PortfolioRange = "1W" | "1M" | "3M" | "1Y" | "ALL"

/** One asset class and what it is worth now. */
export type AssetClass = { id: string; label: string; value: number }

export interface PortfolioPerformanceProps extends Omit<React.ComponentProps<"section">, "title" | "children"> {
  /** The portfolio's value by day, oldest first. The latest is its value now. A time without an offset is read as UTC. */
  history: TimePoint[]
  /** What each asset class is worth now, such as stocks, bonds and cash. */
  allocation: AssetClass[]
  /** The choices in the range control. */
  ranges?: PortfolioRange[]
  /** The range shown first. When it is not one of `ranges`, the longest range is. */
  defaultRange?: PortfolioRange
  title?: string
  /** Line under the heading. */
  description?: React.ReactNode
  /** Controls at the end of the header, such as a link to the accounts. */
  actions?: React.ReactNode
  /** Any CSS colour for the line while the range has not lost money. Defaults to the theme's --chart-1. A loss is drawn in --destructive. */
  lineColor?: string
  currency?: string
  locale?: string
}

type Direction = "up" | "down" | "flat"
type Reading = TimePoint & { time: number }
type Span = { days: number } | { months: number } | null

const DAY = 86_400_000

// A date, alone or with a time and an optional offset: 2026-12-09, 2026-12-09T16:00:00 or 2026-12-09T16:00:00-05:00.
const ISO_DATE = /^(\d{4}-\d{2}-\d{2})(?:[T ](\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?)(Z|[+-]\d{2}:\d{2})?)?$/

/**
 * The time an ISO date names, or NaN. A time without an offset is read as UTC, as a date alone is,
 * so the server and every browser agree on the day. Other formats, and days that do not exist such
 * as February 30, give NaN too, since engines read them differently.
 */
function timeOf(date: string) {
  const [, day = "", time, offset = "Z"] = ISO_DATE.exec(date) ?? []
  const midnight = Date.parse(day)
  if (!Number.isFinite(midnight) || new Date(midnight).toISOString().slice(0, 10) !== day) return Number.NaN
  return time ? Date.parse(`${day}T${time}${offset}`) : midnight
}

/** Each range: its label in the control, its name for screen readers, the words after the change and how far back it reaches. */
const RANGES: Record<PortfolioRange, { label: string; name: string; phrase: string; span: Span }> = {
  "1W": { label: "1W", name: "1 week", phrase: "past week", span: { days: 7 } },
  "1M": { label: "1M", name: "1 month", phrase: "past month", span: { months: 1 } },
  "3M": { label: "3M", name: "3 months", phrase: "past 3 months", span: { months: 3 } },
  "1Y": { label: "1Y", name: "1 year", phrase: "past year", span: { months: 12 } },
  ALL: { label: "All", name: "All time", phrase: "all time", span: null },
}
const ORDER = Object.keys(RANGES) as PortfolioRange[]

// Gains take the theme's --positive. Without one they keep the text colour, because --primary text
// falls below 4.5:1 on dark cards. Losses mix the destructive colour toward the text colour, which
// keeps 4.5:1 in light and dark themes.
const TONES: Record<Direction, string> = {
  up: "text-[color:var(--positive,var(--foreground))]",
  down: "text-[color-mix(in_srgb,var(--destructive)_75%,var(--foreground))]",
  flat: "text-muted-foreground",
}

const ARROWS: Record<Direction, string> = {
  up: "M6 9.5v-7M3 5.5l3-3 3 3",
  down: "M6 2.5v7M3 6.5l3 3 3-3",
  flat: "M2.5 6h7",
}

/** When a range ending at `end` starts. A month back from March 31 is the last day of February. */
function startOf(span: NonNullable<Span>, end: number) {
  if ("days" in span) return end - span.days * DAY
  const date = new Date(end)
  const year = date.getUTCFullYear()
  const month = date.getUTCMonth()
  const day = date.getUTCDate()
  const lastDay = new Date(Date.UTC(year, month - span.months + 1, 0)).getUTCDate()
  return Date.UTC(year, month - span.months, Math.min(day, lastDay)) + (end - Date.UTC(year, month, day))
}

/**
 * The readings a range shows. It starts from the last reading on or before the range's start, so
 * the change compares the value now with the value then. A history shorter than the range shows
 * whole, and `full` is false.
 */
function windowOf(readings: Reading[], range: PortfolioRange) {
  const span = RANGES[range].span
  const end = readings.at(-1)
  if (!span || !end) return { shown: readings, full: false }
  const start = startOf(span, end.time)
  let from = -1
  for (let i = 0; i < readings.length && readings[i]!.time <= start; i++) from = i
  return from === -1 ? { shown: readings, full: false } : { shown: readings.slice(from), full: true }
}

function Arrow({ direction }: { direction: Direction }) {
  return (
    <svg
      viewBox="0 0 12 12"
      fill="none"
      aria-hidden
      className={cn("size-[0.85em] shrink-0", direction === "up" && "text-[color:var(--positive,var(--primary))]")}
    >
      <path
        d={ARROWS[direction]}
        stroke="currentColor"
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/**
 * A portfolio's value in a card: the value now, its change over a range of 1W, 1M, 3M, 1Y or all
 * of it, a line of the value over that range, and the split by asset class as a donut. Changing
 * the range redraws the line, rolls the change and is announced.
 */
export function PortfolioPerformance({
  history,
  allocation,
  ranges = ORDER,
  defaultRange = "1Y",
  title = "Portfolio",
  description,
  actions,
  lineColor,
  currency = "USD",
  locale = "en-US",
  className,
  ...props
}: PortfolioPerformanceProps) {
  const headingId = React.useId()
  const [chosen, setChosen] = React.useState(defaultRange)
  // Nothing is announced until the range changes: what the card shows on arrival is not news.
  const [changed, setChanged] = React.useState(false)
  const range = ranges.includes(chosen) ? chosen : (ORDER.filter((r) => ranges.includes(r)).at(-1) ?? chosen)

  const readings: Reading[] = history
    .map((point) => ({ ...point, time: timeOf(point.date) }))
    .filter((point) => Number.isFinite(point.time) && Number.isFinite(point.value))
    .sort((a, b) => a.time - b.time)
  const { shown, full } = windowOf(readings, range)
  const first = shown[0]
  const last = shown.at(-1)
  const value = last?.value ?? 0
  const change = first && last ? last.value - first.value : 0
  const fraction = first && first.value > 0 ? change / first.value : null

  const whole = readings.every((reading) => Number.isInteger(reading.value))
  const money: Intl.NumberFormatOptions = {
    style: "currency",
    currency,
    ...(whole ? { minimumFractionDigits: 0, maximumFractionDigits: 0 } : {}),
  }
  const signedMoney: Intl.NumberFormatOptions = { ...money, signDisplay: "exceptZero" }
  const percent: Intl.NumberFormatOptions = { style: "percent", minimumFractionDigits: 2, maximumFractionDigits: 2 }
  const signedPercent: Intl.NumberFormatOptions = { ...percent, signDisplay: "exceptZero" }
  const format = (n: number, options: Intl.NumberFormatOptions) => new Intl.NumberFormat(locale, options).format(n)

  const amount = format(Math.abs(change), money)
  const direction: Direction = amount === format(0, money) ? "flat" : change > 0 ? "up" : "down"
  // A range the history covers reads "past month"; one it does not, and All, say since when.
  const phrase = full
    ? RANGES[range].phrase
    : first
      ? `since ${new Intl.DateTimeFormat(locale, { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" }).format(first.time)}`
      : RANGES.ALL.phrase
  const moved =
    direction === "flat"
      ? "no change"
      : `${direction} ${amount}${fraction === null ? "" : `, or ${format(Math.abs(fraction), percent)}`}`
  const sentence = (text: string) => text.charAt(0).toUpperCase() + text.slice(1)
  const summary = `${sentence(phrase)}: ${moved}, ${direction === "flat" ? "at" : "to"} ${format(value, money)}.`

  return (
    <section
      data-slot="portfolio-performance"
      aria-labelledby={headingId}
      className={cn(
        "@container flex min-w-0 flex-col gap-6 rounded-2xl border bg-card p-5 text-card-foreground shadow-lg inset-shadow-2xs shadow-black/5 inset-shadow-white/5 dark:shadow-black/30",
        className
      )}
      {...props}
    >
      {/* The heading's line is 2rem tall, whatever is at its end, so that cards beside each other line up. */}
      <div className="flex flex-wrap justify-between gap-x-4 gap-y-3">
        <div className="min-w-0 flex-auto">
          <h2 id={headingId} className="py-1.5 text-sm font-medium">
            {title}
          </h2>
          {description ? <p className="text-sm text-muted-foreground">{description}</p> : null}
        </div>
        {ranges.length > 1 ? (
          <SegmentedControl
            size="sm"
            // Where there is no room for it between the two, the actions keep to the title's line.
            className={cn("-my-0.5 self-start", actions && "@max-md:order-last")}
            aria-label="Time range"
            value={range}
            onValueChange={(next) => {
              setChosen(next as PortfolioRange)
              setChanged(true)
            }}
            options={ranges.map((r) => ({
              value: r,
              label: (
                <>
                  <span aria-hidden>{RANGES[r].label}</span>
                  <span className="sr-only">{RANGES[r].name}</span>
                </>
              ),
            }))}
          />
        ) : null}
        {actions ? <div className="flex min-h-8 shrink-0 flex-wrap items-center gap-2 self-start">{actions}</div> : null}
      </div>

      <div className={cn("grid gap-8", allocation.length && "@3xl:grid-cols-[minmax(0,1fr)_18rem]")}>
        <div className="flex min-w-0 flex-col gap-6">
          <dl>
            <dt className="text-xs text-muted-foreground">Total value</dt>
            <dd className="mt-1 text-3xl font-medium tracking-[-0.035em]">
              <NumberTicker value={value} format={money} locales={locale} />
            </dd>
            <dd className="mt-1.5 flex flex-wrap items-center gap-x-1.5 text-sm">
              <span aria-hidden className={cn("inline-flex items-center gap-1 font-medium", TONES[direction])}>
                <Arrow direction={direction} />
                <NumberTicker value={change} format={signedMoney} locales={locale} />
                {fraction === null ? null : (
                  <span className="inline-flex">
                    (<NumberTicker value={fraction} format={signedPercent} locales={locale} />)
                  </span>
                )}
              </span>
              <span aria-hidden suppressHydrationWarning className="text-muted-foreground">
                {phrase}
              </span>
              <span suppressHydrationWarning className="sr-only">{`${sentence(moved)}, ${phrase}`}</span>
            </dd>
          </dl>

          <AreaChart
            variant="line"
            label={`Portfolio value, ${phrase}`}
            series={[
              {
                id: "value",
                label: "Value",
                // The times as read here, written with their offset, so the chart reads the same days.
                points: shown.map((reading) => ({ date: new Date(reading.time).toISOString(), value: reading.value })),
                color: direction === "down" ? "var(--destructive)" : lineColor,
              },
            ]}
            currency={currency}
            locale={locale}
          />
        </div>

        {allocation.length ? (
          <div className="flex min-w-0 flex-col gap-4 @3xl:border-l @3xl:pl-8">
            <h3 className="text-xs text-muted-foreground">Allocation</h3>
            <DonutChart
              label="Allocation by asset class"
              data={allocation}
              size={152}
              currency={currency}
              locale={locale}
            />
          </div>
        ) : null}
      </div>

      <p role="status" className="sr-only">
        {changed ? summary : ""}
      </p>
    </section>
  )
}
