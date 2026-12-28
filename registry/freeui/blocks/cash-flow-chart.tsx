"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { BarChart, type BarKey } from "@/registry/freeui/ui/bar-chart"
import { NumberTicker } from "@/registry/freeui/ui/number-ticker"
import { SegmentedControl } from "@/registry/freeui/ui/segmented-control"

/** One month of money in and out. */
export type CashFlowMonth = {
  /** The month, as "2026-06". */
  month: string
  income: number
  /** Money out. Either sign works, so -4870 and 4870 both mean 4,870 spent. */
  spending: number
  /** A month still under way. Its bars are hatched, and the card says it is so far. */
  partial?: boolean
}

/** How many of the latest months the card shows. */
export type CashFlowRange = 3 | 6 | 12

/** What the card calls its figures. */
export type CashFlowLabels = {
  income: string
  spending: string
  /** What is left of the income. */
  net: string
  /** Follows how much of the income that is: "23% of income". */
  share: string
  /** Follows how much more was spent: "12% more than income". */
  over: string
  /** Follows a month still under way: "December so far". */
  partial: string
}

export interface CashFlowChartProps extends Omit<React.ComponentProps<"section">, "title" | "children"> {
  /** Months, oldest first. The card shows the latest of them. */
  months: CashFlowMonth[]
  title?: string
  /** Line under the heading, such as which accounts are counted. */
  description?: React.ReactNode
  /** Controls at the end of the header, after the range control, such as a View all link. */
  actions?: React.ReactNode
  /** The choices in the range control. */
  ranges?: CashFlowRange[]
  /** The range shown first. When it is not one of `ranges`, the longest range is. */
  defaultRange?: CashFlowRange
  /** Other names for the figures, such as "Came in" for the income. Any left out keep theirs. */
  labels?: Partial<CashFlowLabels>
  currency?: string
  locale?: string
}

const RANGES: CashFlowRange[] = [3, 6, 12]
const LABELS: CashFlowLabels = {
  income: "Income",
  spending: "Spending",
  net: "Net saved",
  share: "of income",
  over: "more than income",
  partial: "so far",
}

/** The first of the month at midnight UTC, from "2026-06". */
function monthStart(month: string) {
  const [year = Number.NaN, index = Number.NaN] = month.split("-").map(Number)
  return Date.UTC(year, index - 1, 1)
}

/** "June to November 2026", "December 2025 to November 2026" or "November 2026". */
function periodOf(shown: CashFlowMonth[], locale: string) {
  const first = shown[0]?.month
  const last = shown[shown.length - 1]?.month
  if (!first || !last) return ""
  const monthYear = new Intl.DateTimeFormat(locale, { month: "long", year: "numeric", timeZone: "UTC" })
  const to = monthYear.format(monthStart(last))
  if (first === last) return to
  const from =
    first.slice(0, 4) === last.slice(0, 4)
      ? new Intl.DateTimeFormat(locale, { month: "long", timeZone: "UTC" }).format(monthStart(first))
      : monthYear.format(monthStart(first))
  return `${from} to ${to}`
}

/**
 * Income against spending by month in a card, with a range control, the totals for the range and
 * what was saved. Changing the range rolls the totals, redraws the bars and is announced.
 */
