"use client"

import * as React from "react"

import { RangeControl } from "@/components/app/accounts/range"
import { Panel } from "@/components/app/panel"
import { AreaChart } from "@/components/ui/area-chart"
import { NumberTicker } from "@/components/ui/number-ticker"
import { CURRENCY, LOCALE } from "@/lib/config"
import { lastMonths } from "@/lib/finance/accounts"
import { leastRange, netWorthHistory } from "@/lib/finance/balances"
import { formatMoney, formatRise, inThePast, tickerMoney } from "@/lib/format"
import { useAppState } from "@/lib/store"

/** The headline: what everything comes to, and how it got there. */
export function NetWorth({ className }: { className?: string }) {
  const state = useAppState()
  const [months, setMonths] = React.useState(6)
  const points = lastMonths(netWorthHistory(state), months)
  const past = inThePast(state, months)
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
        variant="line"
        minRange={leastRange(points.map(({ value }) => value))}
        label={`Net worth ${past}, from ${formatMoney(first)} to ${formatMoney(now)}`}
        height={210}
        currency={CURRENCY}
        locale={LOCALE}
        className="mt-auto"
      />
    </Panel>
  )
}
