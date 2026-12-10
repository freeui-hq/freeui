"use client"

import { spendingUpTo } from "@/lib/finance/planning"
import { formatDate, formatWhole } from "@/lib/format"
import { useAppState } from "@/lib/store"
import { cn } from "@/lib/utils"

/** A category's last six months as bars, the month shown in full colour, with its limit as a line across them if it has one. */
export function MonthBars({ category, month, limit }: { category: string; month: string; limit: number | undefined }) {
  const state = useAppState()
  const months = spendingUpTo(state, category, month)
  const most = Math.max(limit ?? 1, 1, ...months.map((each) => each.spent))
  const height = (amount: number) => `${(Math.max(0, amount) / most) * 100}%`

  return (
    <section>
      <div className="flex items-center justify-between gap-4">
        <h3 className="font-medium">Month by month</h3>
        {limit === undefined ? null : (
          <p className="flex items-center gap-2 text-xs text-muted-foreground">
            <span aria-hidden className="w-4 border-t border-dashed border-foreground/50" /> Limit
          </p>
        )}
      </div>
      <ol className="mt-3 grid grid-cols-6 gap-x-2 text-center">
        {months.map((each, i) => {
          const over = limit !== undefined && each.spent > limit
          const shown = each.month === month
          return (
            <li
              key={each.month}
              className="flex flex-col gap-1"
              // Where the ledger begins there are fewer, and they keep to the end of the row.
              style={i === 0 ? { gridColumnStart: 7 - months.length } : undefined}
            >
              <span className={cn("text-[0.6875rem] tabular-nums", over ? "font-medium text-warm" : "text-muted-foreground")}>
                <span className="sr-only">{formatDate(each.month, "monthYear")}: </span>
                {formatWhole(each.spent)}
              </span>
              <span aria-hidden className="relative flex h-20 items-end">
                <span
                  className={cn(
                    "min-h-0.5 w-full rounded-t-sm transition-[height] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
                    over ? "bg-warm" : "bg-primary",
                    !shown && "opacity-35"
                  )}
                  style={{ height: height(each.spent) }}
                />
                {/* It reaches into the gaps, where it meets its neighbours'. */}
                {limit === undefined ? null : (
                  <span
                    className="absolute -inset-x-1 border-t border-dashed border-foreground/50"
                    style={{ bottom: height(limit) }}
                  />
                )}
              </span>
              <span aria-hidden className={cn("text-xs", shown ? "font-medium" : "text-muted-foreground")}>
                {formatDate(each.month, "shortMonth")}
              </span>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
