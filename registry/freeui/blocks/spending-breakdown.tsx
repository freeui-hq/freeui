"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { DonutChart } from "@/registry/freeui/ui/donut-chart"

/** What one category cost in the period, and in the period before. */
export type SpendingCategory = {
  id: string
  label: string
  /** Spent in the period. Either sign works, so -612 and 612 both mean 612 spent. */
  amount: number
  /** Spent in the period before, to show the change. */
  previous?: number
}

export interface SpendingBreakdownProps extends Omit<React.ComponentProps<"section">, "title" | "children"> {
  /** The categories, in any order. The list ranks them, largest first. */
  categories: SpendingCategory[]
  /** The period shown, such as "November". */
  period?: string
  title?: string
  /** Line under the heading, such as which accounts are counted. */
  description?: React.ReactNode
  /** Controls at the end of the header, such as a View all link. */
  actions?: React.ReactNode
  currency?: string
  locale?: string
}

/** The change against the period before. Less spending is the good direction. */
type Change = { direction: "up" | "down" | "same" | "new"; shown: string; spoken: string }

// --chart-1 to --chart-5 where the theme has them, in Donut Chart's order. Some themes have none,
// so each falls back to a colour built from tokens every shadcn/ui theme defines.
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

const spent = (amount: number) => (Number.isFinite(amount) ? Math.abs(amount) : 0)
const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(value, max))

function changeOf(amount: number, previous: number | undefined, percent: Intl.NumberFormat): Change | null {
  if (previous === undefined) return null
  if (previous === 0 && amount > 0) return { direction: "new", shown: "New", spoken: "new this period" }
  const fraction = previous === 0 ? 0 : (amount - previous) / previous
  const shown = percent.format(Math.abs(fraction))
  if (shown === percent.format(0)) return { direction: "same", shown, spoken: "the same as the period before" }
  return fraction > 0
    ? { direction: "up", shown, spoken: `up ${shown} from the period before` }
    : { direction: "down", shown, spoken: `down ${shown} from the period before` }
}

/**
 * Where the money went: a donut of spending by category beside a list ranked largest first, with
 * each category's amount, share and change against the period before. Hovering, focusing or
 * tapping a row highlights its slice, and hovering or tapping a slice highlights its row.
 */
