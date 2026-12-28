import * as React from "react"

import { cn } from "@/lib/utils"
import { NumberTicker } from "@/registry/freeui/ui/number-ticker"

/** One category's budget for the period, and what has gone out of it. */
export type Budget = {
  /** Such as "Groceries". Unique within the list. */
  category: string
  /** What the category may spend in the period. */
  limit: number
  /** What it has spent. Either sign works, so -826 and 826 both mean 826 spent. */
  spent: number
}

export interface BudgetProgressProps extends Omit<React.ComponentProps<"section">, "title" | "children"> {
  /** The categories, in the order to show them. */
  budgets: Budget[]
  /** The period, such as "November", beside the heading and in the total's name. */
  period?: string
  /** Heading of the card, which also names the section. */
  title?: string
  /** Line under the heading, such as which accounts are counted. */
  description?: React.ReactNode
  /** Controls at the end of the header, such as a View all link. */
  actions?: React.ReactNode
  /** ISO 4217 currency of every amount. */
  currency?: string
  /** Locale of every number. */
  locale?: string
}

// Mixed toward the foreground, so small text keeps 4.5:1 on the card in light and dark themes.
const WARNING = "text-[color-mix(in_srgb,var(--destructive)_75%,var(--foreground))]"

// Forced colours paint the track in the page's colour, so a border shows the whole budget.
const FORCED_TRACK = "forced-colors:border forced-colors:border-[CanvasText]"

const round = (n: number) => Math.round(n * 100) / 100

function WarningIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden className="size-3.5 shrink-0">
      <path d="M8 2.25 14.5 13.5h-13Z" stroke="currentColor" strokeWidth={1.5} strokeLinejoin="round" />
      <path d="M8 6.5v3" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" />
      <circle cx="8" cy="11.6" r="0.85" fill="currentColor" />
    </svg>
  )
}

/**
 * The amount spent against the limit. Past the limit, the overage shows in the destructive colour
 * beyond a notch. Forced colours drop backgrounds, so there the bar takes system colours instead.
 */
function UsageBar({ used, limit }: { used: number; limit: number }) {
  const over = used > limit
  const scale = Math.max(used, limit)
  const within = scale > 0 ? round((Math.min(used, limit) / scale) * 100) : 0
  const motion = "transition-[width] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
  return (
    <>
      <span
        className={cn(
          "absolute inset-y-0 left-0 bg-primary forced-colors:bg-[Highlight]",
          over ? "rounded-l-full" : "rounded-full",
          motion
        )}
        style={{ width: `${within}%` }}
      />
      <span
        className={cn(
          "absolute inset-y-0 right-0 rounded-r-full bg-destructive forced-colors:bg-[CanvasText]",
          over && "border-l-2 border-card forced-colors:border-[Canvas]",
          motion
        )}
        style={{ width: over ? `${round(100 - within)}%` : "0%" }}
      />
    </>
  )
}

/**
 * A period's budgets in one card: the total spent against the total budget at the top, then each
 * category with a bar, what it spent of its limit, and what is left or how far it went over. A
 * category over its limit says so in words, with an icon and the destructive colour.
 */