export function CashFlowChart({
  months,
  title = "Cash flow",
  description,
  actions,
  ranges = RANGES,
  defaultRange = 6,
  labels,
  currency = "USD",
  locale = "en-US",
  className,
  ...props
}: CashFlowChartProps) {
  const headingId = React.useId()
  const [chosen, setChosen] = React.useState(defaultRange)
  // Nothing is announced until the range changes: what the card shows on arrival is not news.
  const [changed, setChanged] = React.useState(false)
  const range = ranges.includes(chosen) ? chosen : ranges.length ? Math.max(...ranges) : chosen

  const shown = months.slice(-range)
  const income = shown.reduce((sum, month) => sum + month.income, 0)
  const spending = shown.reduce((sum, month) => sum + Math.abs(month.spending), 0)
  const net = income - spending
  const rate = income > 0 ? Math.abs(net) / income : null
  const period = periodOf(shown, locale)

  const whole = months.every((month) => Number.isInteger(month.income) && Number.isInteger(month.spending))
  const money: Intl.NumberFormatOptions = {
    style: "currency",
    currency,
    ...(whole ? { minimumFractionDigits: 0, maximumFractionDigits: 0 } : {}),
  }
  const signed: Intl.NumberFormatOptions = { ...money, signDisplay: "exceptZero" }
  const percent: Intl.NumberFormatOptions = { style: "percent", maximumFractionDigits: 0 }
  const format = (value: number, options: Intl.NumberFormatOptions) =>
    new Intl.NumberFormat(locale, options).format(value)
  const called = { ...LABELS, ...labels }
  const rateLabel = net < 0 ? called.over : called.share

  const shortMonth = new Intl.DateTimeFormat(locale, { month: "short", timeZone: "UTC" })
  const keys: BarKey[] = [
    // The theme's --positive or, without one, the first chart colour, as a bar has by default.
    { id: "income", label: called.income, color: "var(--positive, var(--chart-1, var(--primary)))" },
    { id: "spending", label: called.spending },
  ]
  const groups = shown.map((month) => ({
    label: shortMonth.format(monthStart(month.month)),
    values: { income: month.income, spending: Math.abs(month.spending) },
    ...(month.partial ? { partial: true } : {}),
  }))
  const longMonth = new Intl.DateTimeFormat(locale, { month: "long", timeZone: "UTC" })
  const underWay = shown
    .filter((month) => month.partial)
    .map((month) => `${longMonth.format(monthStart(month.month))} ${called.partial}`)
    .join(", ")
  const covered = underWay ? `${period}, ${underWay}` : period

  const chartLabel = `${called.income} and ${called.spending.toLowerCase()} by month${covered ? `, ${covered}` : ""}`
  const summary =
    `${covered || "No months"}: ${called.income.toLowerCase()} ${format(income, money)}, ` +
    `${called.spending.toLowerCase()} ${format(spending, money)}, ` +
    `${called.net.toLowerCase()} ${format(net, signed)}${rate === null ? "" : `, ${format(rate, percent)} ${rateLabel}`}.`

  return (
    <section
      data-slot="cash-flow-chart"
      aria-labelledby={headingId}
      className={cn(
        "@container relative flex min-w-0 flex-col gap-6 rounded-2xl border bg-card p-5 text-card-foreground shadow-lg inset-shadow-2xs shadow-black/5 inset-shadow-white/5 dark:shadow-black/30",
        className
      )}
      {...props}
    >
      {/* The heading's line is 2rem tall, whatever is at its end, so that cards beside each other line up. */}
      <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-4">
        <h2 id={headingId} className="py-1.5 text-sm font-medium">
          {title}
        </h2>
        <div className="flex h-8 items-center gap-2">
          {ranges.length > 1 ? (
            <SegmentedControl
              size="sm"
              aria-label="Time range"
              value={String(range)}
              onValueChange={(value) => {
                setChosen(Number(value) as CashFlowRange)
                setChanged(true)
              }}
              options={ranges.map((count) => ({
                value: String(count),
                label: (
                  <>
                    <span aria-hidden>{count}M</span>
                    <span className="sr-only">{count} months</span>
                  </>
                ),
              }))}
            />
          ) : null}
          {actions}
        </div>
        {description ? <p className="col-span-2 text-sm text-muted-foreground">{description}</p> : null}
      </div>

      <dl className="grid grid-cols-2 gap-x-6 gap-y-4 @lg:flex @lg:gap-x-12">
        <div className="col-span-2">
          <dt className="text-xs text-muted-foreground">{called.net}</dt>
          <dd
            className={cn(
              "mt-1 text-3xl font-medium tracking-[-0.035em]",
              net > 0 && "text-[color:var(--positive,inherit)]",
              net < 0 && "text-destructive"
            )}
          >
            <NumberTicker value={net} format={signed} locales={locale} />
          </dd>
          {rate === null ? null : (
            <dd className="mt-1 text-xs text-muted-foreground">
              <NumberTicker value={rate} format={percent} locales={locale} /> {rateLabel}
            </dd>
          )}
        </div>
        <div>
          <dt className="text-xs text-muted-foreground">{called.income}</dt>
          <dd className="mt-1 text-lg font-semibold tracking-tight">
            <NumberTicker value={income} format={money} locales={locale} />
          </dd>
        </div>
        <div>
          <dt className="text-xs text-muted-foreground">{called.spending}</dt>
          <dd className="mt-1 text-lg font-semibold tracking-tight">
            <NumberTicker value={spending} format={money} locales={locale} />
          </dd>
        </div>
      </dl>

      {/* A grid row taller than the card's content, such as beside a longer card, makes the bars taller. */}
      <BarChart
        label={chartLabel}
        data={groups}
        keys={keys}
        height={220}
        currency={currency}
        locale={locale}
        partialLabel={called.partial}
        className="flex-1"
      />

      <p role="status" className="sr-only">
        {changed ? summary : ""}
      </p>
    </section>
  )
}
