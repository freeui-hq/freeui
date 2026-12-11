"use client"

import { Panel } from "@/components/app/panel"
import { before, keptByMonth, shareKept, totalsIn, type Period } from "@/lib/finance/reports"
import { formatMoney, formatPercent } from "@/lib/format"
import { useAppState } from "@/lib/store"

import { MonthBars } from "./month-bars"
import { periodBefore } from "./period"

/** How much of what came in was kept, in the period and in each of twelve months. */
export function Kept({ period }: { period: Period }) {
  const state = useAppState()
  const { transactions } = state
  const { income, kept } = totalsIn(transactions, period)
  const rate = shareKept({ income, kept })
  const earlier = before(state, period)
  const then = earlier && shareKept(totalsIn(transactions, earlier))
  const months = keptByMonth(transactions, period)
  // Nothing came in to keep any of.
  if (months.every(({ value }) => value === null)) return null

  return (
    <Panel title="Kept" description="How much of what came in you kept.">
      <div>
        <p className="text-3xl font-semibold tracking-tight tabular-nums">
          {rate !== null && rate > 0 ? formatPercent(rate) : "None"}
        </p>
        <p className="mt-1 text-sm text-pretty text-muted-foreground">
          {rate === null ? (
            "Nothing came in."
          ) : kept < 0 ? (
            <>
              <span className="tabular-nums">{formatMoney(-kept)}</span> more went out than came in.
            </>
          ) : (
            <>
              <span className="tabular-nums">{formatMoney(kept)}</span> of{" "}
              <span className="tabular-nums">{formatMoney(income)}</span>.
            </>
          )}
          {then !== null ? (
            <>
              {" "}
              It was <span className="tabular-nums">{formatPercent(then)}</span> in {periodBefore(period)}.
            </>
          ) : null}
        </p>
      </div>
      <MonthBars
        months={months}
        period={period}
        label="How much of what came in you kept, by month"
        format={formatPercent}
        none="Nothing came in"
        colour="var(--positive)"
        labelled
        className="min-h-40 flex-1"
      />
    </Panel>
  )
}
