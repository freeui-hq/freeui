"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { DataTable, type Column, type DataTableSort } from "@/registry/freeui/ui/data-table"
import { NumberTicker } from "@/registry/freeui/ui/number-ticker"
import { Sparkline } from "@/registry/freeui/ui/sparkline"

/** One position in a portfolio. */
export type Holding = {
  /** The ticker, unique in the list. */
  symbol: string
  name: string
  /** How many shares, fractions included. */
  shares: number
  /** The latest price of one share. */
  price: number
  /** The price's change today, as a fraction: 0.0124 is up 1.24%. At -1 the price fell to nothing, and with no price left to count back from, the holding adds nothing to Today. */
  dayChange: number
  /** What the shares cost in all, for the total gain. */
  cost?: number
  /** Recent prices, oldest first, for a sparkline. */
  history?: number[]
}

export interface HoldingsTableProps extends Omit<React.ComponentProps<"section">, "title" | "children"> {
  holdings: Holding[]
  title?: string
  /** Line under the heading. */
  description?: React.ReactNode
  /** Controls at the end of the header, such as a link to trade. */
  actions?: React.ReactNode
  /** Rows per page. Infinity puts every holding on one page. */
  pageSize?: number
  currency?: string
  locale?: string
}

type Direction = "up" | "down" | "flat"

/** A holding with its value now, today's change in that value, its share of the total and, when its cost is known, its gain. */
type Position = Holding & {
  value: number
  today: number
  weight: number
  gain: { amount: number; cost: number } | null
}

// Gains take the theme's --positive. Without one they keep the text colour, because --primary text
// falls below 4.5:1 on dark cards. Losses mix the destructive colour toward the text colour, which
// keeps 4.5:1 in light and dark themes.
const TONES: Record<Direction, string> = {
  up: "text-[color:var(--positive,var(--foreground))]",
  down: "text-[color-mix(in_srgb,var(--destructive)_75%,var(--foreground))]",
  flat: "text-muted-foreground",
}

/** The second line under an amount, its percentage. A gain's is quiet in a theme without --positive. */
const QUIET: Record<Direction, string> = { ...TONES, up: "text-[color:var(--positive,var(--muted-foreground))]" }

const ARROWS: Record<Direction, string> = {
  up: "M6 9.5v-7M3 5.5l3-3 3 3",
  down: "M6 2.5v7M3 6.5l3 3 3-3",
  flat: "M2.5 6h7",
}

const signedPercent: Intl.NumberFormatOptions = {
  style: "percent",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
  signDisplay: "exceptZero",
}

/** Up, down or flat as printed, so a change that rounds to zero is flat. */
function directionOf(value: number, format: Intl.NumberFormat): Direction {
  const parts = format.formatToParts(value)
  if (parts.some((part) => part.type === "plusSign")) return "up"
  return parts.some((part) => part.type === "minusSign") ? "down" : "flat"
}

function Signed({ direction, children }: { direction: Direction; children: React.ReactNode }) {
  return (
    <span suppressHydrationWarning className={cn("inline-flex items-center gap-1", TONES[direction])}>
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
      {children}
    </span>
  )
}

/**
 * A portfolio's holdings in a card: the market value, today's change and the total gain above a
 * sortable table of positions with shares, price, day change, value, gain against cost and weight.
 */
