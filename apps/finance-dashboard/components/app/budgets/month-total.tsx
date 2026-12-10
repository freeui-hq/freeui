"use client"

import { Panel } from "@/components/app/panel"
import { NumberTicker } from "@/components/ui/number-ticker"
import { LOCALE } from "@/lib/config"
import { cents } from "@/lib/finance/money"
import { budgetTotal } from "@/lib/finance/planning"
import { budgetsFor, isOver, spentIn, thisMonth } from "@/lib/finance/spending"
import { formatDate, formatMoney, tickerMoney } from "@/lib/format"
import { useAppState } from "@/lib/store"
import { cn } from "@/lib/utils"

import { BudgetBar } from "./budget-bar"
import { LeftADay } from "./left-a-day"

const list = new Intl.ListFormat(LOCALE, { type: "conjunction" })

/** How a month ended, in a sentence. */
function ending(over: string[], left: number) {
  if (!over.length) return "Everything stayed inside its limit."
  const names = `${list.format(over)} went over`
  return left < 0 ? `${names}.` : `${names}, and the rest made up for it.`
}

/** The month's budgets taken together: what is left, and what that is a day, or how the month ended. */
export function MonthTotal({ month }: { month: string }) {
  const state = useAppState()
  const total = budgetTotal(state, month)
  const { limit, spent, setAside, left } = total
  const over = budgetsFor(state, month)
    .filter(isOver)
    .map((budget) => budget.category)
  const name = formatDate(month, "month")
  const now = month === thisMonth(state)
  const all = spentIn(state.transactions, month)
  const unlimited = cents(all - spent)

  if (!Object.keys(state.limits).length) {
    return (
      <Panel title={`Spent in ${name}`}>
        <div>
          <p className="text-4xl font-semibold tracking-tight">
            <NumberTicker value={all} {...tickerMoney} />
          </p>
          <p className="mt-1.5 text-sm text-pretty text-muted-foreground">
            Nothing has a limit yet. Give a category one, and what is left to spend shows here.
          </p>
        </div>
      </Panel>
    )
  }

  return (
    <Panel title={`${left < 0 ? "Over budget in" : now ? "Left to spend in" : "Left over from"} ${name}`}>
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
        <div>
          <p className={cn("text-4xl font-semibold tracking-tight", left < 0 && "text-warm")}>
            <NumberTicker value={Math.abs(left)} {...tickerMoney} />
          </p>
          <p className="mt-1.5 text-sm text-pretty text-muted-foreground">
            {now ? <LeftADay {...total} /> : ending(over, left)}
          </p>
        </div>
        <dl className="flex gap-8 text-sm">
          <div>
            <dt className="text-muted-foreground">Spent</dt>
            <dd className="mt-0.5 font-medium tabular-nums">{formatMoney(spent)}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Budgeted</dt>
            <dd className="mt-0.5 font-medium tabular-nums">{formatMoney(limit)}</dd>
          </div>
          {unlimited > 0 ? (
            <div>
              <dt className="text-muted-foreground">Without a limit</dt>
              <dd className="mt-0.5 font-medium tabular-nums">{formatMoney(unlimited)}</dd>
            </div>
          ) : null}
        </dl>
      </div>
      <BudgetBar spent={spent} setAside={setAside} limit={limit} className="h-3" />
    </Panel>
  )
}
