"use client"

import * as React from "react"

import { RangeControl } from "@/components/app/accounts/range"
import { Panel } from "@/components/app/panel"
import { AreaChart } from "@/components/ui/area-chart"
import { NumberTicker } from "@/components/ui/number-ticker"
import { CURRENCY, LOCALE } from "@/lib/config"
import { lastMonths, monthsBefore, oneOffs } from "@/lib/finance/accounts"
import { leastRange, netWorthHistory } from "@/lib/finance/balances"
import { formatMoney, formatRise, formatSigned, inThePast, tickerMoney } from "@/lib/format"
import { useAppState } from "@/lib/store"

/** The headline: what everything comes to, and how it got there. */
export function NetWorth({ className }: { className?: string }) {
  const state = useAppState()
  const [months, setMonths] = React.useState(6)
  const history = netWorthHistory(state)
  const points = lastMonths(history, months)
  const before = monthsBefore(history, months)
  const past = inThePast(state, months)
  // What stood out: the largest one-offs since the line starts, such as a bonus or a trip.
  const moments = points.length
    ? oneOffs(state, points[0]!.date, points.at(-1)!.date).map((t) => ({
        date: t.date,
        label: `${t.description} ${formatSigned(t.amount)}`,
      }))
    : []
  const first = points[0]?.value ?? 0
  const now = points.at(-1)?.value ?? 0

  return (
    <Panel title="Net worth" actions={<RangeControl months={months} onChange={setMonths} />} className={className}>
      <div>
        <p className="text-4xl font-semibold tracking-tight @lg:text-5xl">
          <NumberTicker value={now} {...tickerMoney} />
        </p>
        <p className="mt-2 text-sm text-muted-foreground">
          {first === now && state.since === state.today ? (
            "The line starts today."
          ) : (
            <>
              <span className="font-medium text-foreground tabular-nums">{formatRise(first, now)}</span> {past}
            </>
          )}
        </p>
      </div>
      <AreaChart
        series={[{ id: "net-worth", label: "Net worth", points }]}
        compare={before.length ? { label: monthsAgo(months), points: before } : undefined}
        annotations={moments}
        variant="line"
        minRange={leastRange([...points, ...before].map(({ value }) => value))}
        label={`Net worth ${past}, from ${formatMoney(first)} to ${formatMoney(now)}`}
        height={210}
        currency={CURRENCY}
        locale={LOCALE}
        className="mt-auto"
      />
    </Panel>
  )
}

/** "The 6 months before", what the dashed line shows. */
const monthsAgo = (months: number) =>
  months === 1 ? "The month before" : months === 12 ? "The year before" : `The ${months} months before`
