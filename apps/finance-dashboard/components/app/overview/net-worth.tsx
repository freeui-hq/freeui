"use client"

import * as React from "react"

import { NumberTicker } from "@/components/ui/number-ticker"
import { SegmentedControl } from "@/components/ui/segmented-control"
import { TODAY } from "@/lib/config"
import { lastDays, netWorthHistory, weekly } from "@/lib/finance/balances"
import { daysBetween, sameDay } from "@/lib/finance/dates"
import { cents, changeBetween } from "@/lib/finance/money"
import { formatChange, formatMoney, formatSigned, moneyOptions } from "@/lib/format"
import { useStore } from "@/lib/store"

import { Waterline } from "./waterline"

const RANGES = [
  { value: "1", label: "1M", words: "month" },
  { value: "3", label: "3M", words: "3 months" },
  { value: "6", label: "6M", words: "6 months" },
  { value: "12", label: "1Y", words: "year" },
]

/** The headline: what everything comes to, and how it got there. */
export function NetWorth({ className }: { className?: string }) {
  const transactions = useStore("transactions")
  const [months, setMonths] = React.useState("6")
  const range = RANGES.find((each) => each.value === months)!

  const daily = netWorthHistory(transactions)
  const period = lastDays(daily, daysBetween(sameDay(TODAY, -Number(months)), TODAY))
  // A year of days would be a thicket, so the longer ranges show the ends of weeks.
  const points = Number(months) > 3 ? weekly(period) : period
  const first = points[0]?.value ?? 0
  const now = points.at(-1)?.value ?? 0
  const change = cents(now - first)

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
            <NumberTicker value={now} format={moneyOptions} />
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            <span className="font-medium text-foreground tabular-nums">
              {formatSigned(change)} ({formatChange(changeBetween(first, now))})
            </span>{" "}
            in the past {range.words}
          </p>
        </div>
        <SegmentedControl
          size="sm"
          aria-label="Range"
          options={RANGES.map(({ value, label }) => ({ value, label }))}
          value={months}
          onValueChange={setMonths}
        />
      </div>
      <Waterline
        points={points}
        label={`Net worth over the past ${range.words}, from ${formatMoney(first)} to ${formatMoney(now)}`}
      />
    </section>
  )
}
