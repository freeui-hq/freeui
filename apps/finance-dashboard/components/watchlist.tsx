"use client"

import * as React from "react"
import { motion, useReducedMotion } from "motion/react"

import { cn } from "@/lib/utils"
import { NumberTicker } from "@/components/ui/number-ticker"
import { SegmentedControl } from "@/components/ui/segmented-control"
import { Sparkline } from "@/components/ui/sparkline"

export type WatchItem = {
  /** Ticker symbol, such as "KITE". Unique within the list. */
  symbol: string
  /** Company or fund name. */
  name: string
  /** Last price. */
  price: number
  /** Change on the day, as a fraction: -0.0086 is down 0.86%. */
  change: number
  /** Recent prices, oldest first, drawn as a sparkline. */
  history: number[]
  /** Where the row leads, such as the symbol's page. Without it the row is plain. */
  href?: string
}

export type WatchlistSort = "symbol" | "price" | "change"

export interface WatchlistProps extends Omit<React.ComponentProps<"section">, "children" | "title"> {
  items: WatchItem[]
  /** Heading of the card, which also names the section. */
  title?: string
  /** Line under the heading. */
  description?: React.ReactNode
  /** Controls at the end of the header, such as a link to the full list. */
  actions?: React.ReactNode
  /** The order shown first. */
  defaultSort?: WatchlistSort
  /** ISO 4217 currency of the prices. */
  currency?: string
  /** Locale of every number. */
  locale?: string
  /** Called with a row's href when it is clicked without a modifier key, or chosen with Enter. Pass router.push to stay on the client. Without it, rows load the page. */
  onNavigate?: (href: string) => void
}

type Direction = "up" | "down" | "flat"

const bySymbol = (a: WatchItem, b: WatchItem) => (a.symbol < b.symbol ? -1 : a.symbol > b.symbol ? 1 : 0)

// Each order, its label in the control and what screen readers hear once it is chosen. Ties keep symbol order.
const SORTS: Record<WatchlistSort, { label: string; announcement: string; compare: (a: WatchItem, b: WatchItem) => number }> = {
  symbol: { label: "Symbol", announcement: "Sorted by symbol, A to Z", compare: bySymbol },
  price: { label: "Price", announcement: "Sorted by price, highest first", compare: (a, b) => b.price - a.price || bySymbol(a, b) },
  change: {
    label: "Change",
    announcement: "Sorted by change on the day, biggest gain first",
    compare: (a, b) => b.change - a.change || bySymbol(a, b),
  },
}

const OPTIONS = (Object.keys(SORTS) as WatchlistSort[]).map((value) => ({ value, label: SORTS[value].label }))

const CHANGE: Intl.NumberFormatOptions = { style: "percent", minimumFractionDigits: 2, maximumFractionDigits: 2 }

// A rise takes the theme's --positive, or --primary where it has none. The text is mixed toward the
// foreground, so it keeps 4.5:1 on its tint in light and dark themes.
const BADGES: Record<Direction, string> = {
  up: "bg-[color-mix(in_srgb,var(--positive,var(--primary))_10%,var(--card))] text-[color-mix(in_srgb,var(--positive,var(--primary))_75%,var(--foreground))]",
  down: "bg-[color-mix(in_srgb,var(--destructive)_10%,var(--card))] text-[color-mix(in_srgb,var(--destructive)_75%,var(--foreground))]",
  flat: "bg-muted text-muted-foreground",
}

const LINES: Record<Direction, string> = {
  up: "var(--positive, var(--primary))",
  down: "var(--destructive)",
  flat: "var(--muted-foreground)",
}

const ARROWS: Record<Direction, string> = {
  up: "M6 9.5v-7M3 5.5l3-3 3 3",
  down: "M6 2.5v7M3 6.5l3 3 3-3",
  flat: "M2.5 6h7",
}

const WORDS: Record<Direction, string> = { up: "Up", down: "Down", flat: "No change" }

/** The change as printed, and its direction from the sign Intl prints, so one that rounds to zero is flat. */
function changeOf(change: number, locale: string) {
  const parts = new Intl.NumberFormat(locale, { ...CHANGE, signDisplay: "exceptZero" }).formatToParts(change)
  const sign = parts.find((part) => part.type === "plusSign" || part.type === "minusSign")?.type
  const direction: Direction = sign === "plusSign" ? "up" : sign === "minusSign" ? "down" : "flat"
  const amount = new Intl.NumberFormat(locale, CHANGE).format(Math.abs(change))
  return {
    direction,
    // A true minus sign is as wide as the plus.
    text: parts.map((part) => part.value.replace("-", "−")).join(""),
    spoken: `${direction === "flat" ? WORDS.flat : `${WORDS[direction]} ${amount}`} today`,
  }
}