export function HoldingsTable({
  holdings,
  title = "Holdings",
  description,
  actions,
  pageSize = Number.POSITIVE_INFINITY,
  currency = "USD",
  locale = "en-US",
  className,
  ...props
}: HoldingsTableProps) {
  const headingId = React.useId()
  const [sort, setSort] = React.useState<DataTableSort>({ id: "value", direction: "desc" })
  const moneyOptions: Intl.NumberFormatOptions = { style: "currency", currency }
  const signedMoneyOptions: Intl.NumberFormatOptions = { ...moneyOptions, signDisplay: "exceptZero" }
  const money = new Intl.NumberFormat(locale, moneyOptions)
  // A price below the currency's smallest unit keeps four significant digits: $0.0042, not $0.00.
  const finePrice = new Intl.NumberFormat(locale, { ...moneyOptions, maximumSignificantDigits: 4 })
  const signedMoney = new Intl.NumberFormat(locale, signedMoneyOptions)
  const change = new Intl.NumberFormat(locale, signedPercent)
  const weightFormat = new Intl.NumberFormat(locale, { style: "percent", minimumFractionDigits: 1, maximumFractionDigits: 1 })
  const sharesFormat = new Intl.NumberFormat(locale, { maximumFractionDigits: 4 })

  // Each position is rounded to the currency's smallest unit before it is added up, so the totals
  // are the sums of the rows as they read.
  const scale = 10 ** (money.resolvedOptions().maximumFractionDigits ?? 2)
  const round = (n: number) => Math.round(n * scale) / scale
  const priced = holdings.map((holding) => {
    const value = round(holding.shares * holding.price)
    // The price now as a share of the price before today. A price that fell to nothing tells
    // nothing of what it was, so it changes Today by nothing rather than by NaN.
    const before = 1 + holding.dayChange
    return {
      ...holding,
      value,
      today: before > 0 ? round(value - value / before) : 0,
      gain: holding.cost === undefined ? null : { amount: round(value - holding.cost), cost: holding.cost },
    }
  })
  const total = priced.reduce((sum, position) => sum + position.value, 0)
  const positions: Position[] = priced.map((position) => ({ ...position, weight: total > 0 ? position.value / total : 0 }))

  const todayTotal = priced.reduce((sum, position) => sum + position.today, 0)
  const gains = priced.flatMap((position) => (position.gain ? [position.gain] : []))
  const gainTotal = gains.reduce((sum, gain) => sum + gain.amount, 0)
  const cost = gains.reduce((sum, gain) => sum + gain.cost, 0)
  const figures = [
    { term: "Today", amount: todayTotal, fraction: total - todayTotal > 0 ? todayTotal / (total - todayTotal) : null },
    ...(gains.length ? [{ term: "Total gain", amount: gainTotal, fraction: cost > 0 ? gainTotal / cost : null }] : []),
  ]
  const hasHistory = holdings.some((holding) => (holding.history?.length ?? 0) > 1)

  const columns: Column<Position>[] = [
    {
      id: "holding",
      header: "Holding",
      sortValue: (p) => p.symbol,
      cell: (p) => (
        <span className="flex flex-col">
          <span className="font-medium">{p.symbol}</span>
          <span className="max-w-32 truncate text-xs text-muted-foreground sm:max-w-48">{p.name}</span>
        </span>
      ),
    },
    ...(hasHistory
      ? [
          {
            id: "trend",
            header: "Trend",
            hideBelow: "md",
            cell: (p) =>
              p.history && p.history.length > 1 ? (
                <Sparkline values={p.history} label={`${p.symbol} price`} className="h-7 w-16" />
              ) : null,
          } satisfies Column<Position>,
        ]
      : []),
    {
      id: "shares",
      header: "Shares",
      align: "end",
      sortValue: (p) => p.shares,
      cell: (p) => sharesFormat.format(p.shares),
    },
    {
      id: "price",
      header: "Price",
      align: "end",
      sortValue: (p) => p.price,
      cell: (p) => (p.price !== 0 && Math.abs(p.price) < 1 / scale ? finePrice : money).format(p.price),
    },
    {
      id: "day",
      header: "Day change",
      align: "end",
      sortValue: (p) => p.dayChange,
      cell: (p) => <Signed direction={directionOf(p.dayChange, change)}>{change.format(p.dayChange)}</Signed>,
    },
    {
      id: "value",
      header: "Value",
      align: "end",
      sortValue: (p) => p.value,
      cell: (p) => (
        <span suppressHydrationWarning className="font-medium">
          {money.format(p.value)}
        </span>
      ),
    },
    ...(gains.length
      ? [
          {
            id: "gain",
            header: "Total gain",
            align: "end",
            // A holding without a cost goes last in either direction.
            sortValue: (p) =>
              p.gain?.amount ?? (sort.direction === "desc" ? Number.NEGATIVE_INFINITY : Number.POSITIVE_INFINITY),
            cell: (p) => {
              if (!p.gain) return <span className="text-muted-foreground">Unknown</span>
              const direction = directionOf(p.gain.amount, signedMoney)
              return (
                <span className="inline-flex flex-col items-end">
                  <Signed direction={direction}>{signedMoney.format(p.gain.amount)}</Signed>
                  {p.gain.cost > 0 ? (
                    <span suppressHydrationWarning className={cn("text-xs", QUIET[direction])}>
                      {change.format(p.gain.amount / p.gain.cost)}
                    </span>
                  ) : null}
                </span>
              )
            },
          } satisfies Column<Position>,
        ]
      : []),
    {
      id: "weight",
      header: "Weight",
      align: "end",
      sortValue: (p) => p.weight,
      cell: (p) => (
        <span suppressHydrationWarning className="inline-flex w-14 flex-col items-end gap-1.5">
          {weightFormat.format(p.weight)}
          <span
            aria-hidden
            className="h-1 w-full overflow-hidden rounded-full bg-muted forced-colors:border forced-colors:border-[CanvasText]"
          >
            <span
              className="block h-full rounded-full forced-colors:bg-[Highlight]!"
              style={{
                width: `${Math.round(p.weight * 1000) / 10}%`,
                background: "var(--chart-1, var(--primary))",
              }}
            />
          </span>
        </span>
      ),
    },
  ]

  return (
    <section
      data-slot="holdings-table"
      aria-labelledby={headingId}
      className={cn(
        "@container flex min-w-0 flex-col gap-6 rounded-2xl border bg-card p-5 text-card-foreground shadow-lg inset-shadow-2xs shadow-black/5 inset-shadow-white/5 dark:shadow-black/30",
        className
      )}
      {...props}
    >
      {/* The heading's line is 2rem tall, whatever is at its end, so that cards beside each other line up. */}
      <div className="flex flex-wrap justify-between gap-x-4 gap-y-3">
        <div className="min-w-0 flex-1 basis-48">
          <h2 id={headingId} className="py-1.5 text-sm font-medium">
            {title}
          </h2>
          {description ? <p className="text-sm text-muted-foreground">{description}</p> : null}
        </div>
        {actions ? <div className="flex min-h-8 shrink-0 flex-wrap items-center gap-2 self-start">{actions}</div> : null}
      </div>

      <dl className="grid grid-cols-2 gap-x-6 gap-y-4 @lg:flex @lg:gap-x-12">
        <div className="col-span-2">
          <dt className="text-xs text-muted-foreground">Market value</dt>
          <dd className="mt-1 text-lg font-semibold tracking-tight">
            <NumberTicker value={total} format={moneyOptions} locales={locale} />
          </dd>
        </div>
        {figures.map(({ term, amount, fraction }) => {
          const direction = directionOf(amount, signedMoney)
          return (
            <div key={term}>
              <dt className="text-xs text-muted-foreground">{term}</dt>
              <dd className="mt-1 text-lg font-semibold tracking-tight">
                <Signed direction={direction}>
                  <NumberTicker value={amount} format={signedMoneyOptions} locales={locale} />
                </Signed>
              </dd>
              {fraction === null ? null : (
                <dd className={cn("text-xs", QUIET[direction])}>
                  <NumberTicker value={fraction} format={signedPercent} locales={locale} />
                </dd>
              )}
            </div>
          )
        })}
      </dl>

      <DataTable
        caption={title}
        columns={columns}
        rows={positions}
        getRowId={(p) => p.symbol}
        sort={sort}
        onSortChange={setSort}
        pageSize={pageSize}
        pinFirstColumn
        empty="No holdings yet."
        locale={locale}
      />
    </section>
  )
}
