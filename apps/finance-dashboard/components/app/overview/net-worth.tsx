"use client"

import * as React from "react"

import { RangeControl } from "@/components/app/accounts/range"
import { NumberTicker } from "@/components/ui/number-ticker"
import { lastMonths } from "@/lib/finance/accounts"
import { netWorthHistory } from "@/lib/finance/balances"
import { formatMoney, formatRise, inThePast, tickerMoney } from "@/lib/format"
import { useAppState } from "@/lib/store"

import { Waterline } from "./waterline"

/** The headline: what everything comes to, and how it got there. */
export function NetWorth({ className }: { className?: string }) {
  const state = useAppState()
  const [months, setMonths] = React.useState(6)
  const points = lastMonths(netWorthHistory(state), months)
  const past = inThePast(state, months)
  const first = points[0]?.value ?? 0
  const now = points.at(-1)?.value ?? 0

  return (
    <section
      aria-labelledby="net-worth"
      className={`sea flex min-w-0 flex-col overflow-hidden rounded-3xl ${className ?? ""}`}
    >
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-4 p-6 pb-2 sm:p-7 sm:pb-2">
        <div>
          <h2 id="net-worth" className="text-sm font-medium text-muted-foreground">
            Net worth
          </h2>
          <p className="mt-1.5 text-4xl font-semibold tracking-tight sm:text-5xl">
            <NumberTicker value={now} {...tickerMoney} />
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            {first === now && state.since === state.today ? (
              "The line starts today."
            ) : (
              <>
                <span className="font-medium text-foreground tabular-nums">
                  {formatRise(first, now)}
                </span>{" "}
                {past}
              </>
            )}
          </p>
        </div>
        <RangeControl months={months} onChange={setMonths} />
      </div>
      <Waterline
        points={points}
        label={`Net worth ${past}, from ${formatMoney(first)} to ${formatMoney(now)}`}
      />
    </section>
  )
}