function Row({
  item,
  price,
  locale,
  onFollow,
}: {
  item: WatchItem
  price: Intl.NumberFormatOptions
  locale: string
  onFollow?: React.MouseEventHandler<HTMLAnchorElement>
}) {
  const change = changeOf(item.change, locale)
  const body = (
    <>
      <span className="min-w-0">
        <span className="block text-sm font-semibold">{item.symbol}</span>
        <span className="block truncate text-xs text-muted-foreground">{item.name}</span>
      </span>
      {/* The sparkline takes the colour of the day's change, so each row reads one way at a glance. */}
      <Sparkline values={item.history} color={LINES[change.direction]} className="h-8" />
      <span className="flex flex-col items-end gap-1">
        <NumberTicker value={item.price} format={price} locales={locale} className="text-sm font-medium" />
        <span
          data-slot="watchlist-change"
          data-direction={change.direction}
          className={cn(
            "inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-xs font-medium tabular-nums",
            BADGES[change.direction]
          )}
        >
          <svg viewBox="0 0 12 12" fill="none" aria-hidden className="size-3 shrink-0">
            <path
              d={ARROWS[change.direction]}
              stroke="currentColor"
              strokeWidth={1.5}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span aria-hidden suppressHydrationWarning>
            {change.text}
          </span>
          <span suppressHydrationWarning className="sr-only">
            {change.spoken}
          </span>
        </span>
      </span>
    </>
  )
  const layout =
    "grid grid-cols-[minmax(0,1fr)_4rem_6rem] items-center gap-x-4 px-5 py-3 @md:grid-cols-[minmax(0,1fr)_7rem_6.5rem]"

  return item.href ? (
    <a
      href={item.href}
      onClick={onFollow}
      className={cn(
        layout,
        "transition-colors outline-none hover:bg-muted/60 focus-visible:bg-muted/60 focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:ring-inset"
      )}
    >
      {body}
    </a>
  ) : (
    <div className={layout}>{body}</div>
  )
}

/**
 * A card of symbols to keep an eye on: each row with its name, a sparkline of recent prices, the last
 * price and the change on the day. A segmented control sorts by symbol, price or change, and the rows
 * slide to their new places.
 */
export function Watchlist({
  items,
  title = "Watchlist",
  description,
  actions,
  defaultSort = "symbol",
  currency = "USD",
  locale = "en-US",
  onNavigate,
  className,
  ...props
}: WatchlistProps) {
  const headingId = React.useId()
  const reduce = useReducedMotion() ?? false
  const [sort, setSort] = React.useState(defaultSort)
  const [announcement, setAnnouncement] = React.useState("")
  const rows = [...items].sort(SORTS[sort].compare)

  // A price below the currency's smallest unit keeps four significant digits: $0.0042, not $0.00.
  const money: Intl.NumberFormatOptions = { style: "currency", currency }
  const minorUnit = 10 ** -(new Intl.NumberFormat(locale, money).resolvedOptions().maximumFractionDigits ?? 2)
  const priceFormat = (price: number) =>
    price !== 0 && Math.abs(price) < minorUnit ? { ...money, maximumSignificantDigits: 4 } : money

  // A plain click on a row goes through onNavigate. Modifier and middle clicks, and clicks a handler
  // further out already took, keep the browser's way.
  const follow: React.MouseEventHandler<HTMLAnchorElement> | undefined = onNavigate
    ? (event) => {
        if (event.defaultPrevented || event.button !== 0) return
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
        event.preventDefault()
        onNavigate(event.currentTarget.getAttribute("href") ?? "")
      }
    : undefined

  function choose(value: string) {
    const next = value as WatchlistSort
    if (next === sort) return
    setSort(next)
    setAnnouncement(SORTS[next].announcement)
  }

  return (
    <section
      data-slot="watchlist"
      aria-labelledby={headingId}
      className={cn("@container overflow-hidden rounded-2xl border bg-card text-card-foreground shadow-xs", className)}
      {...props}
    >
      {/* The heading's line is 2rem tall, whatever is at its end, so that cards beside each other line up. */}
      <div className="flex flex-wrap justify-between gap-x-4 gap-y-3 px-5 pt-5 pb-4">
        <div className="min-w-0 flex-1 basis-48">
          <h2 id={headingId} className="py-1.5 text-sm font-medium">
            {title}
          </h2>
          {description ? <p className="text-sm text-muted-foreground">{description}</p> : null}
        </div>
        {items.length > 1 ? (
          <SegmentedControl
            aria-label="Sort by"
            size="sm"
            className="-my-0.5 self-start"
            value={sort}
            onValueChange={choose}
            options={OPTIONS}
          />
        ) : null}
        {actions ? <div className="flex min-h-8 shrink-0 flex-wrap items-center gap-2 self-start">{actions}</div> : null}
      </div>
      {rows.length ? (
        <ul role="list" className="divide-y border-t">
          {rows.map((item) => (
            // Opaque, so rows passing each other while they slide never show two lines of text at once.
            <motion.li
              key={item.symbol}
              layout="position"
              transition={{ layout: reduce ? { duration: 0 } : { type: "spring", stiffness: 400, damping: 32 } }}
              className="bg-card"
            >
              <Row item={item} price={priceFormat(item.price)} locale={locale} onFollow={follow} />
            </motion.li>
          ))}
        </ul>
      ) : (
        <p className="border-t px-5 py-8 text-center text-sm text-muted-foreground">Nothing on this watchlist yet.</p>
      )}
      <p aria-live="polite" className="sr-only">
        {announcement}
      </p>
    </section>
  )
}
