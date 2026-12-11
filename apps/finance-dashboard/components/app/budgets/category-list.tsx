"use client"

import { CategoryMark } from "@/components/app/category-mark"
import { Panel } from "@/components/app/panel"
import type { Spending } from "@/lib/categories"
import { dayOfMonth, daysInMonth } from "@/lib/finance/dates"
import { monthGone } from "@/lib/finance/planning"
import { budgetsFor, thisMonth } from "@/lib/finance/spending"
import { formatDate, formatMoney } from "@/lib/format"
import { useAppState } from "@/lib/store"
import { cn } from "@/lib/utils"

import { BudgetBar } from "./budget-bar"
import { Remaining } from "./remaining"

/** Every category against its limit. This month, a line through them all is today. Choosing one opens it. */
export function CategoryList({ month, onOpen }: { month: string; onOpen: (category: Spending) => void }) {
  const state = useAppState()
  const now = month === thisMonth(state)

  return (
    <Panel
      title="By category"
      description={
        !Object.keys(state.limits).length
          ? "Choose one to give it a limit."
          : now
            ? `The line is today, with ${dayOfMonth(state.today)} of ${formatDate(month, "month")}'s ${daysInMonth(month)} days gone.`
            : "Against the limits you have now."
      }
    >
      <ul className="-mx-2.5 -mb-2">
        {budgetsFor(state, month).map(({ category, spent, limit }) => (
          <li key={category}>
            {/* Three lines beside the mark, two without a limit, or one where the panel is wide. */}
            <button
              type="button"
              aria-haspopup="dialog"
              onClick={() => onOpen(category)}
              className="grid w-full grid-cols-[2.25rem_minmax(0,1fr)_auto] items-center gap-x-3.5 gap-y-1.5 rounded-xl px-2.5 py-3 text-start text-sm transition-colors outline-none hover:bg-muted/70 focus-visible:ring-[3px] focus-visible:ring-ring/50 @3xl:grid-cols-[2.25rem_7.5rem_minmax(0,1fr)_11.5rem_8.5rem]"
            >
              <CategoryMark category={category} className={cn("@3xl:row-span-1", limit === undefined ? "row-span-2" : "row-span-3")} />
              <span className="truncate font-medium">{category}</span>
              <span className="text-end @3xl:order-last">
                <Remaining spent={spent} limit={limit} />
              </span>
              <span className={cn("relative col-span-2 @3xl:col-span-1", limit === undefined && "@max-3xl:hidden")}>
                {limit === undefined ? null : <BudgetBar spent={spent} limit={limit} />}
                {now && limit !== undefined && spent <= limit ? (
                  // Where the panel is wide it is as tall as the row, so that it meets the next one's.
                  <span
                    aria-hidden
                    className="absolute -inset-y-1 w-0.5 bg-foreground/60 shadow-[1px_0_var(--card),-1px_0_var(--card)] @3xl:-inset-y-6.5 @3xl:w-px @3xl:bg-foreground/35"
                    style={{ left: `${monthGone(state) * 100}%` }}
                  />
                ) : null}
              </span>
              <span className="col-span-2 text-xs text-muted-foreground tabular-nums @3xl:col-span-1 @3xl:text-end @3xl:text-sm">
                {formatMoney(spent)} {limit === undefined ? "spent" : `of ${formatMoney(limit)}`}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </Panel>
  )
}