export function SpendingBreakdown({
  categories,
  period,
  title = "Spending by category",
  description,
  actions,
  currency = "USD",
  locale = "en-US",
  className,
  ...props
}: SpendingBreakdownProps) {
  const headingId = React.useId()
  const listRef = React.useRef<HTMLOListElement>(null)
  const [hovered, setHovered] = React.useState<string | null>(null)
  const [focused, setFocused] = React.useState<string | null>(null)
  const [pinned, setPinned] = React.useState<string | null>(null)
  // What hovering or tapping the ring itself highlights.
  const [ring, setRing] = React.useState<string | null>(null)
  const [stop, setStop] = React.useState(0)

  const ranked = categories
    .map((category) => ({
      ...category,
      amount: spent(category.amount),
      previous: category.previous === undefined ? undefined : spent(category.previous),
    }))
    .sort((a, b) => b.amount - a.amount)
  const total = ranked.reduce((sum, category) => sum + category.amount, 0)
  const whole = ranked.every((category) => Number.isInteger(category.amount))
  const money = new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    ...(whole ? { minimumFractionDigits: 0, maximumFractionDigits: 0 } : {}),
  })
  const percent = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 0 })
  const rows = ranked.map((category, i) => {
    const fraction = total ? category.amount / total : 0
    return {
      ...category,
      color: chartColor(i),
      money: money.format(category.amount),
      share: fraction > 0 && fraction < 0.005 ? `<${percent.format(0.01)}` : percent.format(fraction),
      change: changeOf(category.amount, category.previous, percent),
    }
  })

  const listActive = hovered ?? focused ?? pinned
  const activeId = listActive ?? ring
  const tabStop = clamp(stop, 0, Math.max(0, rows.length - 1))

  // A tap highlights a row until the next tap anywhere else.
  React.useEffect(() => {
    if (pinned === null) return
    function onPointerDown(event: PointerEvent) {
      if (!listRef.current?.contains(event.target as Node)) setPinned(null)
    }
    document.addEventListener("pointerdown", onPointerDown)
    return () => document.removeEventListener("pointerdown", onPointerDown)
  }, [pinned])

  function handleKeyDown(event: React.KeyboardEvent<HTMLOListElement>) {
    const items = Array.from(event.currentTarget.children) as HTMLElement[]
    const index = items.indexOf(event.target as HTMLElement)
    const moves: Record<string, number> = {
      ArrowDown: index + 1,
      ArrowRight: index + 1,
      ArrowUp: index - 1,
      ArrowLeft: index - 1,
      Home: 0,
      End: items.length - 1,
    }
    const next = moves[event.key]
    if (index === -1 || next === undefined) return
    event.preventDefault()
    items[clamp(next, 0, items.length - 1)]?.focus()
  }

  return (
    <section
      data-slot="spending-breakdown"
      aria-labelledby={headingId}
      className={cn(
        "@container flex min-w-0 flex-col gap-6 rounded-2xl border bg-card p-5 text-card-foreground shadow-xs",
        className
      )}
      {...props}
    >
      <div className="flex items-baseline gap-4">
        <div className="min-w-0 flex-1 break-words">
          <h2 id={headingId} className="text-sm font-medium">
            {title}
          </h2>
          {description ? <p className="mt-1 text-sm text-muted-foreground">{description}</p> : null}
        </div>
        {period ? (
          <p suppressHydrationWarning className="text-sm text-muted-foreground">
            {period}
          </p>
        ) : null}
        {/* The negative margins keep a 2rem control, such as a View all link, on the title's line
            without making the header taller. */}
        {actions ? <div className="-my-1.5 flex shrink-0 items-center gap-2">{actions}</div> : null}
      </div>

      <div className="grid gap-6 @lg:grid-cols-[11rem_minmax(0,1fr)] @lg:items-center @lg:gap-8">
        <DonutChart
          suppressHydrationWarning
          label={period ? `${title}, ${period}` : title}
          data={rows.map((row) => ({ id: row.id, label: row.label, value: row.amount, color: row.color }))}
          legend={false}
          active={activeId}
          onActiveChange={setRing}
          size={176}
          currency={currency}
          locale={locale}
          className="mx-auto w-44 @lg:mx-0"
        />

        {rows.length ? (
          <ol
            ref={listRef}
            onKeyDown={handleKeyDown}
            onPointerLeave={(event) => {
              if (event.pointerType !== "touch") setHovered(null)
            }}
            className="@container flex min-w-0 flex-col gap-0.5 text-sm"
          >
            {rows.map((row, i) => (
              <li
                key={row.id}
                tabIndex={i === tabStop ? 0 : -1}
                suppressHydrationWarning
                aria-label={`${row.label}, ${row.money}, ${row.share} of spending${row.change ? `, ${row.change.spoken}` : ""}`}
                data-active={activeId === row.id || undefined}
                onFocus={(event) => {
                  setStop(i)
                  if (event.currentTarget.matches(":focus-visible")) setFocused(row.id)
                }}
                onBlur={() => setFocused(null)}
                onPointerEnter={(event) => {
                  if (event.pointerType !== "touch") setHovered(row.id)
                }}
                onPointerDown={(event) => {
                  if (event.pointerType === "touch") setPinned(pinned === row.id ? null : row.id)
                }}
                className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-0.5 rounded-md px-2 py-1.5 outline-none transition-colors focus-visible:ring-[3px] focus-visible:ring-ring/50 data-active:bg-muted motion-reduce:transition-none @min-[21rem]:grid-cols-[auto_minmax(0,1fr)_auto_2.75rem_4.25rem]"
              >
                <span aria-hidden className="size-2.5 rounded-full" style={{ background: row.color }} />
                <span className="min-w-0 break-words">{row.label}</span>
                <span suppressHydrationWarning className="text-right font-medium tabular-nums">
                  {row.money}
                </span>
                <span
                  suppressHydrationWarning
                  className="col-start-2 text-xs text-muted-foreground tabular-nums @min-[21rem]:col-start-auto @min-[21rem]:text-right @min-[21rem]:text-sm"
                >
                  {row.share}
                </span>
                {row.change ? (
                  <span
                    className={cn(
                      "inline-flex items-center justify-end gap-1 text-xs tabular-nums @min-[21rem]:text-sm",
                      row.change.direction === "up" ? "text-[color-mix(in_srgb,var(--destructive)_75%,var(--foreground))]" : "text-muted-foreground"
                    )}
                  >
                    {row.change.direction === "up" || row.change.direction === "down" ? (
                      <span aria-hidden className="text-[0.7em]">
                        {row.change.direction === "up" ? "▲" : "▼"}
                      </span>
                    ) : null}
                    {/* The arrow carries the direction on screen. Reading the row in browse mode gets
                        it in words, as the row's name does. */}
                    <span aria-hidden suppressHydrationWarning>
                      {row.change.shown}
                    </span>
                    <span suppressHydrationWarning className="sr-only">
                      {row.change.spoken}
                    </span>
                  </span>
                ) : null}
              </li>
            ))}
          </ol>
        ) : (
          <p suppressHydrationWarning className="text-center text-sm text-muted-foreground @lg:text-left">
            Nothing spent{period ? ` in ${period}` : ""}.
          </p>
        )}
      </div>
    </section>
  )
}