export function BudgetProgress({
  budgets,
  period,
  title = "Budgets",
  description,
  actions,
  currency = "USD",
  locale = "en-US",
  className,
  ...props
}: BudgetProgressProps) {
  const id = React.useId()
  const headingId = `${id}-heading`

  const rows = budgets.map((budget, i) => {
    const spent = Number.isFinite(budget.spent) ? Math.abs(budget.spent) : 0
    const limit = Number.isFinite(budget.limit) ? Math.max(0, budget.limit) : 0
    return { category: budget.category, spent, limit, nameId: `${id}-${i}` }
  })
  const spent = rows.reduce((sum, row) => sum + row.spent, 0)
  const limit = rows.reduce((sum, row) => sum + row.limit, 0)
  const overspent = rows.filter((row) => row.spent > row.limit)

  const whole = rows.every((row) => Number.isInteger(row.spent) && Number.isInteger(row.limit))
  const money: Intl.NumberFormatOptions = {
    style: "currency",
    currency,
    ...(whole ? { minimumFractionDigits: 0, maximumFractionDigits: 0 } : {}),
  }
  const format = new Intl.NumberFormat(locale, money).format
  const standing = (used: number, cap: number) =>
    `${format(used)} of ${format(cap)} spent, ${used > cap ? `${format(used - cap)} over` : `${format(cap - used)} left`}`

  return (
    <section
      data-slot="budget-progress"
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

      {rows.length ? (
        <>
          <div>
            <dl className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
              <div>
                <dt className="text-xs text-muted-foreground">Spent</dt>
                <dd className="mt-1 text-3xl font-medium tracking-[-0.035em]">
                  <NumberTicker value={spent} format={money} locales={locale} />
                </dd>
                <dd suppressHydrationWarning className="mt-1 text-xs text-muted-foreground tabular-nums">
                  of {format(limit)} budgeted
                </dd>
              </div>
              <div className="text-right">
                <dt className="text-xs text-muted-foreground">{spent > limit ? "Over budget" : "Left"}</dt>
                <dd className={cn("mt-1 text-lg font-semibold tracking-tight", spent > limit && WARNING)}>
                  <NumberTicker value={Math.abs(limit - spent)} format={money} locales={locale} />
                </dd>
              </div>
            </dl>
            <div
              suppressHydrationWarning
              role="meter"
              aria-label={period ? `Total for ${period}` : "Total"}
              aria-valuemin={0}
              aria-valuemax={limit}
              aria-valuenow={Math.min(spent, limit)}
              aria-valuetext={standing(spent, limit)}
              className={cn("relative mt-4 h-2.5 overflow-hidden rounded-full bg-muted", FORCED_TRACK)}
            >
              <UsageBar used={spent} limit={limit} />
            </div>
            {overspent.length ? (
              <p
                suppressHydrationWarning
                className={cn("mt-3 flex items-start gap-1.5 text-xs font-medium", WARNING)}
              >
                <span className="flex h-4 items-center">
                  <WarningIcon />
                </span>
                {overspent.length === 1 ? "1 category" : `${overspent.length} categories`} over budget:{" "}
                {new Intl.ListFormat(locale, { type: "conjunction" }).format(overspent.map((row) => row.category))}
              </p>
            ) : null}
          </div>

          <ul role="list" className="grid gap-x-8 gap-y-5 border-t pt-5 @2xl:grid-cols-2">
            {rows.map((row) => {
              const over = row.spent > row.limit
              return (
                <li key={row.nameId} data-slot="budget-progress-category" data-over={over || undefined}>
                  {/* Top, not baseline: the warning icon would set the status line's baseline and drop it. */}
                  <div className="flex items-start justify-between gap-3">
                    <p id={row.nameId} className="min-w-0 text-sm font-medium break-words">
                      {row.category}
                    </p>
                    {over ? (
                      <p
                        suppressHydrationWarning
                        className={cn("inline-flex shrink-0 items-center gap-1 text-sm font-medium tabular-nums", WARNING)}
                      >
                        <WarningIcon />
                        {format(row.spent - row.limit)} over
                      </p>
                    ) : (
                      <p className="shrink-0 text-sm text-muted-foreground tabular-nums">
                        <span suppressHydrationWarning className="font-medium text-foreground">
                          {format(row.limit - row.spent)}
                        </span>{" "}
                        left
                      </p>
                    )}
                  </div>
                  <div
                    suppressHydrationWarning
                    role="meter"
                    aria-labelledby={row.nameId}
                    aria-valuemin={0}
                    aria-valuemax={row.limit}
                    aria-valuenow={Math.min(row.spent, row.limit)}
                    aria-valuetext={standing(row.spent, row.limit)}
                    className={cn("relative mt-2 h-2 overflow-hidden rounded-full bg-muted", FORCED_TRACK)}
                  >
                    <UsageBar used={row.spent} limit={row.limit} />
                  </div>
                  <p suppressHydrationWarning className="mt-1.5 text-xs text-muted-foreground tabular-nums">
                    {format(row.spent)} of {format(row.limit)}
                  </p>
                </li>
              )
            })}
          </ul>
        </>
      ) : (
        <p suppressHydrationWarning className="text-sm text-muted-foreground">
          No budgets set{period ? ` for ${period}` : ""}.
        </p>
      )}
    </section>
  )
}
