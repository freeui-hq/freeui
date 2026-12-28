"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { DonutChart } from "@/registry/freeui/ui/donut-chart"

/** What one category cost in the period, and in the period before. */
export type SpendingCategory = {
  id: string
  label: string
  /** Spent in the period. Below zero, more came back than was spent: -40 is listed as a refund of 40. */
  amount: number
  /** Spent in the period before, to show the change. */
  previous?: number
  /** Where the row leads, such as the category's transactions. Without it the row is plain. */
  href?: string
}

export interface SpendingBreakdownProps extends Omit<React.ComponentProps<"section">, "title" | "children"> {
  /** The categories, in any order. The list ranks them, largest first. */
  categories: SpendingCategory[]
  /** How many of the largest have a row and a slice of their own. The rest share one, after them. Without it, every category has its own. */
  top?: number
  /** What the rest are called together, "Other" unless you say, and where their row leads. */
  rest?: { label?: string; href?: string }
  /** What to write over each figure in the list: { label: "Category", amount: "Spent", share: "Share", change: "Since October" }. Without it, nothing is. */
  heads?: { label: string; amount: string; share: string; change: string }
  /** The period shown, such as "November". */
  period?: string
  title?: string
  /** Line under the heading, such as which accounts are counted. */
  description?: React.ReactNode
  /** Controls at the end of the header, such as a View all link. */
  actions?: React.ReactNode
  currency?: string
  locale?: string
  /** Called with a row's href when it is clicked without a modifier key, or chosen with Enter. Pass router.push to stay on the client. Without it, rows load the page. */
  onNavigate?: (href: string) => void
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

/** The colour of the rest of the categories, which is none of the five. */
const REST = "color-mix(in oklab, var(--muted-foreground) 45%, var(--card))"

const sum = (amounts: number[]) => amounts.reduce((total, amount) => total + amount, 0)
const atLeastZero = (amount: number) => (Number.isFinite(amount) ? Math.max(0, amount) : 0)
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
 * each category's amount, share and change against the period before, and refunds last. Hovering,
 * focusing or tapping a row highlights its slice, and hovering or tapping a slice highlights its row.
 */
export function SpendingBreakdown({
  categories,
  top = Infinity,
  rest = {},
  heads,
  period,
  title = "Spending by category",
  description,
  actions,
  currency = "USD",
  locale = "en-US",
  onNavigate,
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
      amount: atLeastZero(category.amount),
      refund: atLeastZero(-category.amount),
      previous: category.previous === undefined ? undefined : atLeastZero(category.previous),
    }))
    .sort((a, b) => b.amount - a.amount || a.refund - b.refund)
  const total = sum(ranked.map((category) => category.amount))
  const whole = ranked.every((category) => Number.isInteger(category.amount) && Number.isInteger(category.refund))

  // The smaller ones, added up. One alone needs no other name.
  const costs = ranked.filter((category) => category.refund === 0)
  const others = costs.length > top + 1 ? costs.slice(top) : []
  const listed = others.length
    ? [
        ...costs.slice(0, top),
        {
          id: "rest",
          label: rest.label ?? "Other",
          href: rest.href,
          amount: sum(others.map((category) => category.amount)),
          refund: 0,
          previous: others.some((category) => category.previous !== undefined)
            ? sum(others.map((category) => category.previous ?? 0))
            : undefined,
        },
        ...ranked.filter((category) => category.refund > 0),
      ]
    : ranked

  const currencyFormat: Intl.NumberFormatOptions = {
    style: "currency",
    currency,
    ...(whole ? { minimumFractionDigits: 0, maximumFractionDigits: 0 } : {}),
  }
  const money = new Intl.NumberFormat(locale, currencyFormat)
  const signed = new Intl.NumberFormat(locale, { ...currencyFormat, signDisplay: "always" })
  const percent = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 0 })
  const rows = listed.map((category, i) => {
    const row = { ...category, color: others.length && i === top ? REST : chartColor(i) }
    if (category.refund > 0) {
      const refund = signed.format(category.refund)
      return { ...row, money: refund, share: "Refund", change: null, spoken: `${category.label}, ${refund}, refund` }
    }
    const fraction = total ? category.amount / total : 0
    const spent = money.format(category.amount)
    const share = fraction > 0 && fraction < 0.005 ? `<${percent.format(0.01)}` : percent.format(fraction)
    const change = changeOf(category.amount, category.previous, percent)
    const spoken = [category.label, spent, `${share} of spending`, ...(change ? [change.spoken] : [])].join(", ")
    return { ...row, money: spent, share, change, spoken }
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

  // A plain click on a row goes through onNavigate. Modifier and middle clicks, and clicks a handler
  // further out already took, keep the browser's way.
  function follow(event: React.MouseEvent<HTMLAnchorElement>) {
    if (!onNavigate || event.defaultPrevented || event.button !== 0) return
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    onNavigate(event.currentTarget.getAttribute("href") ?? "")
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLOListElement>) {
    const items = Array.from(event.currentTarget.children, (row) => row.querySelector("a") ?? (row as HTMLElement))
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
        "@container flex min-w-0 flex-col gap-6 rounded-2xl border bg-card p-5 text-card-foreground shadow-lg inset-shadow-2xs shadow-black/5 inset-shadow-white/5 dark:shadow-black/30",
        className
      )}
      {...props}
    >
      {/* The heading's line is 2rem tall, whatever is at its end, so that cards beside each other line up. */}
      <div className="flex gap-4">
        <div className="min-w-0 flex-1 break-words">
          <h2 id={headingId} className="py-1.5 text-sm font-medium">
            {title}
          </h2>
          {description ? <p className="text-sm text-muted-foreground">{description}</p> : null}
        </div>
        {period ? (
          <p suppressHydrationWarning className="py-1.5 text-sm text-muted-foreground">
            {period}
          </p>
        ) : null}
        {actions ? <div className="flex h-8 shrink-0 items-center gap-2">{actions}</div> : null}
      </div>

      <div className="grid gap-6 @max-lg:flex-1 @max-lg:grid-rows-[auto_1fr] @lg:grid-cols-[11rem_minmax(0,1fr)] @lg:items-center @lg:gap-8">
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
          <div className="@container flex min-w-0 flex-col">
            {heads ? (
              // To those who hear the rows, they say what their figures are.
              <div
                aria-hidden
                className="mb-2 grid grid-cols-[minmax(0,1fr)_auto] items-end gap-x-3 gap-y-0.5 border-b pb-2 ps-5.5 text-xs text-muted-foreground *:even:text-end @min-[21rem]:grid-cols-[minmax(0,1fr)_auto_2.75rem_4.25rem] @min-[21rem]:*:not-first:text-end"
              >
                <span>{heads.label}</span>
                <span>{heads.amount}</span>
                <span>{heads.share}</span>
                <span suppressHydrationWarning>{rows.some((row) => row.change) ? heads.change : null}</span>
              </div>
            ) : null}
            <ol
              ref={listRef}
              onKeyDown={handleKeyDown}
              onPointerLeave={(event) => {
                if (event.pointerType !== "touch") setHovered(null)
              }}
              className={cn(
                "-mx-2 flex flex-1 flex-col gap-0.5 text-sm",
                // The largest few spread out in a card that is taller than it has to be, as one beside a longer one is.
                top < Infinity && rows.length > 4 && "justify-between"
              )}
            >
              {rows.map((row, i) => (
                <li
                  key={row.id}
                  tabIndex={row.href ? undefined : i === tabStop ? 0 : -1}
                  suppressHydrationWarning
                  aria-label={row.href ? undefined : row.spoken}
                  data-active={activeId === row.id || undefined}
                  onFocus={(event) => {
                    setStop(i)
                    if (event.target.matches(":focus-visible")) setFocused(row.id)
                  }}
                  onBlur={() => setFocused(null)}
                  onPointerEnter={(event) => {
                    if (event.pointerType !== "touch") setHovered(row.id)
                  }}
                  onPointerDown={(event) => {
                    if (event.pointerType === "touch") setPinned(pinned === row.id ? null : row.id)
                  }}
                  className="relative grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-0.5 rounded-md px-2 py-1.5 outline-none transition-colors pointer-coarse:min-h-11 focus-visible:ring-[3px] focus-visible:ring-ring/50 has-focus-visible:ring-[3px] has-focus-visible:ring-ring/50 data-active:bg-muted motion-reduce:transition-none @min-[21rem]:grid-cols-[auto_minmax(0,1fr)_auto_2.75rem_4.25rem]"
                >
                  {/* Hollow where there is no slice. */}
                  <span
                    aria-hidden
                    className={cn("size-2.5 rounded-full", row.amount === 0 && "border border-muted-foreground")}
                    style={row.amount > 0 ? { background: row.color } : undefined}
                  />
                  <span className="min-w-0 break-words">
                    {row.href ? (
                      // As large as the row, and its name reads the rest of it.
                      <a
                        href={row.href}
                        onClick={follow}
                        suppressHydrationWarning
                        aria-label={row.spoken}
                        className="outline-none after:absolute after:inset-0"
                      >
                        {row.label}
                      </a>
                    ) : (
                      row.label
                    )}
                  </span>
                  <span
                    suppressHydrationWarning
                    aria-hidden={row.href ? true : undefined}
                    className={cn(
                      "text-right font-medium tabular-nums",
                      row.refund > 0 && "text-[color:var(--positive,inherit)]"
                    )}
                  >
                    {row.money}
                  </span>
                  <span
                    suppressHydrationWarning
                    aria-hidden={row.href ? true : undefined}
                    className="col-start-2 text-xs text-muted-foreground tabular-nums @min-[21rem]:col-start-auto @min-[21rem]:justify-self-end @min-[21rem]:text-sm"
                  >
                    {row.share}
                  </span>
                  {row.change ? (
                    <span
                      aria-hidden={row.href ? true : undefined}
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
          </div>
        ) : (
          <p suppressHydrationWarning className="text-center text-sm text-muted-foreground @lg:text-left">
            Nothing spent{period ? ` in ${period}` : ""}.
          </p>
        )}
      </div>
    </section>
  )
}
